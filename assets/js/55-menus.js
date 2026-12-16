// Places menus below their button in browsers without anchor positioning.
if (!CSS.supports('position-area', 'bottom')) {
  site.prepareWith((part) => {
    for (const menu of part.querySelectorAll('.menu[popover]')) {
      const button = part.querySelector(`[popovertarget="${menu.id}"]`);

      if (!button || menu.closest('.bar')) {
        continue;
      }

      const place = () => {
        const near = button.getBoundingClientRect();
        const edge = innerWidth - menu.offsetWidth - 8;
        const start = menu.closest('.push')
          ? near.right - menu.offsetWidth
          : near.left;

        menu.style.left = `${Math.max(8, Math.min(start, edge))}px`;
        menu.style.top = `${near.bottom}px`;
      };

      menu.addEventListener('toggle', (event) => {
        if (event.newState === 'open') {
          place();
          addEventListener('scroll', place, { passive: true });
          addEventListener('resize', place);
        } else {
          removeEventListener('scroll', place);
          removeEventListener('resize', place);
        }
      });
    }
  });
}

// The arrow keys move through the options of a menu.
document.addEventListener('keydown', (event) => {
  const menu = event.target.closest?.('.menu[popover]');

  if (
    !menu ||
    !['ArrowDown', 'ArrowUp'].includes(event.key) ||
    event.defaultPrevented ||
    event.target.matches('select, textarea, [type="date"], [type="radio"]')
  ) {
    return;
  }

  const options = [
    ...menu.querySelectorAll('a, button, summary, input:not([type="hidden"])'),
  ].filter((each) => each.checkVisibility() && !each.disabled);
  const at = options.indexOf(event.target);
  const next = options[at + (event.key === 'ArrowDown' ? 1 : -1)];

  event.preventDefault();
  next?.focus();
});
