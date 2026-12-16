// The search above a list of checkboxes or links.
(() => {
  for (const picker of document.querySelectorAll('[data-picker]')) {
    const box = picker.querySelector('input[type="search"]');

    if (!box) {
      continue;
    }

    const rows = [...picker.querySelectorAll('li')];

    box.hidden = false;
    box.addEventListener('input', () => {
      const words = box.value.trim().toLowerCase();

      for (const row of rows) {
        row.hidden = !row.textContent.toLowerCase().includes(words);
      }
    });

    // Enter opens the first link. Otherwise it would submit the form.
    box.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') {
        return;
      }

      const link = rows.find((row) => !row.hidden)?.querySelector('a');

      if (link && box.value.trim()) {
        event.preventDefault();
        link.click();
      } else if (!box.name) {
        event.preventDefault();
      }
    });
  }

  // The selected options of a menu in a form that's sent later.
  for (const part of document.querySelectorAll('[data-picks]')) {
    const shown = part.querySelector('[data-picked]');

    part.addEventListener('change', () => {
      const names = [...part.querySelectorAll(':checked')]
        .map((input) => input.parentElement.querySelector('[data-pick]'))
        .filter(Boolean)
        .map((each) => each.textContent);
      const other = part.querySelector('.pick-other input');

      if (other) {
        names.push(...other.value.split(/[\s,]+/).filter(Boolean));
      }

      shown.textContent = names.join(', ') || shown.dataset.picked;
    });
  }
})();
