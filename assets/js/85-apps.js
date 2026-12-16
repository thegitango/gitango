// Buttons that give an app access to the account don't work in the first second
// after the page gets the focus. A website could otherwise open the page under
// the pointer of the user, just before they click.
(() => {
  const buttons = document.querySelectorAll('[data-settle]');
  let timer;

  if (!buttons.length) {
    return;
  }

  const settle = () => {
    clearTimeout(timer);
    buttons.forEach((button) => { button.disabled = true; });
    timer = setTimeout(() => {
      buttons.forEach((button) => { button.disabled = false; });
    }, 1000);
  };

  settle();
  addEventListener('focus', settle);
  addEventListener('pageshow', settle);
})();
