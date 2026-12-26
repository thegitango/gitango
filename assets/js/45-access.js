// What assistive technology needs to know about forms and wide parts of a page.
(() => {
  let count = 0;

  // The element that a hint or an error is about.
  const subjectOf = (text) => {
    const holder = text.closest('.choice, .field, fieldset');

    if (!holder || text.closest('.menu')?.closest('.field') === holder) {
      return null;
    }

    return holder.matches('fieldset')
      ? holder
      : holder.querySelector(
          'input:not([type="hidden"]), select, textarea, .ref-button',
        );
  };

  // Screen readers read the hint and the error of a field together with its label.
  site.prepareWith((part) => {
    for (const text of part.querySelectorAll('.hint, .wrong')) {
      const subject = subjectOf(text);

      if (!subject) {
        continue;
      }

      text.id ||= `about-${++count}`;

      const known = (subject.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter(Boolean);

      if (!known.includes(text.id)) {
        subject.setAttribute('aria-describedby', [...known, text.id].join(' '));
      }
    }
  });

  // A form that comes back with errors starts at the first one.
  document.querySelector('main [aria-invalid="true"]')?.focus();

  // Parts that scroll sideways can be scrolled with the keyboard. Not every browser
  // does this by itself.
  const watcher = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const isWide =
        target.scrollWidth > target.clientWidth + 1 ||
        target.scrollHeight > target.clientHeight + 1;

      if (isWide && !target.querySelector('a[href], button, input, [tabindex]')) {
        target.tabIndex = 0;
      } else if (target.dataset.scrolls !== undefined) {
        target.removeAttribute('tabindex');
      } else {
        continue;
      }

      target.dataset.scrolls = '';
    }
  });

  site.prepareWith((part) => {
    for (const each of part.querySelectorAll(
      'pre:not([tabindex]), .chart-rows, .code-scroll, .markdown table',
    )) {
      watcher.observe(each);
    }
  });
})();
