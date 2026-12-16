// Copy buttons. They stay hidden if the clipboard isn't available, which
// requires HTTPS.
(() => {
  if (!navigator.clipboard) {
    return;
  }

  const textOf = (source) =>
    'value' in source
      ? source.value
      : [...source.children].map((each) => each.textContent.trim()).join('\n');

  for (const button of document.querySelectorAll('[data-copy]')) {
    const source = document.getElementById(button.dataset.copy);
    const label = button.lastChild;
    const before = label.textContent;
    let timer;

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(textOf(source));
        label.textContent = ' Copied';
      } catch {
        label.textContent = " Couldn't copy";
      }

      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = before;
      }, 2000);
    });

    button.hidden = false;
  }

  // Icon buttons have no room for text, so they change color.
  const copyWith = (button, read) => {
    const title = button.title;
    let timer;

    const show = (text, name) => {
      button.title = text;
      button.classList.toggle('is-copied', name === 'good');
      site.say(text);
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.title = title;
        button.classList.remove('is-copied');
      }, 2000);
    };

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(await read());
        show('Copied', 'good');
      } catch {
        show("Couldn't copy", 'bad');
      }
    });
    button.hidden = false;
  };

  for (const button of document.querySelectorAll('[data-copy-text]')) {
    copyWith(button, () => button.dataset.copyText);
  }

  for (const button of document.querySelectorAll('[data-copy-file]')) {
    copyWith(button, async () => (await site.html(button.dataset.copyFile)).text);
  }

  site.prepareWith((part) => {
    for (const button of part.querySelectorAll('[data-copy-url]')) {
      copyWith(
        button,
        () => new URL(button.dataset.copyUrl, location.href).href,
      );
    }
  });

  // An address that always shows the same version of a file.
  for (const button of document.querySelectorAll('[data-copy-link]')) {
    copyWith(
      button,
      () => new URL(button.dataset.copyLink, location.href) + location.hash,
    );
  }
})();
