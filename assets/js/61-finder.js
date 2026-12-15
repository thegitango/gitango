// Finds a file by parts of its path.
(() => {
  const finder = document.querySelector('[data-finder]');

  if (!finder) {
    return;
  }

  const MOST_SHOWN = 50;
  const button = document.querySelector('[data-finder-button]');
  const input = finder.querySelector('input');
  const list = finder.querySelector('ul');
  const note = finder.querySelector('[data-finder-note]');
  let files;
  let isCut = false;
  let at = 0;

  // Where the letters of `words` are in a path, or `undefined` if they aren't
  // all there. Letters in the file name and next to each other count more.
  const match = (file, words) => {
    const { lower, path } = file;
    const places = [];
    let score = 0;
    let from = lower.lastIndexOf('/') + 1;
    const start = from;

    // The name of the file first, and then the whole path.
    for (const first of start ? [start, 0] : [0]) {
      from = first;
      places.length = 0;
      score = first === start ? 20 : 0;

      for (const letter of words) {
        const place = lower.indexOf(letter, from);

        if (place < 0) {
          break;
        }

        const before = path[place - 1];

        if (places.length && place === from) {
          score += 8;
        } else if (!before || '/._- '.includes(before)) {
          score += 6;
        } else if (/[a-z]/.test(before) && /[A-Z]/.test(path[place])) {
          score += 5;
        }

        places.push(place);
        from = place + 1;
      }

      if (places.length === words.length) {
        const whole = lower.indexOf(words, first);

        if (whole >= 0) {
          score += 10 + (whole === start ? 10 : 0);

          return {
            path,
            places: Array.from(words, (_, index) => whole + index),
            score: score - path.length / 50,
          };
        }

        return { path, places, score: score - path.length / 50 };
      }
    }

    return undefined;
  };

  const choose = (position) => {
    const rows = list.children;

    rows[at]?.setAttribute('aria-selected', 'false');
    at = Math.max(0, Math.min(position, rows.length - 1));

    if (rows[at]) {
      rows[at].setAttribute('aria-selected', 'true');
      rows[at].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', rows[at].id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const draw = ({ path, places }, index) => {
    const marked = new Set(places);
    const row = document.createElement('li');
    const link = document.createElement('a');

    row.id = `file-option-${index}`;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', 'false');
    link.href = finder.dataset.address + site.encoded(path);
    link.tabIndex = -1;
    link.innerHTML = Array.from(path, (letter, place) =>
      marked.has(place) ? `<b>${site.escaped(letter)}</b>` : site.escaped(letter),
    )
      .join('')
      .replaceAll('</b><b>', '');
    row.append(link);

    return row;
  };

  const show = () => {
    if (!files) {
      return;
    }

    const words = input.value.toLowerCase().replace(/\s+/g, '');
    const found = [];

    for (const file of files) {
      if (!words) {
        found.push({ path: file.path, places: [], score: 0 });

        if (found.length === MOST_SHOWN) {
          break;
        }

        continue;
      }

      const matched = match(file, words);

      if (matched) {
        found.push(matched);
      }
    }

    found.sort((one, other) => other.score - one.score);
    list.replaceChildren(...found.slice(0, MOST_SHOWN).map(draw));
    note.textContent = !found.length
      ? 'No files found.'
      : isCut
        ? `Only the first ${files.length.toLocaleString('en')} files are searched.`
        : '';
    choose(0);
  };

  finder.addEventListener('toggle', async (event) => {
    if (event.newState !== 'open') {
      return;
    }

    input.focus();
    input.select();

    if (files) {
      return;
    }

    try {
      const found = await site.json(finder.dataset.finder);

      isCut = found.is_cut;
      files = found.paths.map((path) => ({ path, lower: path.toLowerCase() }));
      show();
    } catch (error) {
      note.textContent = error.message;
    }
  });

  input.addEventListener('input', show);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      choose(at + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      list.children[at]?.querySelector('a').click();
    }
  });

  site.shortcut('t', 'Go to file', () => finder.showPopover());
  button.hidden = false;
})();
