// The keyboard shortcuts of the page. Pressing ? lists them. The letters after g open
// the pages in the sidebar.
(() => {
  const list = document.querySelector('[data-shortcuts]');

  if (!list) {
    return;
  }

  const PAGES = {
    actions: 'a',
    discussions: 'd',
    issues: 'i',
    packages: 'k',
    projects: 'b',
    pulls: 'p',
    releases: 'r',
    security: 's',
    wiki: 'w',
  };
  const known = new Set();

  const go = (key, title, link) => {
    if (link && !known.has(key)) {
      known.add(key);
      site.shortcut(`g ${key}`, title, () => link.click());
    }
  };

  go('h', 'Go to the start page', document.querySelector('.bar .brand'));
  go('n', 'Go to notifications', document.querySelector('.bar .bell'));

  for (const link of document.querySelectorAll('#rail li > a')) {
    const title = [...link.childNodes]
      .filter((each) => each.nodeType === Node.TEXT_NODE)
      .map((each) => each.textContent.trim())
      .join('');
    const key =
      title === 'Code' ? 'c' : PAGES[link.pathname.split('/').at(-1)];

    if (key) {
      go(key, `Go to ${title.toLowerCase()}`, link);
    }
  }

  const draw = () => {
    list.querySelector('dl').replaceChildren(
      ...site.shortcuts.map(({ key, title }) => {
        const row = document.createElement('div');
        const name = document.createElement('dt');
        const keys = document.createElement('dd');

        name.textContent = title;
        key.split(' ').forEach((each, index) => {
          const shown = document.createElement('kbd');

          shown.textContent = each;
          keys.append(...(index ? [' then ', shown] : [shown]));
        });
        row.append(name, keys);

        return row;
      }),
    );
  };

  const choice = list.querySelector('input');

  choice.checked = site.usesKeys();
  choice.addEventListener('change', () => {
    try {
      localStorage.setItem('shortcuts', choice.checked ? 'on' : 'off');
    } catch {
      choice.checked = true;
    }
  });

  list.addEventListener('beforetoggle', draw);
  site.shortcut('?', 'Show keyboard shortcuts', () => list.showPopover());

  for (const button of document.querySelectorAll('[data-shortcuts-button]')) {
    button.hidden = false;
  }
})();
