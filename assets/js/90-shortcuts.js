// Pressing ? lists the keyboard shortcuts of the page.
(() => {
  const list = document.querySelector('[data-shortcuts]');

  if (!list) {
    return;
  }

  site.shortcut('?', 'Show keyboard shortcuts', () => {
    list.querySelector('dl').replaceChildren(
      ...site.shortcuts.map(({ key, title }) => {
        const row = document.createElement('div');
        const name = document.createElement('dt');
        const keys = document.createElement('dd');
        const shown = document.createElement('kbd');

        name.textContent = title;
        shown.textContent = key;
        keys.append(shown);
        row.append(name, keys);

        return row;
      }),
    );
    list.showPopover();
  });
})();
