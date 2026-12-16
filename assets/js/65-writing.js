// The preview of Markdown, links inside documents, and parts of pages that are
// loaded afterwards.
(() => {
  const press = (buttons, chosen) => {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === chosen));
    }
  };

  // Switches between a text and its preview. `send` returns what to render.
  site.prepareTabs = (tabs, text, preview, address, send) => {
    const buttons = [...tabs.querySelectorAll('[data-tab]')];

    for (const button of buttons) {
      button.addEventListener('click', async () => {
        const wantsPreview = button.dataset.tab === 'preview';

        press(buttons, button);
        text.hidden = wantsPreview;
        preview.hidden = !wantsPreview;

        if (!wantsPreview) {
          return;
        }

        const sent = send();

        if (!sent.text.trim()) {
          preview.textContent = 'Nothing to preview.';

          return;
        }

        preview.textContent = 'Loading preview.';

        try {
          preview.innerHTML = (await site.send(address, sent)).html;
        } catch (error) {
          preview.textContent = error.message;
        }
      });
    }

    tabs.hidden = false;
  };

  // Inserts text like typing does, so undo works.
  site.insert = (text, words) => {
    text.focus();

    if (!document.execCommand('insertText', false, words)) {
      text.setRangeText(words, text.selectionStart, text.selectionEnd, 'end');
      text.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  // Puts something around the selected text, or removes it again.
  const wrap = (text, start, end) => {
    const { selectionStart: from, selectionEnd: to, value } = text;
    const words = value.slice(from, to);
    const isWrapped =
      value.slice(from - start.length, from) === start &&
      value.slice(to, to + end.length) === end;

    if (isWrapped) {
      text.setSelectionRange(from - start.length, to + end.length);
      site.insert(text, words);
      text.setSelectionRange(from - start.length, to - start.length);

      return;
    }

    site.insert(text, start + words + end);
    text.setSelectionRange(from + start.length, to + start.length);
  };

  // Changes the start of each selected line. `mark` receives the number of the
  // line.
  const startLines = (text, mark) => {
    const { value } = text;
    const from = value.lastIndexOf('\n', text.selectionStart - 1) + 1;
    const after = value.indexOf('\n', text.selectionEnd);
    const to = after === -1 ? value.length : after;
    const lines = value.slice(from, to).split('\n');
    const isMarked = lines.every((line, index) => line.startsWith(mark(index)));

    text.setSelectionRange(from, to);
    site.insert(
      text,
      lines
        .map((line, index) =>
          isMarked ? line.slice(mark(index).length) : mark(index) + line,
        )
        .join('\n'),
    );
  };

  const formats = {
    heading: (text) => startLines(text, () => '### '),
    bold: (text) => wrap(text, '**', '**'),
    italic: (text) => wrap(text, '_', '_'),
    quote: (text) => startLines(text, () => '> '),
    list: (text) => startLines(text, () => '- '),
    numbers: (text) => startLines(text, (index) => `${index + 1}. `),
    tasks: (text) => startLines(text, () => '- [ ] '),

    code(text) {
      const words = text.value.slice(text.selectionStart, text.selectionEnd);

      if (words.includes('\n')) {
        wrap(text, '```\n', '\n```');
      } else {
        wrap(text, '`', '`');
      }
    },

    link(text) {
      const words = text.value.slice(text.selectionStart, text.selectionEnd);

      wrap(text, '[', '](url)');

      // The next thing to enter is selected: the address, or the text.
      if (words) {
        const start = text.selectionEnd + 2;

        text.setSelectionRange(start, start + 3);
      }
    },
  };

  const keys = { b: 'bold', i: 'italic', e: 'code', k: 'link' };

  // Uploads files and adds their Markdown to the text. A line shows the progress
  // until then.
  const upload = async (part, text, files) => {
    for (const file of files) {
      const note = `Uploading ${file.name || 'image'}`;
      const gap = /(^|\n)$/.test(text.value.slice(0, text.selectionStart))
        ? ''
        : '\n';
      const line = `${gap}<!-- ${note} -->\n`;
      let words;

      site.insert(text, line);
      site.say(note);

      try {
        const answer = await fetch(
          `${part.dataset.uploads}?name=${encodeURIComponent(file.name || 'image.png')}`,
          {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': file.type || 'application/octet-stream',
              'X-CSRF-Token': site.token(),
            },
            body: file,
          },
        );
        const { markdown, message } = await answer.json();

        if (!answer.ok) {
          throw new Error(message);
        }

        words = `${gap}${markdown}\n`;
        site.say(`${file.name} uploaded`);
      } catch (error) {
        words = gap;
        report(part, error.message);
      }

      const start = text.value.indexOf(line);

      // The line is gone if someone deleted it during the upload.
      if (start !== -1) {
        const { selectionStart: before } = text;

        text.setSelectionRange(start, start + line.length);
        site.insert(text, words);

        const place =
          before > start + line.length - 1
            ? before - line.length + words.length
            : before;

        text.setSelectionRange(place, place);
      }
    }
  };

  const report = (part, message) => {
    let line = part.querySelector('[data-write-problem]');

    if (!line) {
      line = document.createElement('p');
      line.className = 'wrong';
      line.dataset.writeProblem = '';
      part.append(line);
    }

    line.textContent = message;
    site.say(message);
  };

  const prepareUploads = (part, text) => {
    const start = (files) => {
      part.querySelector('[data-write-problem]')?.remove();
      upload(part, text, [...files]);
    };

    part.querySelector('[data-attach]').addEventListener('change', (event) => {
      start(event.target.files);
      event.target.value = '';
    });
    text.addEventListener('paste', (event) => {
      if (event.clipboardData.files.length) {
        event.preventDefault();
        start(event.clipboardData.files);
      }
    });
    text.addEventListener('dragover', (event) => {
      if (event.dataTransfer.types.includes('Files')) {
        event.preventDefault();
        part.classList.add('is-over');
      }
    });
    text.addEventListener('dragleave', () => part.classList.remove('is-over'));
    text.addEventListener('drop', (event) => {
      if (event.dataTransfer.files.length) {
        event.preventDefault();
        part.classList.remove('is-over');
        start(event.dataTransfer.files);
      }
    });
  };

  site.prepareWriting = (part) => {
    for (const each of part.querySelectorAll('[data-write]')) {
      const text = each.querySelector('textarea');

      site.prepareTabs(
        each.querySelector('[data-write-tabs]'),
        text,
        each.querySelector('[data-write-preview]'),
        each.dataset.write,
        () => ({ text: text.value }),
      );
      each.querySelector('[data-write-top]').hidden = false;

      for (const button of each.querySelectorAll('[data-format]')) {
        button.addEventListener('click', () => {
          formats[button.dataset.format](text);
        });
      }

      for (const button of each.querySelectorAll('[data-reply]')) {
        button.addEventListener('click', () => {
          button.closest('[popover]').hidePopover();
          site.insert(text, button.dataset.reply);
        });
      }

      if (each.dataset.uploads) {
        prepareUploads(each, text);
      }

      if (each.dataset.suggestions) {
        site.suggestWords(text, each.dataset.suggestions);
      }

      // Ctrl and Enter, or Command and Enter on a Mac, submit the form.
      text.addEventListener('keydown', (event) => {
        if (!event.ctrlKey && !event.metaKey) {
          return;
        }

        if (event.key === 'Enter') {
          event.preventDefault();
          text.form.requestSubmit();
        } else if (keys[event.key] && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          formats[keys[event.key]](text);
        }
      });
    }
  };

  site.prepareWriting(document);

  for (const part of document.querySelectorAll('[data-load]')) {
    site.html(part.dataset.load).then(
      ({ text }) => {
        part.innerHTML = text;
      },
      () => part.remove(),
    );
  }

  // The ids inside documents start with a prefix, and links to them don't.
  const follow = () => {
    let name;

    try {
      name = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }

    if (name && !document.getElementById(name)) {
      document.getElementById(`user-content-${name}`)?.scrollIntoView();
    }
  };

  addEventListener('hashchange', follow);
  follow();
})();
