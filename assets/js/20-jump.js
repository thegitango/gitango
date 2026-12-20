// The search field in the header. While someone types, it suggests repositories, people,
// issues, files and pages.
(() => {
  const input = document.querySelector('[data-jump]');

  if (!input) {
    return;
  }

  const PAUSE = 120;
  const list = document.querySelector('#jump-list');
  const known = new Map();
  let timer;
  let chosen;

  const isOpen = () => !list.hidden;

  const choose = (option) => {
    chosen?.setAttribute('aria-selected', 'false');
    chosen = option;

    if (option) {
      option.setAttribute('aria-selected', 'true');
      option.scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', option.id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const close = () => {
    clearTimeout(timer);
    choose(undefined);
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  };

  const draw = (html) => {
    choose(undefined);
    list.innerHTML = html;
    list.hidden = !list.children.length;
    input.setAttribute('aria-expanded', String(isOpen()));
    list.querySelectorAll('[role="option"]').forEach((option, index) => {
      option.id = `jump-${index}`;
    });
  };

  const load = async () => {
    const words = input.value.trim();

    if (!known.has(words)) {
      const query = new URLSearchParams({ q: words, in: input.dataset.jump });

      known.set(words, site.html(`/search/jump?${query}`));
    }

    try {
      const { text } = await known.get(words);

      // Something else may have been typed meanwhile.
      if (words === input.value.trim() && document.activeElement === input) {
        draw(text);
      }
    } catch {
      known.delete(words);
      close();
    }
  };

  const open = () => {
    input.focus();
    input.select();
  };

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-expanded', 'false');
  input.addEventListener('focus', load);
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(load, PAUSE);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const options = [...list.querySelectorAll('[role="option"]')];
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const at = options.indexOf(chosen);

      event.preventDefault();

      if (!isOpen()) {
        load();
      } else if (at < 0) {
        choose(step > 0 ? options[0] : options.at(-1));
      } else {
        // Before the first one and after the last one is the field itself.
        choose(options[at + step]);
      }
    } else if (event.key === 'Enter' && chosen) {
      event.preventDefault();
      chosen.click();
    }
  });

  // A click on a suggestion must not take the focus away before it follows the link.
  list.addEventListener('mousedown', (event) => event.preventDefault());
  input.addEventListener('blur', close);

  site.shortcut('/', 'Search', open);
  document.addEventListener('keydown', (event) => {
    if (
      event.key.toLowerCase() === 'k' &&
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      !event.target.closest?.('textarea, [contenteditable]')
    ) {
      event.preventDefault();
      open();
    }
  });
})();
