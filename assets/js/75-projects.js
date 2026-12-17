// Projects: moving items by dragging or with the keyboard, changing fields in the
// table, the panel of an item and the bars of the roadmap. Without a script, the
// forms and the pages of the items do the same.
(() => {
  // A choice that sends its form at once, such as a status in the sidebar of an
  // issue.
  for (const select of document.querySelectorAll('select[data-submit]')) {
    const button = select.form.querySelector('button[type="submit"]');

    if (button) {
      button.hidden = true;
    }

    select.addEventListener('change', () => select.form.requestSubmit());
  }

  // The type of a new field. Its options or iterations come with the page, so the
  // form is sent again when the type changes.
  for (const select of document.querySelectorAll('select[data-field-kind]')) {
    const refresh = select.form.querySelector('button[value="refresh"]');

    for (const part of select.form.querySelectorAll('[data-without-script]')) {
      part.hidden = true;
    }

    select.addEventListener('change', () => select.form.requestSubmit(refresh));
  }

  const list = document.getElementById('project-fields');
  const editors = new Map(
    (list ? JSON.parse(list.textContent) : []).map((field) => [
      String(field.id),
      field,
    ]),
  );

  // Shows a problem above the items for a while.
  const tell = (text) => {
    let note = document.querySelector('[data-project-problem]');

    if (!note) {
      note = document.createElement('p');
      note.className = 'flash bad';
      note.setAttribute('role', 'alert');
      note.dataset.projectProblem = '';
      document.querySelector('.project-count')?.after(note);
    }

    note.textContent = text;
    note.hidden = false;
    clearTimeout(note.timer);
    note.timer = setTimeout(() => {
      note.hidden = true;
    }, 8000);
  };

  const addressOf = (home, element) =>
    `${home}/items/${element.closest('[data-item]').dataset.item}`;

  // What a cell shows for a value that the server sent back.
  const shownValue = (shown, field) => {
    const part = document.createElement('span');

    part.textContent = shown.text ?? '';

    if (shown.color) {
      part.className = `option option-${shown.color}`;
    } else if (field.kind === 'number') {
      part.className = 'cell-number';
    }

    return shown.text ? [part] : [];
  };

  // Moving items, in a table or on a board.
  for (const holder of document.querySelectorAll(
    '.project-table[data-movable], .board[data-movable]',
  )) {
    const isBoard = holder.classList.contains('board');
    const home = holder.dataset.home;
    const field = holder.dataset.field;
    const lists = () => [
      ...holder.querySelectorAll(isBoard ? '.cards' : 'tbody.project-group'),
    ];
    const itemsIn = (place) => [
      ...place.querySelectorAll(':scope > [data-item]'),
    ];
    const titleOf = (element) =>
      element
        .querySelector(isBoard ? '.card-title' : '.title-cell a')
        ?.textContent.trim() ?? 'The item';
    const handleOf = (element) =>
      isBoard ? element : element.querySelector('.grip');

    // Items can change their group only if the field of the groups is one that
    // people set. Cards stay in their own group of a column.
    const takes = (place, from) =>
      place === from ||
      (field !== undefined &&
        (!isBoard || place.dataset.group === from.dataset.group));

    const counts = () => {
      for (const place of lists()) {
        const count = isBoard
          ? place.closest('.board-column').querySelector('.board-top .count')
          : place.querySelector('.group-row .count');

        if (!count) {
          continue;
        }

        const total = isBoard
          ? place
              .closest('.board-column')
              .querySelectorAll('.cards > [data-item]').length
          : itemsIn(place).length;
        const limit = Number(count.dataset.limit || 0);

        count.textContent = limit ? `${total} / ${limit}` : String(total);
        count.classList.toggle('over', limit > 0 && total > limit);
      }
    };

    let moving = null;

    const start = (element) => {
      moving = {
        element,
        from: element.parentElement,
        before: element.nextElementSibling,
      };
      element.classList.add('is-moving');
    };

    const putBack = () => {
      const { element, from, before } = moving;

      from.insertBefore(element, before);
      element.classList.remove('is-moving');
      moving = null;
      counts();
    };

    const finish = async () => {
      const { element, from } = moving;
      const place = element.parentElement;
      const siblings = itemsIn(place);
      const at = siblings.indexOf(element);
      const fields = { after: at > 0 ? siblings[at - 1].dataset.item : '' };

      if (place !== from) {
        fields.field = field;
        fields.value = place.dataset.value;
      }

      if (place === from && element.nextElementSibling === moving.before) {
        element.classList.remove('is-moving');
        moving = null;

        return;
      }

      try {
        await site.sendFields(`${addressOf(home, element)}/move`, fields);
        element.classList.remove('is-moving');
        moving = null;
        counts();
        site.say(
          place !== from && place.dataset.name
            ? `${titleOf(element)} moved to ${place.dataset.name}.`
            : `${titleOf(element)} moved.`,
        );
      } catch (error) {
        putBack();
        tell(error.message);
      }
    };

    // Puts an item before or after another one, or at the end of a list.
    const place = (element, target, isAfter) => {
      if (target) {
        target.parentElement.insertBefore(
          element,
          isAfter ? target.nextElementSibling : target,
        );
      }
    };

    // Dragging with a mouse. Rows move by their handle, cards as a whole.
    for (const element of holder.querySelectorAll('[data-item]')) {
      if (isBoard) {
        element.draggable = true;

        for (const link of element.querySelectorAll('a')) {
          link.draggable = false;
        }
      } else {
        const grip = element.querySelector('.grip');

        grip?.addEventListener('pointerdown', () => {
          element.draggable = true;
        });
      }
    }

    holder.addEventListener('dragstart', (event) => {
      const element = event.target.closest?.('[data-item]');

      if (!element || !element.draggable) {
        return;
      }

      start(element);
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', titleOf(element));
    });

    holder.addEventListener('dragover', (event) => {
      if (!moving) {
        return;
      }

      const over = event.target.closest('[data-item]');
      let target = isBoard
        ? event.target.closest('.cards')
        : event.target.closest('tbody.project-group');

      if (isBoard && !target) {
        target = [
          ...(event.target
            .closest('.board-column')
            ?.querySelectorAll('.cards') ?? []),
        ].find((each) => takes(each, moving.from));
      }

      if (!target || !takes(target, moving.from)) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';

      if (over && over !== moving.element && over.parentElement === target) {
        const box = over.getBoundingClientRect();

        place(moving.element, over, event.clientY > box.top + box.height / 2);
      } else if (!over && moving.element.parentElement !== target) {
        target.append(moving.element);
      }
    });

    holder.addEventListener('drop', (event) => {
      if (moving) {
        event.preventDefault();
        finish();
      }
    });

    holder.addEventListener('dragend', (event) => {
      const element = event.target.closest?.('[data-item]');

      if (element && !isBoard) {
        element.draggable = false;
      }

      if (moving && event.dataTransfer.dropEffect === 'none') {
        putBack();
      }
    });

    // Moving with the keyboard: Space picks an item up, the arrow keys move it,
    // Space puts it down and Escape puts it back.
    holder.addEventListener('keydown', (event) => {
      const handle = event.target.closest(isBoard ? '.card' : '.grip');

      if (!handle || event.target !== handle) {
        return;
      }

      const element = handle.closest('[data-item]');

      if (!moving) {
        if (event.key === ' ' || (!isBoard && event.key === 'Enter')) {
          event.preventDefault();
          start(element);
          site.say(
            `${titleOf(element)} picked up. Use the arrow keys to move it, Space to put it down and Escape to cancel.`,
          );
        } else if (isBoard && event.key === 'Enter') {
          element.querySelector('.card-title')?.click();
        }

        return;
      }

      if (moving.element !== element) {
        return;
      }

      const here = element.parentElement;
      const all = lists().filter((each) => takes(each, moving.from));
      const siblings = itemsIn(here);
      const at = siblings.indexOf(element);
      let moved = true;

      if (event.key === 'ArrowUp' && at > 0) {
        place(element, siblings[at - 1], false);
      } else if (event.key === 'ArrowDown' && at < siblings.length - 1) {
        place(element, siblings[at + 1], true);
      } else if (
        (event.key === 'ArrowUp' && !isBoard) ||
        (event.key === 'ArrowLeft' && isBoard)
      ) {
        const next = all[all.indexOf(here) - 1];

        if (next) {
          next.append(element);
        } else {
          moved = false;
        }
      } else if (
        (event.key === 'ArrowDown' && !isBoard) ||
        (event.key === 'ArrowRight' && isBoard)
      ) {
        const next = all[all.indexOf(here) + 1];

        if (next) {
          const first = itemsIn(next)[0];

          if (first && !isBoard) {
            place(element, first, false);
          } else {
            next.append(element);
          }
        } else {
          moved = false;
        }
      } else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        finish().then(() => handleOf(element)?.focus());

        return;
      } else if (event.key === 'Escape') {
        event.preventDefault();
        putBack();
        handleOf(element)?.focus();
        site.say('Moving cancelled.');

        return;
      } else {
        return;
      }

      event.preventDefault();
      handleOf(element)?.focus();

      if (moved) {
        const now = element.parentElement;
        const position = itemsIn(now).indexOf(element) + 1;

        site.say(
          `${now.dataset.name ? `${now.dataset.name}, ` : ''}${position} of ${itemsIn(now).length}.`,
        );
      }
    });

    holder.addEventListener('focusout', (event) => {
      // Moving the item in the page takes the focus away for a moment.
      if (
        moving &&
        event.target === handleOf(moving.element) &&
        !holder.contains(event.relatedTarget) &&
        event.relatedTarget !== null
      ) {
        putBack();
      }
    });
  }

  // Changing fields in the table: Enter or a double click opens the editor of a
  // cell, Enter saves and Escape cancels.
  for (const table of document.querySelectorAll('.project-table')) {
    const home = table.dataset.home;

    const open = (cell) => {
      const field = editors.get(cell.dataset.field);

      if (!field || cell.querySelector('.cell-editor')) {
        return;
      }

      const value = cell.dataset.value ?? '';
      let input;

      if (field.choices) {
        input = document.createElement('select');
        input.append(new Option('None', ''));

        for (const choice of field.choices) {
          input.append(
            new Option(choice.name, choice.id, false, choice.id === value),
          );
        }

        // A finished iteration isn't offered, but the cell can keep it.
        if (value && !field.choices.some((choice) => choice.id === value)) {
          input.append(new Option(cell.textContent.trim(), value, false, true));
        }
      } else {
        input = document.createElement('input');
        input.type =
          field.kind === 'number'
            ? 'number'
            : field.kind === 'date'
              ? 'date'
              : 'text';

        if (field.kind === 'number') {
          input.step = 'any';
        } else if (field.kind === 'text') {
          input.maxLength = 1024;
        }

        input.value = value;
      }

      const before = [...cell.childNodes];
      let isDone = false;

      const close = () => {
        isDone = true;
        cell.replaceChildren(...before);
        cell.focus();
      };

      const save = async () => {
        if (isDone) {
          return;
        }

        const given = input.value.trim();

        if (given === value) {
          close();

          return;
        }

        isDone = true;
        input.disabled = true;

        try {
          const answer = await site.sendFields(
            `${addressOf(home, cell)}/fields`,
            { [`value_${field.id}`]: given },
          );
          const shown = answer.cells[0];

          cell.dataset.value = shown.value == null ? '' : String(shown.value);
          cell.replaceChildren(...shownValue(shown, field));
          cell.focus();
          site.say(
            shown.text
              ? `${field.name} is ${shown.text}.`
              : `${field.name} is empty.`,
          );
        } catch (error) {
          cell.replaceChildren(...before);
          cell.focus();
          tell(error.message);
        }
      };

      input.className = 'cell-editor';
      input.setAttribute('aria-label', field.name);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          save();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          close();
        }
      });
      input.addEventListener('blur', save);

      if (field.choices) {
        input.addEventListener('change', save);
      }

      cell.replaceChildren(input);
      input.focus();
    };

    for (const cell of table.querySelectorAll('td[data-value]')) {
      const field = editors.get(cell.dataset.field);

      if (field) {
        cell.tabIndex = 0;
        cell.classList.add('can-edit');
        cell.title = `Double click or press Enter to change ${field.name}`;
      }
    }

    table.addEventListener('dblclick', (event) => {
      const cell = event.target.closest('td.can-edit');

      if (cell && !event.target.closest('a')) {
        open(cell);
      }
    });

    table.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target.matches('td.can-edit')) {
        event.preventDefault();
        open(event.target);
      }
    });
  }

  // The panel of an item, over the view. It has the page of the item.
  const panel = document.querySelector('dialog.item-panel');

  if (panel) {
    const body = panel.querySelector('.panel-body');
    const problem = panel.querySelector('[data-panel-problem]');
    const page = panel.querySelector('[data-panel-page]');
    let isChanged = false;

    const load = async (address) => {
      const { text } = await site.html(address);
      const part = new DOMParser()
        .parseFromString(text, 'text/html')
        .getElementById('item-page');

      if (!part) {
        throw new Error('The item has no page.');
      }

      page.href = address;
      problem.hidden = true;
      body.replaceChildren(document.adoptNode(part));
      site.prepare(body);
    };

    document.addEventListener('click', async (event) => {
      const link = event.target.closest('a[data-panel]');

      if (
        !link ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();

      try {
        await load(link.href);
        panel.showModal();
      } catch {
        location.assign(link.href);
      }
    });

    panel.addEventListener('submit', async (event) => {
      const form = event.target;

      event.preventDefault();

      try {
        await site.submit(form, event.submitter);
        isChanged = true;

        if (/\/(archive|restore|delete)$/.test(new URL(form.action).pathname)) {
          panel.close();

          return;
        }

        await load(page.href);
        site.say('Saved.');
      } catch (error) {
        problem.textContent = error.message;
        problem.hidden = false;
      }
    });

    panel
      .querySelector('[data-panel-close]')
      .addEventListener('click', () => panel.close());

    // A click outside of the panel closes it.
    panel.addEventListener('click', (event) => {
      if (event.target === panel) {
        panel.close();
      }
    });

    panel.addEventListener('close', () => {
      if (isChanged) {
        location.reload();
      }
    });
  }

  // The bars of the roadmap move with the mouse or the arrow keys. The right edge
  // or Shift with the arrow keys changes the target date.
  for (const roadmap of document.querySelectorAll(
    '.roadmap[data-start][data-target]',
  )) {
    const home = roadmap.dataset.home;
    const day = Number(roadmap.dataset.day);
    const first = roadmap.dataset.first;
    const starts = roadmap.dataset.start;
    const targets = roadmap.dataset.target;
    const isOneField = starts === targets;

    const moved = (date, count) => {
      const found = new Date(`${date}T00:00:00Z`);

      found.setUTCDate(found.getUTCDate() + count);

      return found.toISOString().slice(0, 10);
    };

    const between = (from, to) =>
      Math.round(
        (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
          86400000,
      );

    const draw = (bar, from, to) => {
      bar.style.left = `${between(first, from) * day}px`;
      bar.style.width = `${(between(from, to) + 1) * day}px`;
    };

    const save = async (bar, from, to) => {
      const before = { from: bar.dataset.from, to: bar.dataset.to };
      const fields = { [`value_${starts}`]: from };

      if (!isOneField) {
        fields[`value_${targets}`] = to;
      }

      try {
        const answer = await site.sendFields(
          `${addressOf(home, bar)}/fields`,
          fields,
        );
        const written = answer.cells.map((cell) => cell.text);
        const span =
          isOneField || written[0] === written[1]
            ? written[0]
            : `${written[0]} to ${written[1]}`;

        bar.dataset.from = from;
        bar.dataset.to = isOneField ? from : to;
        bar.title = span;
        bar.setAttribute('aria-label', `${bar.textContent.trim()}, ${span}`);
        site.say(span);
      } catch (error) {
        draw(bar, before.from, before.to);
        tell(error.message);
      }
    };

    roadmap.addEventListener('pointerdown', (event) => {
      const bar = event.target.closest('.roadmap-bar[tabindex]');

      if (!bar || event.button !== 0) {
        return;
      }

      const box = bar.getBoundingClientRect();
      const isEnd = !isOneField && event.clientX > box.right - 8;
      const startX = event.clientX;
      const from = bar.dataset.from;
      const to = bar.dataset.to;
      let days = 0;

      event.preventDefault();
      bar.setPointerCapture(event.pointerId);
      bar.classList.add('is-moving');

      const follow = (next) => {
        days = Math.round((next.clientX - startX) / day);

        if (isEnd) {
          const end = moved(to, days);

          draw(bar, from, between(from, end) < 0 ? from : end);
        } else {
          draw(bar, moved(from, days), moved(to, days));
        }
      };

      const stop = () => {
        bar.removeEventListener('pointermove', follow);
        bar.classList.remove('is-moving');

        if (days !== 0) {
          if (isEnd) {
            const end = moved(to, days);

            save(bar, from, between(from, end) < 0 ? from : end);
          } else {
            save(bar, moved(from, days), moved(to, days));
          }
        }
      };

      bar.addEventListener('pointermove', follow);
      bar.addEventListener('pointerup', stop, { once: true });
      bar.addEventListener('pointercancel', stop, { once: true });
    });

    let waiting = null;

    roadmap.addEventListener('keydown', (event) => {
      const bar = event.target.closest('.roadmap-bar[tabindex]');
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

      if (!bar || !step) {
        return;
      }

      event.preventDefault();

      const shown = bar.shown ?? { from: bar.dataset.from, to: bar.dataset.to };

      if (event.shiftKey && !isOneField) {
        const end = moved(shown.to, step);

        if (between(shown.from, end) >= 0) {
          shown.to = end;
        }
      } else {
        shown.from = moved(shown.from, step);
        shown.to = moved(shown.to, step);
      }

      bar.shown = shown;
      draw(bar, shown.from, shown.to);

      // Saves when the keys rest for a moment.
      clearTimeout(waiting);
      waiting = setTimeout(() => {
        bar.shown = null;
        save(bar, shown.from, shown.to);
      }, 600);
    });
  }
})();
