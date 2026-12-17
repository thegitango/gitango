// The list of issues, and the parts of the page of an issue that change without
// loading it again.
(() => {
  // Selecting all rows of a list, and how many are selected.
  const all = document.querySelector('[data-select-all]');

  if (all) {
    const boxes = [
      ...document.querySelectorAll(`.item > [name="${all.dataset.selectAll}"]`),
    ];
    const title = document.querySelector('[data-selected]');
    const usual = title.textContent;

    const show = () => {
      const count = boxes.filter((box) => box.checked).length;

      all.checked = count === boxes.length;
      all.indeterminate = count > 0 && count < boxes.length;
      title.textContent = count ? `${count} selected` : usual;
    };

    all.addEventListener('change', () => {
      for (const box of boxes) {
        box.checked = all.checked;
      }

      show();
    });

    for (const box of boxes) {
      box.addEventListener('change', show);
    }

    all.closest('[hidden]').hidden = false;
    show();
  }

  // Links to a comment open the parts around it, such as a resolved
  // conversation. The middle of a long timeline is only loaded for them.
  const follow = () => {
    const found = location.hash.match(
      /^#(comment|review|review-comment)-(\d+)$/,
    );

    if (!found) {
      return;
    }

    const target = document.getElementById(location.hash.slice(1));

    if (target) {
      let part = target.closest('details:not([open])');

      while (part) {
        part.open = true;
        part = part.parentElement.closest('details:not([open])');
      }

      target.scrollIntoView();
    } else if (
      document.querySelector('.timeline-gap, .replies-gap') &&
      !new URLSearchParams(location.search).has(found[1])
    ) {
      location.replace(`?${found[1]}=${found[2]}${location.hash}`);
    }
  };

  addEventListener('hashchange', follow);
  follow();

  const answer = document.getElementById('answer');
  const text = answer?.querySelector('textarea');

  // The buttons say when they also send the comment.
  if (text) {
    const buttons = [...answer.querySelectorAll('[data-with-comment]')].map(
      (button) => ({
        label: button.querySelector('span'),
        usual: button.querySelector('span').textContent,
        other: button.dataset.withComment,
      }),
    );
    const show = () => {
      for (const { label, usual, other } of buttons) {
        label.textContent = text.value.trim() ? other : usual;
      }
    };

    text.addEventListener('input', show);
    show();
  }

  const closeMenu = (element) => element.closest('[popover]')?.hidePopover();

  // Shows the form of the page behind a link in the place of some elements.
  const openForm = async (link, selector, shown) => {
    let form;

    try {
      const { text: page } = await site.html(link.href);

      form = new DOMParser()
        .parseFromString(page, 'text/html')
        .querySelector(selector);
    } catch {}

    // The page with the form can say what's wrong.
    if (!form) {
      location.assign(link.href);

      return;
    }

    form = document.adoptNode(form);

    for (const each of shown) {
      each.hidden = true;
    }

    shown[0].after(form);
    site.prepareWriting(form);
    form.querySelector('textarea').focus();
    form.querySelector('[data-cancel]').addEventListener('click', (event) => {
      event.preventDefault();
      form.remove();

      for (const each of shown) {
        each.hidden = false;
      }
    });
  };

  // Shows the form to edit a text in its place.
  const edit = async (link) => {
    const comment = link.closest('[data-comment]');

    closeMenu(link);

    if (!comment.querySelector('[data-edit-form]')) {
      await openForm(
        link,
        '[data-edit-form]',
        [
          comment.querySelector('[data-text]'),
          comment.querySelector('.comment-end') ??
            comment.querySelector('[data-reactions]'),
        ].filter(Boolean),
      );
    }
  };

  // Adds a quote to the new comment: the selected text, or all of it.
  const quote = async (button) => {
    const comment = button.closest('[data-comment]');
    const selection = getSelection();
    const part = comment.querySelector('[data-text]');
    const selected =
      part.contains(selection.anchorNode) && part.contains(selection.focusNode)
        ? selection.toString().trim()
        : '';

    closeMenu(button);

    const words =
      selected ||
      (await site.html(`${comment.dataset.address}/source`)).text.trim();

    text.setSelectionRange(text.value.length, text.value.length);
    site.insert(
      text,
      (text.value && !text.value.endsWith('\n\n') ? '\n\n' : '') +
        words.replace(/^/gm, '> ').replace(/^> $/gm, '>') +
        '\n\n',
    );
    text.scrollIntoView({ block: 'center' });
  };

  for (const button of document.querySelectorAll('[data-quote]')) {
    button.hidden = !text;
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-edit], [data-reply-here]');
    const button = event.target.closest('[data-quote]');

    if (link && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();

      if (link.matches('[data-edit]')) {
        edit(link);
      } else {
        openForm(link, '[data-reply-form]', [link]);
      }
    } else if (button) {
      quote(button).catch((error) => site.say(error.message));
    }
  });

  // Reactions and votes are sent without loading the page again.
  document.addEventListener('submit', async (event) => {
    const form = event.target;

    if (!form.matches('[data-reactions], [data-vote]') || !event.submitter) {
      return;
    }

    event.preventDefault();

    try {
      const { html } = await site.send(form.action, {
        [event.submitter.name]: event.submitter.value,
      });
      const holder = document.createElement('template');

      holder.innerHTML = html;
      form.replaceWith(holder.content);
    } catch (error) {
      site.say(error.message);
    }
  });

  // Tasks in a text can be checked on the page.
  document.addEventListener('change', async (event) => {
    const box = event.target;
    const comment = box.closest('[data-comment]');

    if (!box.matches('[data-task]') || !comment) {
      return;
    }

    try {
      await site.send(`${comment.dataset.address}/tasks`, {
        position: Number(box.dataset.task),
        is_done: box.checked,
      });
    } catch (error) {
      box.checked = !box.checked;
      site.say(error.message);
    }
  });
})();
