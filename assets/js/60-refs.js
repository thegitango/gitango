// The menu for choosing a branch or tag, and suggestions in the compare form.
(() => {
  for (const menu of document.querySelectorAll('[data-refs]')) {
    const search = menu.querySelector('[data-ref-search]');
    const input = search.querySelector('input');
    const list = search.querySelector('[data-ref-list]');
    const kinds = [...search.querySelectorAll('[data-kind]')];
    const loaded = {};
    let kind = 'branches';
    let timer;
    let turn = 0;

    const fill = (names) => {
      list.replaceChildren(
        ...names.slice(0, 200).map((name) => {
          const row = document.createElement('li');
          const link = document.createElement('a');

          link.href = menu.dataset.address.replace('NAME', () =>
            site.encoded(name),
          );
          link.textContent = name;

          if (name === menu.dataset.chosen) {
            link.setAttribute('aria-current', 'true');
          }

          row.append(link);

          return row;
        }),
      );

      if (!names.length) {
        note(kind === 'tags' ? 'No tags found.' : 'No branches found.');
      }
    };

    const note = (text) => {
      const row = document.createElement('li');
      const line = document.createElement('p');

      line.textContent = text;
      row.append(line);
      list.replaceChildren(row);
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
          note(error.message);
        }
      }
    };

    for (const button of kinds) {
      button.addEventListener('click', () => {
        kind = button.dataset.kind;

        for (const each of kinds) {
          each.setAttribute('aria-pressed', String(each === button));
        }

        show();
      });
    }

    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(show, loaded[kind]?.is_cut ? 200 : 0);
    });

    menu.addEventListener('keydown', (event) => {
      const links = [...list.querySelectorAll('a')];
      const at = links.indexOf(document.activeElement);

      if (event.key === 'Enter' && document.activeElement === input) {
        event.preventDefault();
        links[0]?.click();
      } else if (event.key === 'ArrowDown' && links.length) {
        event.preventDefault();
        links[Math.min(at + 1, links.length - 1)].focus();
      } else if (event.key === 'ArrowUp' && at >= 0) {
        event.preventDefault();
        (links[at - 1] ?? input).focus();
      }
    });

    menu.addEventListener('toggle', (event) => {
      if (event.newState === 'open') {
        show();
      }
    });

    search.hidden = false;
  }

  for (const input of document.querySelectorAll('[data-names]')) {
    const list = input.list;
    const owner = input.form.elements[`${input.name}_owner`];
    let shown;

    const load = async () => {
      // The options show the full name of each repository.
      const home = owner
        ? `/${owner.selectedOptions[0].textContent.trim()}/names/`
        : input.dataset.names;

      if (home === shown) {
        return;
      }

      shown = home;

      try {
        const found = await Promise.all([
          site.json(`${home}branches`),
          site.json(`${home}tags`),
        ]);

        list.replaceChildren(
          ...found
            .flatMap((each) => each.names)
            .map((name) => Object.assign(document.createElement('option'), {
              value: name,
            })),
        );
      } catch {
        shown = undefined;
      }
    };

    input.addEventListener('focus', load);
    owner?.addEventListener('change', load);
  }
})();
