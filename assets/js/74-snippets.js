// The form of a snippet. "Add file" and "Remove" work without a script too, but
// then the form is sent and comes back.
(() => {
  const form = document.querySelector('[data-snippet-form]');

  if (!form) {
    return;
  }

  const list = form.querySelector('[data-snippet-files]');
  const template = form.querySelector('template[data-new-file]');
  const add = form.querySelector('[data-add-file]');
  const most = Number(list.dataset.most);

  const update = () => {
    const files = list.querySelectorAll('[data-snippet-file]');

    add.disabled = files.length >= most;

    for (const button of list.querySelectorAll('[data-remove-file]')) {
      button.hidden = files.length === 1;
    }
  };

  add.addEventListener('click', (event) => {
    event.preventDefault();

    const part = site.copyOf(template);
    const file = part.querySelector('[data-snippet-file]');

    list.append(part);
    site.prepareEditor(file.querySelector('[data-editor]'));
    update();
    file.querySelector('[data-editor-path]').focus();
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-file]');

    if (!button) {
      return;
    }

    event.preventDefault();

    const file = button.closest('[data-snippet-file]');
    const next =
      file.nextElementSibling ?? file.previousElementSibling ?? add;

    file.remove();
    update();
    (next.querySelector?.('[data-editor-path]') ?? next).focus();
  });

  update();
})();
