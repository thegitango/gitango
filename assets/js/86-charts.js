// Shows the value below the pointer in charts. With a keyboard, the arrow keys move
// through the columns.
(() => {
  const charts = document.querySelectorAll('[data-chart]');

  if (!charts.length) {
    return;
  }

  const tip = document.createElement('div');
  const title = document.createElement('span');
  const text = document.createElement('strong');

  tip.className = 'chart-tip';
  tip.hidden = true;
  tip.append(text, title);
  document.body.append(tip);

  const show = (mark) => {
    text.textContent = mark.dataset.text ?? '';
    text.hidden = !mark.dataset.text;
    title.textContent = mark.dataset.title;
    tip.hidden = false;

    const at = mark.getBoundingClientRect();
    const size = tip.getBoundingClientRect();
    const left = at.left + at.width / 2 - size.width / 2;
    const above = at.top - size.height - 6;

    tip.style.left = `${Math.max(8, Math.min(left, innerWidth - size.width - 8))}px`;
    tip.style.top = `${above < 8 ? at.top + 8 : above}px`;
  };

  const hide = () => {
    tip.hidden = true;
  };

  for (const chart of charts) {
    const plot = chart.querySelector('.chart-plot');

    chart.addEventListener('pointermove', (event) => {
      const mark = event.target.closest('[data-title]');

      if (mark) {
        show(mark);
      } else {
        hide();
      }
    });
    chart.addEventListener('pointerleave', hide);

    if (!plot) {
      continue;
    }

    const columns = [...plot.querySelectorAll('.chart-column')];

    // In a year of days, each column is a week.
    const rows = Number(plot.dataset.rows ?? 1);
    let here = -1;

    const read = (position) => {
      columns[here]?.classList.remove('is-read');
      here = Math.max(0, Math.min(columns.length - 1, position));
      columns[here].classList.add('is-read');
      show(columns[here]);
      site.say(`${columns[here].dataset.title}: ${columns[here].dataset.text}`);
    };

    plot.addEventListener('keydown', (event) => {
      const moves = {
        ArrowLeft: here < 0 ? columns.length - 1 : here - rows,
        ArrowRight: here + rows,
        Home: 0,
        End: columns.length - 1,
      };

      if (rows > 1) {
        moves.ArrowUp = here < 0 ? columns.length - 1 : here - 1;
        moves.ArrowDown = here + 1;
      }

      if (event.key in moves) {
        event.preventDefault();
        read(moves[event.key]);
      } else if (event.key === 'Enter' && columns[here]?.href) {
        location.assign(columns[here].href);
      } else if (event.key === 'Escape') {
        hide();
      }
    });
    plot.addEventListener('blur', () => {
      columns[here]?.classList.remove('is-read');
      here = -1;
      hide();
    });
  }

  addEventListener('scroll', hide, { passive: true });
})();
