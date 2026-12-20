// Loads how many results of each kind a search has.
(() => {
  const results = document.querySelector('[data-counts]');

  if (!results) {
    return;
  }

  site.json(results.dataset.counts).then(({ kinds }) => {
    for (const [kind, { total, is_partial: isPartial }] of Object.entries(kinds)) {
      for (const link of document.querySelectorAll(`[data-kind="${kind}"]`)) {
        link.querySelector('.count')?.remove();

        if (total) {
          const count = document.createElement('span');

          count.className = 'count';
          count.textContent = total.toLocaleString('en') + (isPartial ? '+' : '');
          link.append(count);
        }
      }
    }
  }, () => {
    // The search works without the numbers.
  });
})();
