// Changed files: loads large diffs and hidden lines, and adds comments to lines.
(() => {
  const AT_ONCE = 100;
  const view = document.querySelector('[data-changes]');

  if (!view) {
    return;
  }

  const { changes: home, to, other, view: kind } = view.dataset;
  const isSplit = kind === 'split';
  const rowsOf = (html) => {
    const part = document.createElement('template');

    part.innerHTML = html;

    return part.content;
  };

  // Shows why something didn't load, next to its button.
  const complain = (button, error) => {
    button.title = error.message;
    site.say(error.message);
    button.disabled = false;
  };

  // Opens or closes a file.
  site.foldFile = (file, isOpen) => {
    file.querySelector('.diff-fold').setAttribute('aria-expanded', isOpen);
    file.querySelector('.diff-body').hidden = !isOpen;
  };

  view.addEventListener('click', (event) => {
    const button = event.target.closest('.diff-fold');

    if (button) {
      site.foldFile(
        button.closest('[data-path]'),
        button.getAttribute('aria-expanded') !== 'true',
      );
    }
  });

  // The keys j and k go through the files.
  const files = [...view.querySelectorAll('[data-path]')];

  // The file that someone is in: the one with the focus, or the first one that isn't
  // above the visible part of the page.
  site.fileHere = () => {
    const focused = document.activeElement.closest('[data-path]');

    return (
      focused ??
      files.find((file) => file.getBoundingClientRect().bottom > 120)
    );
  };

  const goTo = (step) => {
    const focused = document.activeElement.closest('[data-path]');
    const here = files.indexOf(site.fileHere());
    const top = files[here]?.getBoundingClientRect().top ?? 0;
    const isAhead = !focused && step > 0 && top > 0;
    const next = files[isAhead ? here : here + step];

    if (next) {
      next.scrollIntoView();
      next.querySelector('.diff-fold').focus({ preventScroll: true });
    }
  };

  if (files.length) {
    site.shortcut('j', 'Next file', () => goTo(1));
    site.shortcut('k', 'Previous file', () => goTo(-1));
  }

  view.addEventListener('click', async (event) => {
    const link = event.target.closest('[data-load-diff]');

    if (!link || event.metaKey || event.ctrlKey) {
      return;
    }

    event.preventDefault();
    link.textContent = 'Loading';

    try {
      const { text } = await site.html(link.href);
      const part = document.getElementById('diff-frame').content.cloneNode(true);

      part.querySelector('tbody').append(rowsOf(text));

      const file = link.closest('[data-path]');

      link.closest('.diff-note').replaceWith(part);
      file.dispatchEvent(new CustomEvent('diff', { bubbles: true }));
    } catch (error) {
      link.textContent = 'Load diff';
      link.parentElement.querySelector('p').textContent = error.message;
    }
  });

  // Loads the lines next to the changes first.
  view.addEventListener('click', async (event) => {
    const button = event.target.closest('.expand');

    if (!button) {
      return;
    }

    const row = button.closest('tr');
    const path = button.closest('[data-path]').dataset.path;
    const first = Number(button.dataset.from);
    const isEnd = !button.dataset.to;
    const last = isEnd ? first + AT_ONCE - 1 : Number(button.dataset.to);
    const isAll = last - first < AT_ONCE * 1.5;
    const from = isEnd || isAll ? first : last - AT_ONCE + 1;
    const query = new URLSearchParams({
      from,
      to: last,
      shift: button.dataset.shift,
      view: kind,
    });

    if (other) {
      query.set('with', other);
    }

    button.disabled = true;

    try {
      const { text, headers } = await site.html(
        `${home}/lines/${to}/${site.encoded(path)}?${query}`,
      );
      const rows = rowsOf(text);

      if (isEnd) {
        row.before(rows);
        button.dataset.from = last + 1;

        if (last >= Number(headers.get('X-Lines'))) {
          row.remove();
        }
      } else {
        row.after(rows);
        button.dataset.to = from - 1;

        if (from === first) {
          row.remove();
        }
      }

      button.disabled = false;
    } catch (error) {
      complain(button, error);
    }
  });

  // Comments on lines.
  const form = document.querySelector('[data-line-comment]');

  if (!form) {
    return;
  }

  const button = document.createElement('button');
  const canPickSeveral = Boolean(
    form.content.querySelector('[name="start_line"]'),
  );

  const prepare = (part) => {
    for (const table of part.querySelectorAll('.diff-table')) {
      if (table.closest('.notes, .file-notes')) {
        continue;
      }

      table.tabIndex = 0;
      table.setAttribute(
        'aria-label',
        'Changed lines. Use the arrow keys to choose a line and Enter to comment.',
      );
    }
  };

  prepare(view);
  view.addEventListener('diff', (event) => prepare(event.target));

  button.type = 'button';
  button.className = 'line-button';
  button.title = canPickSeveral
    ? 'Comment on this line, or drag to select several'
    : 'Comment on this line';
  button.setAttribute('aria-label', 'Comment on this line');
  button.tabIndex = -1;
  button.textContent = '+';

  // The rows of a table with numbers of lines.
  const rowsIn = (table) =>
    [...table.rows].filter(
      (row) => !row.matches('.notes, .gap') && row.querySelector('[data-side]'),
    );

  // The cell with the number of the line that's commented on. Both numbers of
  // an unchanged line are in the same row, and the new one is used.
  const cellOf = (target) => {
    const cell = target.closest('td');
    const row = cell?.closest('.diff-table tr');

    if (!row || row.matches('.notes, .gap') || row.closest('.notes, .file-notes')) {
      return undefined;
    }

    if (!isSplit) {
      return [...row.querySelectorAll('[data-side]')].at(-1);
    }

    return cell.matches('.n')
      ? cell.dataset.side && cell
      : cell.previousElementSibling?.dataset.side && cell.previousElementSibling;
  };

  const numberOf = (cell) => Number(cell.dataset.n);

  // The lines between two cells of the same side, with the first one at the top.
  const between = (one, other) => {
    const table = one.closest('table');
    const { side } = one.dataset;
    const rows = rowsIn(table);
    const ends = [one, other].map((cell) => rows.indexOf(cell.parentElement));
    const cells = rows
      .slice(Math.min(...ends), Math.max(...ends) + 1)
      .map((row) => row.querySelector(`[data-side="${side}"]`))
      .filter(Boolean);

    return { rows: rows.slice(Math.min(...ends), Math.max(...ends) + 1), cells };
  };

  let picked = [];

  const pick = (rows) => {
    for (const row of picked) {
      row.classList.remove('is-picked');
    }

    picked = rows;

    for (const row of rows) {
      row.classList.add('is-picked');
    }
  };

  // Adds the form below a place, unless it's already there.
  const addForm = (place, values, title) => {
    const copy = site.copyOf(form);
    const added = copy.querySelector('form');
    const { elements } = added;
    const heading = added.querySelector('[data-lines-title]');
    const suggest = added.querySelector('[data-suggest-change]');

    for (const [field, value] of Object.entries(values)) {
      if (elements[field]) {
        elements[field].value = value;
      }
    }

    if (heading) {
      heading.textContent = title;
    }

    if (suggest) {
      suggest.hidden = values.side !== 'new' || !values.line;
    }

    site.prepare(copy);
    place(copy);
    site.prepareWriting(added);
    added.querySelector('textarea').focus();

    return added;
  };

  const open = (cell, other = cell) => {
    const { cells, rows } = between(cell, other);
    const first = cells[0];
    const end = cells.at(-1);
    const { side } = end.dataset;
    const row = rows.at(-1);
    const isOne = first === end;
    const name = `${side}-${isOne ? '' : `${first.dataset.n}-`}${end.dataset.n}`;
    const about = side === 'old' ? ' of the old version' : '';
    let last = row;

    while (last.nextElementSibling?.matches('.notes')) {
      last = last.nextElementSibling;

      if (last.dataset.name === name) {
        last.querySelector('textarea')?.focus();

        return;
      }
    }

    const added = document.createElement('tr');
    const inside = document.createElement('td');

    added.className = 'notes';
    added.dataset.name = name;
    inside.colSpan = isSplit ? 4 : 3;
    added.append(inside);
    last.after(added);

    const part = addForm(
      (copy) => inside.append(copy),
      {
        path: row.closest('[data-path]').dataset.path,
        side,
        line: end.dataset.n,
        start_line: isOne ? '' : first.dataset.n,
      },
      isOne
        ? `Comment on line ${end.dataset.n}${about}`
        : `Comment on lines ${first.dataset.n} to ${end.dataset.n}${about}`,
    );

    part.querySelector('[data-cancel]').addEventListener('click', () => {
      added.remove();
      pick([]);
      row.closest('table').focus();
    });
  };

  // Comments on a whole file.
  for (const each of view.querySelectorAll('[data-comment-file]')) {
    each.hidden = false;
    each.addEventListener('click', (event) => {
      event.preventDefault();

      const file = each.closest('[data-path]');
      const notes = file.querySelector('[data-file-notes]');

      site.foldFile(file, true);

      if (notes.querySelector(':scope > form')) {
        notes.querySelector(':scope > form textarea').focus();

        return;
      }

      const part = addForm(
        (copy) => notes.append(copy),
        { path: file.dataset.path, side: 'new', line: '', start_line: '' },
        'Comment on this file',
      );

      part
        .querySelector('[data-cancel]')
        .addEventListener('click', () => part.remove());
    });
  }

  // Starts the text of a suggested change with the lines it replaces.
  view.addEventListener('click', (event) => {
    const suggest = event.target.closest('[data-suggest-change]');

    if (!suggest) {
      return;
    }

    const part = suggest.closest('form');
    const table = part.closest('.notes').closest('table');
    const { start_line: start, line } = part.elements;
    const texts = [];

    for (
      let number = Number(start.value || line.value);
      number <= Number(line.value);
      number++
    ) {
      const cell = rowsIn(table)
        .map((row) =>
          row.querySelector(`:scope > [data-side="new"][data-n="${number}"]`),
        )
        .find(Boolean);

      // Hidden lines aren't loaded.
      if (!cell) {
        site.say('Show all lines first.');

        return;
      }

      texts.push(
        cell.parentElement
          .querySelector(isSplit ? ':scope > td:last-child' : ':scope > td.c')
          .textContent.replace(/\n$/, ''),
      );
    }

    const text = part.querySelector('textarea');
    const words = texts.join('\n');
    const longest = Math.max(
      2,
      ...[...words.matchAll(/`+/g)].map(([ticks]) => ticks.length),
    );
    const fence = '`'.repeat(longest + 1);
    const before = text.value && !text.value.endsWith('\n') ? '\n' : '';

    site.insert(text, `${before}${fence}suggestion\n${words}\n${fence}\n`);
  });

  let dragged;
  let latest;

  view.addEventListener('mouseover', (event) => {
    const cell = cellOf(event.target);

    if (cell && button.parentElement !== cell && !dragged) {
      cell.append(button);
    }
  });

  // Dragging the button over other lines selects them too. With Shift, it's
  // everything up to the last line that was commented on.
  const isNear = (cell, other) =>
    cell &&
    other &&
    cell.closest('table') === other.closest('table') &&
    other.isConnected;

  button.addEventListener('pointerdown', (event) => {
    const start = button.parentElement;

    event.preventDefault();

    if (!canPickSeveral) {
      return;
    }

    dragged = { start, end: start };
    pick([start.parentElement]);

    const move = ({ clientX, clientY }) => {
      const under = document.elementFromPoint(clientX, clientY);
      const cell = under && cellOf(under);
      const same =
        cell &&
        cell.parentElement.querySelector(
          `:scope > [data-side="${start.dataset.side}"]`,
        );

      if (isNear(same, start)) {
        dragged.end = same;
        pick(between(start, same).rows);
      }
    };
    const stop = () => {
      document.removeEventListener('pointermove', move);
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', stop, { once: true });
    document.addEventListener('pointercancel', stop, { once: true });
  });

  // The button doesn't get a click if it was released over another line.
  document.addEventListener('pointerup', (event) => {
    if (!dragged) {
      return;
    }

    const { start, end } = dragged;

    dragged = undefined;

    const from =
      event.shiftKey && isNear(start, latest) &&
      latest.dataset.side === start.dataset.side
        ? latest
        : start;

    pick(between(from, end).rows);
    latest = end;
    open(from, end);
  });

  button.addEventListener('click', (event) => {
    // A pointer has opened the form already.
    if (!canPickSeveral || event.detail === 0) {
      open(button.parentElement);
    }
  });

  // With the keyboard: the arrow keys move between lines, with Shift they select
  // several, and Enter comments.
  let anchor;

  const mark = (row) => {
    row.closest('table').querySelector('.is-chosen')?.classList.remove('is-chosen');
    row.classList.add('is-chosen');
    row.scrollIntoView({ block: 'nearest' });
  };

  // What a screen reader says for a row: its line and what happened to it.
  const read = (row) => {
    const numbered = (cell) =>
      isSplit ? cell.previousElementSibling : lastCell(row);
    const parts = [...row.querySelectorAll(':scope > .c')]
      .filter((cell) => numbered(cell)?.dataset.side)
      .map((cell) => {
        const kind = [cell, row].some((each) => each.matches('.add'))
          ? 'added'
          : [cell, row].some((each) => each.matches('.del'))
            ? 'deleted'
            : '';

        return `Line ${numbered(cell).dataset.n}${kind && ` ${kind}`}: ${cell.textContent.trim() || 'empty'}`;
      });

    site.say([...new Set(parts)].join('. '));
  };

  view.addEventListener('focusin', (event) => {
    const table = event.target;

    if (table.matches('.diff-table') && !table.querySelector('.is-chosen')) {
      const row = rowsIn(table)[0];

      row?.classList.add('is-chosen');

      if (row) {
        read(row);
      }
    }
  });

  view.addEventListener('focusout', (event) => {
    if (event.target.matches('.diff-table')) {
      event.target.querySelector('.is-chosen')?.classList.remove('is-chosen');
    }
  });

  const lastCell = (row) => [...row.querySelectorAll(':scope > [data-side]')].at(-1);

  view.addEventListener('keydown', (event) => {
    const table = event.target;

    if (!table.matches('.diff-table')) {
      return;
    }

    const rows = rowsIn(table);
    const at = rows.findIndex((row) => row.matches('.is-chosen'));

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const next = rows[at + (event.key === 'ArrowDown' ? 1 : -1)];

      if (!next) {
        return;
      }

      event.preventDefault();
      mark(next);

      if (!event.shiftKey || !canPickSeveral) {
        anchor = undefined;
        pick([]);
        read(next);

        return;
      }

      anchor ??= lastCell(rows[at]);

      const end = next.querySelector(
        `:scope > [data-side="${anchor.dataset.side}"]`,
      );

      if (end) {
        pick(between(anchor, end).rows);
        site.say(`Lines ${anchor.dataset.n} to ${end.dataset.n} selected`);
      }
    } else if (event.key === 'Enter' && rows[at]) {
      event.preventDefault();

      const end =
        anchor &&
        rows[at].querySelector(`:scope > [data-side="${anchor.dataset.side}"]`);

      open(end ? anchor : lastCell(rows[at]), end || lastCell(rows[at]));
      anchor = undefined;
    }
  });
})();
