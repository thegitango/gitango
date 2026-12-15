// The light, dark and device switch at the bottom of every page. The
// choice is kept in a cookie so the server draws the next page right.
(() => {
  const root = document.documentElement;
  const control = document.querySelector('[data-theme-switch]');

  if (!control) {
    return;
  }

  const year = 60 * 60 * 24 * 365;

  for (const choice of control.querySelectorAll('input')) {
    choice.checked = choice.value === root.dataset.theme;

    choice.addEventListener('change', () => {
      const secure = location.protocol === 'https:' ? '; Secure' : '';

      root.dataset.theme = choice.value;
      document.cookie =
        `theme=${choice.value}; Path=/; Max-Age=${year}; SameSite=Lax${secure}`;
    });
  }

  control.hidden = false;
})();
