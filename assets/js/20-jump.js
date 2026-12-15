// Pressing / moves the focus to the search box.
(() => {
  const box = document.querySelector('[data-jump]');

  if (box) {
    site.shortcut('/', 'Search', () => {
      box.focus();
      box.select();
    });
  }
})();
