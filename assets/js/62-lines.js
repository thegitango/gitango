// Links to lines of a file. The arrow keys choose a line too, and with Shift several.
// Clicking a line number selects the line, and
// clicking another one while holding Shift selects everything in between. On a
// page with several files, the ids of the lines start with `data-prefix`.
(() => {
  const views = [...document.querySelectorAll('[data-lines]')];

  if (!views.length) {
    return;
  }

  let chosen = [];
  let first;

  const prefixOf = (view) => view.dataset.prefix ?? '';

  const rangeIn = (hash) => {
    for (const view of views) {
      const start = `#${prefixOf(view)}`;
      const found = hash.startsWith(start)
        ? hash.slice(start.length).match(/^L(\d+)(?:-L?(\d+))?$/)
        : null;

      if (found) {
        const ends = [Number(found[1]), Number(found[2] ?? found[1])];

        return { view, range: [Math.min(...ends), Math.max(...ends)] };
      }
    }

    return undefined;
  };

  const choose = (view, range) => {
    for (const row of chosen) {
      row.classList.remove('is-chosen');
    }

    chosen = [];

    for (let number = range?.[0]; number <= range?.[1]; number++) {
      const row = document.getElementById(`${prefixOf(view)}L${number}`);

      if (!row) {
        break;
      }

      row.classList.add('is-chosen');
      chosen.push(row);
    }
  };

  const follow = () => {
    const found = rangeIn(location.hash);

    choose(found?.view, found?.range);
    here = undefined;
    first = found && { view: found.view, number: found.range[0] };

    // Browsers only scroll to a single line by themselves.
    if (found && found.range[0] !== found.range[1]) {
      chosen[0]?.scrollIntoView({ block: 'center' });
    }
  };

  // Selects a line, or everything between it and the first selected one.
  const select = (view, number, isRange) => {
    const ends =
      isRange && first?.view === view
        ? [first.number, number].sort((a, b) => a - b)
        : [number];

    if (ends.length === 1) {
      first = { view, number };
    }

    history.replaceState(
      null,
      '',
      `#${prefixOf(view)}${ends.map((each) => `L${each}`).join('-')}`,
    );
    choose(view, [ends[0], ends[ends.length - 1]]);
    dispatchEvent(new CustomEvent('lines'));

    return ends;
  };

  // The line where the arrow keys are.
  let here;

  for (const view of views) {
    view.addEventListener('click', (event) => {
      const cell = event.target.closest('td[data-n]');

      if (!cell) {
        return;
      }

      here = Number(cell.dataset.n);
      select(view, here, event.shiftKey);
      getSelection().removeAllRanges();
    });

    view.tabIndex = 0;
    view.setAttribute(
      'aria-label',
      'Lines of the file. Use the arrow keys to choose a line.',
    );

    if (view.localName !== 'table') {
      view.setAttribute('role', 'group');
    }

    view.addEventListener('keydown', (event) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

      if (!step || event.target !== view || event.altKey || event.metaKey) {
        return;
      }

      event.preventDefault();

      const number = first?.view === view ? (here ?? first.number) + step : 1;
      const row = document.getElementById(`${prefixOf(view)}L${number}`);

      if (!row) {
        return;
      }

      here = number;

      const ends = select(view, number, event.shiftKey);

      row.scrollIntoView({ block: 'nearest' });
      site.say(
        ends.length > 1 && ends[0] !== ends[1]
          ? `Lines ${ends[0]} to ${ends[1]} selected`
          : `Line ${number}: ${row.textContent.replace(/^\s*\d+/, '').trim() || 'empty'}`,
      );
    });

    // Holding Shift would also select text.
    view.addEventListener('mousedown', (event) => {
      if (event.shiftKey && event.target.closest('td[data-n]')) {
        event.preventDefault();
      }
    });
  }

  site.shortcut('y', 'Go to file permalink', () => {
    history.replaceState(
      null,
      '',
      views[0].dataset.lines + location.search + location.hash,
    );
  });

  addEventListener('hashchange', follow);
  follow();
})();
