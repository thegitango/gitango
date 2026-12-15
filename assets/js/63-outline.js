// The list of symbols next to a file.
(() => {
  const outline = document.querySelector('[data-outline]');

  if (!outline) {
    return;
  }

  const input = outline.querySelector('input');
  const rows = [...outline.querySelectorAll('li')];
  const links = rows.map((row) => row.querySelector('a'));
  const lines = links.map((link) => Number(link.hash.slice(2)));

  // Marks the symbol that contains the selected line.
  const mark = () => {
    const line = Number(location.hash.match(/^#L(\d+)/)?.[1] ?? 0);
    const at = lines.findLastIndex((each) => each <= line);

    links.forEach((link, index) => {
      if (index === at) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  input.addEventListener('input', () => {
    const words = input.value.trim().toLowerCase();

    for (const row of rows) {
      row.hidden = !row.lastChild.lastElementChild.textContent
        .toLowerCase()
        .includes(words);
    }
  });
  input.hidden = rows.length < 8;

  addEventListener('hashchange', mark);
  addEventListener('lines', mark);
  mark();
})();
