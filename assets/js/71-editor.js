// The file editor. It's a normal text area, so spelling, undo and the search of
// the browser work. The highlighted lines are drawn on top of it. A page can have
// several, such as the form of a snippet.
(() => {
  // Text beyond this length isn't highlighted while someone types.
  const LONGEST = 300000;
  const LINE = 20;
  const rules = {};

  // The rules for highlighting are loaded once for all editors.
  const rulesFrom = (address) => {
    rules[address] ??= site.json(address);

    return rules[address];
  };

  const prepare = (editor) => {
    const body = editor.querySelector('[data-editor-body]');
    const text = body.querySelector('textarea');
    const path =
      editor.querySelector('[data-editor-path]') ?? text.form.elements.path;
    const message = text.form.elements.message;
    const indent = editor.querySelector('[data-indent]');
    const wrap = editor.querySelector('[data-wrap]');
    const shown = document.createElement('div');
    const page = document.createElement('div');
    const startPath = path.value;
    let highlighter;
    let grammar = editor.dataset.grammar || undefined;
    let lines = [];
    let drawn = [];
    let waiting = false;

    shown.className = 'editor-shown';
    shown.setAttribute('aria-hidden', 'true');
    shown.append(page);
    body.append(shown);
    editor.classList.add('is-ready');

    const rowOf = (html, index) => {
      const row = document.createElement('div');

      row.dataset.n = index + 1;
      row.innerHTML = html;

      return row;
  };

  // Without wrapping, every line is equally high, so only the visible ones are
  // drawn.
  const drawVisible = () => {
    const from = Math.max(0, Math.floor(text.scrollTop / LINE) - 10);
    const to = from + Math.ceil(text.clientHeight / LINE) + 20;

    page.replaceChildren(
      ...lines.slice(from, to).map((line, index) => rowOf(line, from + index)),
    );
    page.style.paddingTop = `${from * LINE}px`;
    drawn = [];
  };

  // With wrapping, all lines are drawn, but only the changed ones again.
  const drawAll = () => {
    let start = 0;
    let end = 0;

    if (!drawn.length) {
      page.replaceChildren();
    }

    while (
      start < Math.min(lines.length, drawn.length) &&
      lines[start] === drawn[start]
    ) {
      start++;
    }

    while (
      end < Math.min(lines.length, drawn.length) - start &&
      lines[lines.length - 1 - end] === drawn[drawn.length - 1 - end]
    ) {
      end++;
    }

    const rows = [...page.children];
    const after = rows[drawn.length - end] ?? null;

    for (const row of rows.slice(start, drawn.length - end)) {
      row.remove();
    }

    const part = document.createDocumentFragment();

    part.append(
      ...lines
        .slice(start, lines.length - end)
        .map((line, index) => rowOf(line, start + index)),
    );
    page.insertBefore(part, after);

    if (lines.length !== drawn.length) {
      for (let at = start; at < page.children.length; at++) {
        page.children[at].dataset.n = at + 1;
      }
    }

    page.style.paddingTop = '';
    page.style.width = `${text.clientWidth}px`;
    drawn = lines;
  };

  const draw = () => {
    if (wrap.checked) {
      drawAll();
    } else {
      page.style.width = '';
      drawVisible();
    }

    page.style.transform = `translate(${-text.scrollLeft}px, ${-text.scrollTop}px)`;
    page.style.setProperty('--scrolled', `${text.scrollLeft}px`);
  };

  const read = () => {
    waiting = false;

    const { value } = text;

    lines =
      highlighter && grammar && value.length <= LONGEST
        ? highlighter.lines(value, grammar)
        : value.split('\n').map(site.escaped);
    body.style.setProperty(
      '--digits',
      String(Math.max(3, String(lines.length).length)),
    );
    draw();
  };

  const update = () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(read);
    }
  };

  // Typed text goes through the browser's own command, which keeps undo working.
  const type = (added) => {
    if (!document.execCommand('insertText', false, added)) {
      text.setRangeText(added, text.selectionStart, text.selectionEnd, 'end');
      update();
    }
  };

  const unit = () =>
    indent.value === 'tab' ? '\t' : ' '.repeat(Number(indent.value));

  // Indents the selected lines, or moves them back.
  const shift = (back) => {
    const { value, selectionStart, selectionEnd } = text;
    const start = value.lastIndexOf('\n', selectionStart - 1) + 1;
    const next = value.indexOf('\n', Math.max(selectionStart, selectionEnd - 1));
    const end = next < 0 ? value.length : next;
    const before = value.slice(start, end);
    const after = before.replace(
      back ? new RegExp(`^(?:\\t| {1,${unit().length}})`, 'gm') : /^(?=.)/gm,
      back ? '' : unit(),
    );

    if (before === after) {
      return;
    }

    text.setSelectionRange(start, end);
    type(after);
    text.setSelectionRange(start, start + after.length);
  };

  // Escape followed by Tab leaves the editor, for people who only use the
  // keyboard.
  let leaves = false;

  text.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      leaves = true;

      return;
    }

    if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (leaves) {
        return;
      }

      event.preventDefault();

      if (
        event.shiftKey ||
        text.value.slice(text.selectionStart, text.selectionEnd).includes('\n')
      ) {
        shift(event.shiftKey);
      } else if (indent.value === 'tab') {
        type('\t');
      } else {
        const { value, selectionStart } = text;
        const column = selectionStart - value.lastIndexOf('\n', selectionStart - 1) - 1;
        const width = Number(indent.value);

        type(' '.repeat(width - (column % width)));
      }
    } else if (event.key === 'Enter' && !event.isComposing && !event.metaKey && !event.ctrlKey) {
      const { value, selectionStart } = text;
      const line = value.slice(value.lastIndexOf('\n', selectionStart - 1) + 1, selectionStart);
      const deeper = /[{[(:]\s*$/.test(line) ? unit() : '';

      event.preventDefault();
      type(`\n${line.match(/^[ \t]*/)[0]}${deeper}`);
    } else if (event.key === 's' && (event.metaKey || event.ctrlKey)) {
      // The browser would save the page.
      event.preventDefault();
      (
        message ??
        text.form.querySelector('[type="submit"]:not([formnovalidate])')
      )?.focus();
    }

    leaves = false;
  });

  // The indentation that the file already uses.
  const guess = () => {
    const starts = text.value.match(/^(?:\t| +)(?=\S)/gm) ?? [];
    const tabs = starts.filter((each) => each === '\t').length;
    const widths = starts
      .filter((each) => each !== '\t')
      .map((each) => each.length)
      .filter((each) => each > 1);

    if (tabs > widths.length) {
      return 'tab';
    }

    for (const width of [8, 4]) {
      if (
        widths.length &&
        widths.filter((each) => each % width === 0).length >= widths.length * 0.9
      ) {
        return String(width);
      }
    }

    return '2';
  };

  indent.value = guess();
  indent.addEventListener('change', () => {
    localStorage.setItem('indent', indent.value);
  });

  if (!text.value && localStorage.getItem('indent')) {
    indent.value = localStorage.getItem('indent');
  }

  wrap.addEventListener('change', () => {
    editor.classList.toggle('is-wrapped', wrap.checked);
    text.wrap = wrap.checked ? 'soft' : 'off';
    drawn = [];
    draw();
  });

  text.addEventListener('input', update);
  text.addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(text);

  const tabs = editor.querySelector('[data-editor-tabs]');

  site.prepareTabs(
    tabs,
    body,
    editor.querySelector('[data-editor-preview]'),
    editor.dataset.preview,
    () => ({ text: text.value, path: path.value, ref: editor.dataset.ref }),
  );

  // Only Markdown has a preview.
  const showTabs = () => {
    tabs.hidden = !/\.(?:md|markdown|mdown|mkdn?)$/i.test(path.value);

    if (tabs.hidden && body.hidden) {
      tabs.querySelector('[data-tab="write"]').click();
    }
  };

  showTabs();
  path.addEventListener('input', () => {
    const name = path.value.split('/').pop();

    // The same message as the server uses if the field stays empty.
    if (editor.dataset.new && message) {
      message.placeholder = `Create ${name || 'new file'}`;
    }

    showTabs();
    grammar =
      path.value === startPath
        ? editor.dataset.grammar || undefined
        : highlighter?.grammarFor(path.value);
    update();
  });

  read();
  rulesFrom(editor.dataset.grammars).then((found) => {
    highlighter = site.highlighter(found);
    grammar ??= highlighter.grammarFor(path.value);
    update();
  }, () => {});

  editor.querySelector('[data-editor-options]').hidden = false;
  };

  for (const editor of document.querySelectorAll('[data-editor]')) {
    prepare(editor);
  }

  site.prepareEditor = prepare;
})();
