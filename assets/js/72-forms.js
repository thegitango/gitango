// Forms with unsaved changes, lists of fields, dropped files, files of releases and
// generated release notes.
(() => {
  site.prepareWith((part) => {
    for (const form of part.querySelectorAll('[data-unsaved]')) {
      const start = () => new URLSearchParams(new FormData(form)).toString();
      const before = start();
      let isSent = false;

      form.addEventListener('submit', (event) => {
        isSent = !event.defaultPrevented;
      });

      addEventListener('beforeunload', (event) => {
        if (!isSent && form.isConnected && start() !== before) {
          event.preventDefault();
        }
      });

      // Going back to this page after submitting shows it as it was.
      addEventListener('pageshow', () => {
        isSent = false;
      });
    }
  });

  // Lists of fields, such as the checks of a rule. The last row is always empty.
  for (const list of document.querySelectorAll('[data-entries]')) {
    const rows = () => [...list.querySelectorAll('[data-entry]')];
    const field = (row) => row.querySelector('input:not([type="hidden"])');

    const update = () => {
      const last = rows().at(-1);

      if (field(last).value.trim()) {
        const next = last.cloneNode(true);

        // A new row starts empty, with the choices that the page had in it.
        for (const each of next.querySelectorAll('input:not([type="hidden"])')) {
          each.value = '';
        }

        for (const option of next.querySelectorAll('option')) {
          option.selected = option.defaultSelected;
        }

        list.append(next);
      }

      for (const row of rows()) {
        row.querySelector('[data-remove-entry]').hidden =
          row === rows().at(-1);
      }
    };

    list.addEventListener('input', update);
    list.addEventListener('click', (event) => {
      const row = event.target
        .closest('[data-remove-entry]')
        ?.closest('[data-entry]');

      if (row) {
        const next = row.nextElementSibling;

        row.remove();
        field(next).focus();
      }
    });
    update();
  }

  for (const area of document.querySelectorAll('[data-drop]')) {
    const input = area.querySelector('input[type="file"]');
    const list = area.querySelector('[data-drop-list]');

    const show = () => {
      list?.replaceChildren(
        ...[...input.files].map((file) => {
          const row = document.createElement('li');
          const size = document.createElement('span');

          size.className = 'quiet';
          size.textContent = site.sizeOf(file.size);
          row.append(file.name, size);

          return row;
        }),
      );

      // The same message as the server uses if the field stays empty.
      if (input.form?.elements.message) {
        input.form.elements.message.placeholder =
          input.files.length === 1 ? `Add ${input.files[0].name}` : 'Add files';
      }
    };

    for (const name of ['dragenter', 'dragover']) {
      area.addEventListener(name, (event) => {
        event.preventDefault();
        area.classList.add('is-over');
      });
    }

    area.addEventListener('dragleave', (event) => {
      if (!area.contains(event.relatedTarget)) {
        area.classList.remove('is-over');
      }
    });

    area.addEventListener('drop', (event) => {
      event.preventDefault();
      area.classList.remove('is-over');

      const all = new DataTransfer();

      for (const file of [...input.files, ...event.dataTransfer.files]) {
        all.items.add(file);
      }

      input.files = all.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    input.addEventListener('change', show);
    show();
  }

  const files = document.querySelector('[data-release-files]');

  if (files) {
    const input = files.querySelector('input[type="file"]');
    const list = files.querySelector('[data-uploads]');
    const shown = document.querySelector('[data-release-list]');

    // `fetch` can't report the progress of an upload.
    const upload = (file, row) =>
      new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        const bar = row.querySelector('progress');

        request.open(
          'POST',
          `${files.dataset.releaseFiles}?name=${encodeURIComponent(file.name)}`,
        );
        request.setRequestHeader('Accept', 'application/json');
        request.setRequestHeader('X-CSRF-Token', site.token());
        request.setRequestHeader(
          'Content-Type',
          file.type || 'application/octet-stream',
        );
        request.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            bar.value = event.loaded / event.total;
          }
        });
        request.addEventListener('error', () =>
          reject(new Error('The connection was lost. Try again.')),
        );
        request.addEventListener('load', () => {
          if (request.status === 201) {
            resolve();

            return;
          }

          let message = `The server responded with status ${request.status}.`;

          try {
            message = JSON.parse(request.responseText).message;
          } catch {}

          reject(new Error(message));
        });
        request.send(file);
      });

    // The list comes from the server again, so it has all buttons and the form
    // on this page keeps its text.
    const refresh = async () => {
      const { text } = await site.html(location.pathname);
      const page = new DOMParser().parseFromString(text, 'text/html');

      shown.replaceChildren(
        ...page.querySelector('[data-release-list]').childNodes,
      );
    };

    input.addEventListener('change', async () => {
      const chosen = [...input.files];

      input.value = '';

      for (const file of chosen) {
        const row = document.createElement('li');
        const size = document.createElement('span');
        const bar = document.createElement('progress');

        size.className = 'quiet';
        size.textContent = site.sizeOf(file.size);
        bar.value = 0;
        bar.setAttribute('aria-label', `Uploading ${file.name}`);
        row.append(file.name, size, bar);
        list.append(row);

        try {
          await upload(file, row);
          row.remove();
          site.say(`${file.name} uploaded`);
          await refresh();
        } catch (error) {
          const problem = document.createElement('p');

          problem.className = 'wrong';
          problem.textContent = error.message;
          bar.replaceWith(problem);
          site.say(error.message);
        }
      }
    });
  }

  for (const button of document.querySelectorAll('[data-notes]')) {
    const { elements } = document.getElementById('release-form');
    const label = button.textContent;

    button.addEventListener('click', async () => {
      button.disabled = true;
      button.textContent = 'Generating';

      try {
        const { notes } = await site.send(button.dataset.notes, {
          tag: elements.tag.value,
          target: elements.target.value,
        });
        const text = elements.notes;

        text.value = [text.value.trimEnd(), notes].filter(Boolean).join('\n\n');
        text.focus();
        button.textContent = label;
      } catch (error) {
        button.textContent = error.message;
      }

      button.disabled = false;
    });
    button.hidden = false;
  }
})();
