// Links to lines of a file. Clicking a line number selects the line, and
// clicking another one while holding Shift selects everything in between.
(() => {
  const view = document.querySelector('[data-lines]');

  if (!view) {
    return;
  }

  let chosen = [];
  let first;

  const rangeIn = (hash) => {
    const found = hash.match(/^#L(\d+)(?:-L?(\d+))?$/);

    if (!found) {
      return undefined;
    }

    const ends = [Number(found[1]), Number(found[2] ?? found[1])];

    return [Math.min(...ends), Math.max(...ends)];
  };

  const choose = (range) => {
    for (const row of chosen) {
      row.classList.remove('is-chosen');
    }

    chosen = [];

    for (let number = range?.[0]; number <= range?.[1]; number++) {
      const row = document.getElementById(`L${number}`);

      if (!row) {
        break;
      }

      row.classList.add('is-chosen');
      chosen.push(row);
    }
  };

  const follow = () => {
    const range = rangeIn(location.hash);

    choose(range);
    first = range?.[0];

    // Browsers only scroll to a single line by themselves.
    if (range && range[0] !== range[1]) {
      chosen[0]?.scrollIntoView({ block: 'center' });
    }
  };

  view.addEventListener('click', (event) => {
    const cell = event.target.closest('td[data-n]');

    if (!cell) {
      return;
    }

    const number = Number(cell.dataset.n);
    const ends =
      event.shiftKey && first ? [first, number].sort((a, b) => a - b) : [number];

    if (ends.length === 1) {
      first = number;
    }

    history.replaceState(null, '', `#${ends.map((each) => `L${each}`).join('-')}`);
    choose([ends[0], ends[ends.length - 1]]);
    getSelection().removeAllRanges();
    dispatchEvent(new CustomEvent('lines'));
  });

  // Holding Shift would also select text.
  view.addEventListener('mousedown', (event) => {
    if (event.shiftKey && event.target.closest('td[data-n]')) {
      event.preventDefault();
    }
  });

  site.shortcut('y', 'Go to file permalink', () => {
    history.replaceState(
      null,
      '',
      view.dataset.lines + location.search + location.hash,
    );
  });

  addEventListener('hashchange', follow);
  follow();
})();
