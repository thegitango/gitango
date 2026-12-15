// A slash puts the cursor in the search box, from anywhere but a field.
(() => {
  const box = document.querySelector('[data-jump]');

  if (!box) {
    return;
  }

  document.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.(
      'input, textarea, select, [contenteditable]',
    );

    if (
      event.key === '/' &&
      !typing &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      box.focus();
      box.select();
    }
  });
})();
