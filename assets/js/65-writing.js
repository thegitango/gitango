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

      // Ctrl and Enter, or Command and Enter on a Mac, submit the form.
      text.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          text.form.requestSubmit();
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
