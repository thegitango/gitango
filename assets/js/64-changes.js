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
  let count = 0;

  const prepare = (part) => {
    for (const table of part.querySelectorAll('.diff-table')) {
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
  button.title = 'Comment on this line';
  button.setAttribute('aria-label', 'Comment on this line');
  button.tabIndex = -1;
  button.textContent = '+';

  // The cell with the number of the line that's commented on. Both numbers of
  // an unchanged line are in the same row, and the new one is used.
  const cellOf = (target) => {
    const cell = target.closest('td');
    const row = cell?.closest('.diff-table tr');

    if (!row || row.matches('.notes, .gap')) {
      return undefined;
    }

    if (!isSplit) {
      return [...row.querySelectorAll('[data-side]')].at(-1);
    }

    return cell.matches('.n')
      ? cell.dataset.side && cell
      : cell.previousElementSibling?.dataset.side && cell.previousElementSibling;
  };

  const open = (cell) => {
    const row = cell.parentElement;
    const { n, side } = cell.dataset;
    const name = `${side}-${n}`;
    let last = row;

    while (last.nextElementSibling?.matches('.notes')) {
      last = last.nextElementSibling;

      if (last.dataset.name === name) {
        last.querySelector('textarea').focus();

        return;
      }
    }

    const added = document.createElement('tr');
    const inside = document.createElement('td');

    added.className = 'notes';
    added.dataset.name = name;
    inside.colSpan = isSplit ? 4 : 3;
    inside.append(form.content.cloneNode(true));
    added.append(inside);
    last.after(added);

    const fields = added.querySelector('form').elements;
    const text = added.querySelector('textarea');

    fields.path.value = row.closest('[data-path]').dataset.path;
    fields.side.value = side;
    fields.line.value = n;
    text.id = `line-body-${++count}`;
    site.prepareWriting(added);
    added.querySelector('[data-cancel]').addEventListener('click', () => {
      added.remove();
      row.closest('table').focus();
    });
    text.focus();
  };

  view.addEventListener('mouseover', (event) => {
    const cell = cellOf(event.target);

    if (cell && button.parentElement !== cell) {
      cell.append(button);
    }
  });

  button.addEventListener('click', () => open(button.parentElement));

  // With the keyboard: the arrow keys move between lines, and Enter comments.
  view.addEventListener('focusin', (event) => {
    if (event.target.matches('.diff-table')) {
      event.target.querySelector('.is-chosen') ??
        event.target.querySelector('tr:has([data-side])')?.classList.add(
          'is-chosen',
        );
    }
  });

  view.addEventListener('focusout', (event) => {
    if (event.target.matches('.diff-table')) {
      event.target.querySelector('.is-chosen')?.classList.remove('is-chosen');
    }
  });

  view.addEventListener('keydown', (event) => {
    const table = event.target;

    if (!table.matches('.diff-table')) {
      return;
    }

    const rows = [...table.rows].filter((row) => row.querySelector('[data-side]'));
    const at = rows.findIndex((row) => row.matches('.is-chosen'));

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const next = rows[at + (event.key === 'ArrowDown' ? 1 : -1)];

      if (next) {
        event.preventDefault();
        rows[at]?.classList.remove('is-chosen');
        next.classList.add('is-chosen');
        next.scrollIntoView({ block: 'nearest' });
      }
    } else if (event.key === 'Enter' && rows[at]) {
      event.preventDefault();
      open([...rows[at].querySelectorAll('[data-side]')].at(-1));
    }
  });
})();
