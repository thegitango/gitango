// Scrolls a long sidebar to the link for the current page.
(() => {
  const rail = document.getElementById('rail');
  const here = rail?.querySelector('[aria-current]');

  if (here && here.offsetTop + here.offsetHeight > rail.clientHeight) {
    rail.scrollTop = here.offsetTop - rail.clientHeight / 2;
  }
})();
