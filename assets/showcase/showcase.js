// Starts the animation of a part of the page when it scrolls into view.
(() => {
  const parts = document.querySelectorAll('.play');

  if (!('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-seen');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.35 },
  );

  document.documentElement.classList.add('has-script');

  for (const part of parts) {
    observer.observe(part);
  }
})();

// Shows the features of one product at a time.
(() => {
  const list = document.querySelector('[data-products]');

  if (!list) {
    return;
  }

  const links = [...list.querySelectorAll('a')];
  const parts = links.map((link) => document.querySelector(link.hash));

  const show = (hash) => {
    const at = Math.max(
      links.findIndex((link) => link.hash === hash),
      0,
    );

    links.forEach((link, index) => {
      if (index === at) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }

      parts[index].hidden = index !== at;
    });
  };

  for (const link of links) {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      history.replaceState(null, '', link.hash);
      show(link.hash);
    });
  }

  addEventListener('hashchange', () => show(location.hash));
  show(location.hash);
})();
