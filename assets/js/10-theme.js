// The light, dark and system switch, in somebody's menu and at the foot of
// pages for strangers. The choice is kept in a cookie so the server draws
// the next page right.
(() => {
  const root = document.documentElement;
  const choices = [...document.querySelectorAll('[data-theme-switch] input')];
  const year = 60 * 60 * 24 * 365;

  const show = () => {
    for (const choice of choices) {
      choice.checked = choice.value === root.dataset.theme;
    }
  };

  for (const choice of choices) {
    choice.addEventListener('change', () => {
      const secure = location.protocol === 'https:' ? '; Secure' : '';

      root.dataset.theme = choice.value;
      document.cookie =
        `theme=${choice.value}; Path=/; Max-Age=${year}; SameSite=Lax${secure}`;
      show();
    });
  }

  show();

  for (const control of document.querySelectorAll('[data-theme-switch]')) {
    control.hidden = false;
  }
})();
