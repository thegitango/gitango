// The menu for choosing a branch, a tag or a commit. Each name is a link, or in a
// form the value of a field.
(() => {
  const titles = { branches: 'branch', tags: 'tag' };

  for (const menu of document.querySelectorAll('[data-refs]')) {
    const search = menu.querySelector('[data-ref-search]');
    const input = search.querySelector('input');
    const list = search.querySelector('[data-ref-list]');
    const tabs = search.querySelector('.tabs');
    const tick = search.querySelector('[data-ref-tick]');
    const button = document.getElementById(`${menu.id}-button`);
    const kinds = menu.dataset.kinds.split(' ');
    const field = document.getElementById(menu.dataset.field);
    const loaded = {};
    let kind = kinds[0];
    let timer;
    let turn = 0;

    const choose = (name) => {
      field.value = name;
      menu.dataset.chosen = name;
      button.querySelector('[data-ref-title]').textContent = name;
      button.setAttribute(
        'aria-label',
        `${menu.querySelector('.menu-title').textContent}: ${name}`,
      );
      button.removeAttribute('aria-invalid');
      menu.hidePopover();

      for (const type of ['input', 'change']) {
        field.dispatchEvent(new Event(type, { bubbles: true }));
      }
    };

    const part = (look, text) => {
      const made = document.createElement('span');

      made.className = look;
      made.textContent = text;

      return made;
    };

    const rowFor = (name, title = name) => {
      const row = document.createElement('li');
      const choice = document.createElement(field ? 'button' : 'a');

      if (field) {
        choice.type = 'button';
        choice.addEventListener('click', () => choose(name));
      } else {
        // Names can't have an asterisk, so this is the place for the name.
        choice.href = menu.dataset.address.replace(/\*|%2A/, () =>
          site.encoded(name),
        );
      }

      const mark = tick.cloneNode(name === menu.dataset.chosen);

      mark.hidden = false;
      choice.append(mark, part('pick-name', title));

      if (name === menu.dataset.chosen) {
        choice.setAttribute('aria-current', 'true');
      }

      if (kind === 'branches' && name === loaded[kind].default) {
        choice.append(part('label', 'Default'));
      }

      row.append(choice);

      return row;
    };

    const note = (text) => {
      const row = document.createElement('li');
      const line = document.createElement('p');

      line.textContent = text;
      row.append(line);

      return row;
    };

    const fill = (names) => {
      const typed = input.value.trim();
      const rows = names.slice(0, 200).map((name) => rowFor(name));

      if (menu.dataset.commits && /^[0-9a-f]{7,40}$/i.test(typed)) {
        rows.push(rowFor(typed.toLowerCase(), `Commit ${typed.toLowerCase()}`));
      }

      if (menu.dataset.new && typed && !names.includes(typed)) {
        rows.push(rowFor(typed, `Create new ${menu.dataset.new}: ${typed}`));
      }

      list.replaceChildren(
        ...(rows.length
          ? rows
          : [note(kind === 'tags' ? 'No tags found.' : 'No branches found.')]),
      );
    };

    const show = async () => {
      const words = input.value.trim().toLowerCase();
      const mine = ++turn;

      try {
        loaded[kind] ??= await site.json(`${menu.dataset.refs}/names/${kind}`);

        let { names, is_cut: isCut } = loaded[kind];

        // Only the first names are loaded, so the server has to search.
        if (isCut && words) {
          ({ names } = await site.json(
            `${menu.dataset.refs}/names/${kind}?q=${encodeURIComponent(words)}`,
          ));
        }

        if (mine === turn) {
          fill(names.filter((name) => name.toLowerCase().includes(words)));
        }
      } catch (error) {
        if (mine === turn) {
          list.replaceChildren(note(error.message));
        }
      }
    };

    for (const tab of tabs.children) {
      tab.addEventListener('click', () => {
        kind = tab.dataset.kind;

        for (const each of tabs.children) {
          each.setAttribute('aria-pressed', String(each === tab));
        }

        show();
      });
    }

    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(show, loaded[kind]?.is_cut ? 200 : 0);
    });

    menu.addEventListener('keydown', (event) => {
      const choices = [...list.querySelectorAll('a, button')];
      const at = choices.indexOf(document.activeElement);

      if (event.key === 'Enter' && document.activeElement === input) {
        event.preventDefault();

        if (input.value.trim()) {
          choices[0]?.click();
        }
      } else if (event.key === 'ArrowDown' && choices.length) {
        event.preventDefault();
        choices[Math.min(at + 1, choices.length - 1)].focus();
      } else if (event.key === 'ArrowUp' && at >= 0) {
        event.preventDefault();
        (choices[at - 1] ?? input).focus();
      }
    });

    menu.addEventListener('toggle', (event) => {
      if (event.newState === 'open') {
        show();
      }
    });

    const words = kinds.map((each) => titles[each]).join(' or ');

    input.placeholder = menu.dataset.new
      ? `Find or create a ${words}`
      : `Find a ${words}`;
    input.setAttribute('aria-label', input.placeholder);
    tabs.hidden = kinds.length < 2;
    search.hidden = false;

    // Without this script, the field is a text box.
    if (field) {
      field.labels[0].htmlFor = button.id;
      field.type = 'hidden';
      button.hidden = false;

      // Browsers don't check hidden fields.
      field.form.addEventListener(
        'submit',
        (event) => {
          if (field.required && !field.value) {
            event.preventDefault();
            event.stopImmediatePropagation();
            button.click();
          }
        },
        true,
      );
    }
  }
})();
