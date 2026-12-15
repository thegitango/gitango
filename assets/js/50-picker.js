// The filter above a list of checkboxes.
for (const picker of document.querySelectorAll('[data-picker]')) {
  const box = picker.querySelector('input[type="search"]');

  if (box) {
    const rows = [...picker.querySelectorAll('li')];

    box.hidden = false;
    box.addEventListener('input', () => {
      const words = box.value.trim().toLowerCase();

      for (const row of rows) {
        row.hidden = !row.textContent.toLowerCase().includes(words);
      }
    });

    // Enter would submit the form.
    box.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
      }
    });
  }
}
