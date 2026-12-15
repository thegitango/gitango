// Copy buttons. They stay hidden if the clipboard isn't available, which
// requires HTTPS.
(() => {
  if (!navigator.clipboard) {
    return;
  }

  const textOf = (source) =>
    'value' in source
      ? source.value
      : [...source.children].map((each) => each.textContent.trim()).join('\n');

  for (const button of document.querySelectorAll('[data-copy]')) {
    const source = document.getElementById(button.dataset.copy);
    const label = button.lastChild;
    const before = label.textContent;
    let timer;

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(textOf(source));
        label.textContent = ' Copied';
      } catch {
        label.textContent = " Couldn't copy";
      }

      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = before;
      }, 2000);
    });

    button.hidden = false;
  }
})();
