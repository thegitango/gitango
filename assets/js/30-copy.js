// Buttons that copy a field or a list. They stay hidden where the browser
// doesn't let a page write to the clipboard, which takes HTTPS.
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
