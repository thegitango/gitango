// Suggestions while typing: people after @, issues after #, and the values of fields
// for a user, a team, a repository or an issue.
(() => {
  let count = 0;

  // Where a position in a text area is on the screen. A copy of the text with
  // the same styles has the same line breaks.
  const placeIn = (text, position) => {
    const copy = document.createElement('div');
    const mark = document.createElement('span');
    const style = getComputedStyle(text);

    for (const name of [
      'border',
      'boxSizing',
      'font',
      'letterSpacing',
      'lineHeight',
      'padding',
      'tabSize',
      'textIndent',
      'wordSpacing',
    ]) {
      copy.style[name] = style[name];
    }

    Object.assign(copy.style, {
      overflowWrap: 'break-word',
      position: 'absolute',
      visibility: 'hidden',
      whiteSpace: 'pre-wrap',
      width: `${text.offsetWidth}px`,
    });
    copy.textContent = text.value.slice(0, position);
    mark.textContent = '.';
    copy.append(mark);
    document.body.append(copy);

    const box = text.getBoundingClientRect();
    const found = {
      left: box.left + mark.offsetLeft,
      top: box.top + mark.offsetTop - text.scrollTop,
      height: mark.offsetHeight,
    };

    copy.remove();

    return found;
  };

  // Shows suggestions for a field. `read` returns what's being typed as
  // `{ kind, words, start }`, or nothing. The kind can be in the address instead.
  const suggest = (field, address, read, choose) => {
    const list = document.createElement('ul');
    const loaded = {};
    let found = [];
    let chosen = 0;
    let timer;
    let turn = 0;

    list.className = 'suggest';
    list.id = `suggest-${++count}`;
    list.popover = 'manual';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Suggestions');
    field.after(list);
    field.setAttribute('aria-autocomplete', 'list');
    field.setAttribute('aria-controls', list.id);

    const isOpen = () => list.matches(':popover-open');

    const close = () => {
      turn++;
      clearTimeout(timer);

      if (isOpen()) {
        list.hidePopover();
      }

      field.removeAttribute('aria-activedescendant');
    };

    const mark = () => {
      [...list.children].forEach((row, index) => {
        row.setAttribute('aria-selected', String(index === chosen));
      });
      list.children[chosen].scrollIntoView({ block: 'nearest' });
      field.setAttribute('aria-activedescendant', list.children[chosen].id);
    };

    const pick = (index) => {
      const typed = read();

      if (typed) {
        choose(found[index], typed);
      }

      close();
    };

    const draw = (typed) => {
      list.replaceChildren(
        ...found.map((each, index) => {
          const row = document.createElement('li');
          const name = document.createElement('span');
          const title = document.createElement('span');

          row.id = `${list.id}-${index}`;
          row.setAttribute('role', 'option');

          if (each.picture) {
            row.innerHTML = each.picture;
          }

          name.className = 'name';
          name.textContent =
            field.localName === 'textarea'
              ? each.text
              : each.text.replace(/^@/, '');
          title.className = 'quiet small';
          title.textContent = each.title ?? '';
          row.append(name, title);

          // A click would move the focus out of the field first.
          row.addEventListener('mousedown', (event) => {
            event.preventDefault();
            pick(index);
          });

          return row;
        }),
      );

      if (!isOpen()) {
        list.showPopover();
      }

      const place =
        field.localName === 'textarea'
          ? placeIn(field, typed.start)
          : {
              left: field.getBoundingClientRect().left,
              top: field.getBoundingClientRect().top,
              height: field.offsetHeight,
            };
      const isBelow =
        place.top + place.height + list.offsetHeight + 8 < innerHeight;

      Object.assign(list.style, {
        inset: 'auto',
        left: `${Math.max(8, Math.min(place.left, innerWidth - list.offsetWidth - 8))}px`,
        position: 'fixed',
        top: `${isBelow ? place.top + place.height + 4 : place.top - list.offsetHeight - 4}px`,
      });
      chosen = 0;
      mark();
    };

    const load = async () => {
      const typed = read();

      if (!typed) {
        close();

        return;
      }

      const mine = ++turn;
      const key = `${typed.kind}:${typed.words}`;

      try {
        const url = new URL(address, location.href);

        if (typed.kind) {
          url.searchParams.set('kind', typed.kind);
        }

        url.searchParams.set('q', typed.words);
        loaded[key] ??= (await site.json(url)).found;
      } catch {
        return;
      }

      if (mine !== turn) {
        return;
      }

      found = loaded[key];

      if (found.length) {
        draw(typed);
      } else {
        close();
      }
    };

    field.addEventListener('input', () => {
      clearTimeout(timer);

      if (read()) {
        timer = setTimeout(load, 120);
      } else {
        close();
      }
    });
    field.addEventListener('blur', close);
    field.addEventListener('keydown', (event) => {
      if (!isOpen()) {
        return;
      }

      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

      if (step) {
        chosen = (chosen + step + found.length) % found.length;
        mark();
      } else if (event.key === 'Enter' || event.key === 'Tab') {
        pick(chosen);
      } else if (event.key === 'Escape') {
        close();
      } else {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
    });
  };

  // People and issues in a text.
  site.suggestWords = (text, address) => {
    const read = () => {
      if (text.selectionStart !== text.selectionEnd) {
        return null;
      }

      const before = text.value.slice(0, text.selectionStart);
      const found = before.match(/(?:^|[\s([])([@#])([\w./-]*)$/);

      return (
        found && {
          kind: found[1] === '@' ? 'people' : 'issues',
          words: found[2],
          start: before.length - found[2].length - 1,
        }
      );
    };

    suggest(text, address, read, (each, { start }) => {
      text.setSelectionRange(start, text.selectionStart);
      site.insert(text, `${each.text} `);
    });
  };

  // Fields for a user, a team or a repository. Rows of a list are added while
  // someone types, so a field is prepared when it's used first.
  const prepared = new WeakSet();

  document.addEventListener('focusin', ({ target: input }) => {
    if (!input.matches('[data-suggest]') || prepared.has(input)) {
      return;
    }

    prepared.add(input);

    // A copied row has the list of the original.
    if (input.nextElementSibling?.matches('.suggest')) {
      input.nextElementSibling.remove();
    }

    const start = () =>
      input.dataset.suggestMany === undefined
        ? 0
        : input.value.match(/[^\s,]*$/).index;

    suggest(
      input,
      input.dataset.suggest,
      () => {
        const words = input.value.slice(start()).trim().replace(/^@/, '');

        // Not for email addresses.
        return words.includes('@') ? null : { words, start: start() };
      },
      (each, typed) => {
        input.value =
          input.value.slice(0, typed.start) + each.text.replace(/^@/, '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      },
    );
  });

  // A field for one issue.
  for (const input of document.querySelectorAll('[data-suggest-issues]')) {
    suggest(
      input,
      input.dataset.suggestIssues,
      () => {
        const words = input.value.trim().replace(/^#/, '');

        return /[/:]/.test(words) ? null : { kind: 'issues', words, start: 0 };
      },
      (each) => {
        input.value = each.text;
      },
    );
  }
})();
