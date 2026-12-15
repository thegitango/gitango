// Places menus below their button in browsers without anchor positioning.
if (!CSS.supports('position-area', 'bottom')) {
  for (const menu of document.querySelectorAll('.menu[popover]')) {
    const button = document.querySelector(`[popovertarget="${menu.id}"]`);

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
}
