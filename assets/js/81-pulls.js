// Pull requests: conversations about lines, suggested changes, reviews, and the
// part about merging, which stays up to date.
(() => {
  // Shows how many comments of a review aren't submitted yet. Once there's one,
  // all new comments belong to that review.
  const showPending = (count) => {
    const badge = document.querySelector('[data-pending]');

    if (badge) {
      badge.textContent = count;
      badge.hidden = !count;
    }

    if (!count) {
      return;
    }

    const title = document.querySelector('[data-review-title]');

    if (title) {
      title.textContent = 'Finish your review';
    }

    const parts = [
      document,
      ...[...document.querySelectorAll('template')].map((each) => each.content),
    ];

    for (const part of parts) {
      for (const row of part.querySelectorAll('[data-comment-buttons]')) {
        let button = row.querySelector('[name="in_review"]');

        for (const each of row.querySelectorAll('[type="submit"]')) {
          if (button && each !== button) {
            each.remove();
          }

          button ??= each;
        }

        button.name = 'in_review';
        button.value = 'yes';
        button.className = 'button main';
        button.textContent = 'Add to review';
      }
    }
  };

  const showProblem = (form, text) => {
    let line = form.querySelector(':scope > .wrong');

    if (!line) {
      line = document.createElement('p');
      line.className = 'wrong';
      line.setAttribute('role', 'alert');
      form.append(line);
    }

    line.textContent = text;
  };

  // Puts a conversation from the server in the place of an element.
  const put = (element, html) => {
    const holder = document.createElement('template');

    holder.innerHTML = html;

    const thread = holder.content.firstElementChild;
    const row = element.closest('.notes');

    if (thread) {
      element.replaceWith(thread);
      site.prepare(thread);
    } else {
      element.remove();

      // A row is only there for its conversations and annotations.
      if (row && !row.querySelector('[data-thread], form, .line-note')) {
        row.remove();
      }
    }

    return thread;
  };

  // Conversations change on the page, so other comments that someone is writing
  // aren't lost. This runs before other listeners, which check if the browser is
  // going to send the form.
  document.addEventListener(
    'submit',
    async (event) => {
      const form = event.target;
      const thread = form.closest('[data-thread]');

      if (
        form.matches('[data-reactions]') ||
        (!thread && !form.matches('.thread-form'))
      ) {
        return;
      }

      event.preventDefault();

      const button = event.submitter;
      const isReply = form.matches('.thread-form');

      // A disabled button isn't part of the form, so its value is read first.
      const sent = site.submit(form, button);

      if (button) {
        button.disabled = true;
      }

      try {
        const { html, pending } = await sent;
        const added = put(thread ?? form, html);

        if (added && isReply) {
          added.open = true;
        }

        showPending(pending);
      } catch (error) {
        showProblem(form, error.message);
      }

      if (button) {
        button.disabled = false;
      }
    },
    true,
  );

  const replyForm = document.querySelector('[data-reply-form]');

  const reply = (button) => {
    const thread = button.closest('[data-thread]');
    const part = button.closest('.thread-end');
    const copy = site.copyOf(replyForm);
    const form = copy.querySelector('form');

    form.action = thread.dataset.thread;
    site.prepare(copy);
    part.before(copy);
    part.hidden = true;
    site.prepareWriting(form);
    form.querySelector('textarea').focus();
    form.querySelector('[data-cancel]').addEventListener('click', () => {
      form.remove();
      part.hidden = false;
      button.focus();
    });
  };

  // Suggested changes can be applied one by one or together.
  const dialog = document.getElementById('apply-suggestions');
  const fields = dialog?.querySelector('form').elements;
  const usualTitle = fields?.title.placeholder;

  site.prepareWith((part) => {
    if (replyForm) {
      for (const button of part.querySelectorAll('[data-reply-to]')) {
        button.hidden = false;
      }
    }

    if (dialog) {
      for (const button of part.querySelectorAll('[data-apply]')) {
        button.hidden = false;
      }
    }
  });

  dialog?.addEventListener('toggle', (event) => {
    if (event.newState === 'closed') {
      fields.only.value = '';
      fields.title.placeholder = usualTitle;
    }
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-reply-to], [data-apply]');

    if (!button) {
      return;
    }

    if (button.matches('[data-reply-to]')) {
      reply(button);

      return;
    }

    fields.only.value = button.dataset.apply;
    fields.title.placeholder = button.dataset.title;
    dialog.showPopover();
  });

  document.addEventListener('change', async (event) => {
    const box = event.target;

    if (box.matches('[name="suggestions"]')) {
      const count = document.querySelectorAll(
        '[name="suggestions"]:checked',
      ).length;

      document.querySelector('[data-suggestion-count]').textContent =
        count === 1 ? '1 suggestion selected' : `${count} suggestions selected`;

      return;
    }

    if (!box.matches('[data-viewed-file]')) {
      return;
    }

    const file = box.closest('[data-path]');
    const shown = document.querySelector('[data-viewed-count]');

    site.foldFile(file, !box.checked);

    try {
      await site.sendFields(box.dataset.viewedFile, {
        path: file.dataset.path,
        viewed: box.checked ? 'yes' : 'no',
      });

      if (shown) {
        shown.textContent = document.querySelectorAll(
          '[data-viewed-file]:checked',
        ).length;
      }
    } catch (error) {
      box.checked = !box.checked;
      site.say(error.message);
    }
  });

  for (const label of document.querySelectorAll('.viewed-box')) {
    label.hidden = false;
  }

  // The keys n and p go through the conversations, and v marks a file as viewed.
  if (document.querySelector('.viewed-box')) {
    site.shortcut('v', 'Mark the file as viewed', () => {
      site.fileHere()?.querySelector('[data-viewed-file]')?.click();
    });
  }

  const goToThread = (step) => {
    const threads = [...document.querySelectorAll('.thread')].filter((each) =>
      each.checkVisibility(),
    );
    const focused = document.activeElement.closest('.thread');
    const top = (each) => each.getBoundingClientRect().top;
    const next = focused
      ? threads[threads.indexOf(focused) + step]
      : step > 0
        ? threads.find((each) => top(each) > 0)
        : threads.findLast((each) => top(each) < 0);

    if (next) {
      next.querySelector('summary').focus({ preventScroll: true });
      next.scrollIntoView({ block: 'center' });
    }
  };

  if (document.querySelector('.thread')) {
    site.shortcut('n', 'Next conversation', () => goToThread(1));
    site.shortcut('p', 'Previous conversation', () => goToThread(-1));
  }

  // The part about merging. It doesn't change while someone uses it.
  const EVERY = 20000;
  let shownBox;
  const isFinal = (box) => ['merged', 'closed'].includes(box.dataset.state);

  // The form tokens are different each time.
  const textOf = (box) =>
    box.outerHTML.replace(/name="_csrf" value="[^"]*"/g, '');

  const refresh = async () => {
    const box = document.querySelector('[data-merge-box]');

    if (!box || isFinal(box)) {
      return;
    }

    setTimeout(refresh, EVERY);

    if (
      document.hidden ||
      box.contains(document.activeElement) ||
      box.querySelector(':popover-open')
    ) {
      return;
    }

    let text;

    try {
      ({ text } = await site.html(box.dataset.mergeBox));
    } catch {
      return;
    }

    const holder = document.createElement('template');

    holder.innerHTML = text;

    const next = holder.content.firstElementChild;

    if (!next || textOf(next) === shownBox) {
      return;
    }

    const draft = document.querySelector('#answer textarea');

    // The rest of the page also changes after a merge.
    if (isFinal(next) && !draft?.value.trim()) {
      location.reload();

      return;
    }

    shownBox = textOf(next);
    box.replaceWith(next);
    site.prepare(next);
  };

  const first = document.querySelector('[data-merge-box]');

  if (first && !isFinal(first)) {
    shownBox = textOf(first);
    setTimeout(refresh, EVERY);
  }
})();
