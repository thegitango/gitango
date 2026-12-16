// Runs of workflows: parts that stay up to date, and the logs of jobs.
(() => {
  // Durations of things that are still running count on.
  const durationOf = (milliseconds) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days) {
      return `${days}d ${hours % 24}h`;
    }

    if (hours) {
      return `${hours}h ${minutes % 60}m`;
    }

    return minutes ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
  };

  const starts = new WeakMap();

  site.prepareWith((part) => {
    for (const element of part.querySelectorAll('[data-running]')) {
      starts.set(element, performance.now() - element.dataset.running);
    }
  });

  if (document.querySelector('[data-live], [data-job]')) {
    setInterval(() => {
      for (const element of document.querySelectorAll('[data-running]')) {
        element.textContent = durationOf(
          performance.now() - starts.get(element),
        );
      }
    }, 1000);
  }

  // What's different each time doesn't count as a change.
  const textOf = (element) =>
    element.outerHTML
      .replace(/name="_csrf" value="[^"]*"/g, '')
      .replace(/data-running="\d+">[^<]*/g, '');

  const pageAt = async (address) => {
    const { text } = await site.html(address);

    return new DOMParser().parseFromString(text, 'text/html');
  };

  // Replaces an element with a newer one, unless nothing has changed. Returns the one
  // that's on the page.
  const shown = new WeakMap();

  const replace = (element, next) => {
    const text = textOf(next);

    if ((shown.get(element) ?? textOf(element)) === text) {
      return element;
    }

    const places = [...element.querySelectorAll('[data-keep-scroll]')].map(
      (each) => each.scrollLeft,
    );

    shown.set(next, text);
    element.replaceWith(next);
    site.prepare(next);
    next.querySelectorAll('[data-keep-scroll]').forEach((each, i) => {
      each.scrollLeft = places[i] ?? 0;
    });

    return next;
  };

  const isUsed = (element) =>
    element.contains(document.activeElement) ||
    element.querySelector(':popover-open');

  // Parts with `data-live`, the number of seconds until they're loaded again. It's
  // missing when nothing changes any more.
  const keepLive = (element) => {
    const { id } = element;

    const refresh = async () => {
      const current = document.getElementById(id);

      if (!document.hidden && !isUsed(current)) {
        try {
          const next = (await pageAt(location.href)).getElementById(id);

          if (next && !isUsed(current)) {
            replace(current, document.adoptNode(next));
          }
        } catch {
          // The server may be restarting.
        }
      }

      const { live } = document.getElementById(id).dataset;

      if (live) {
        setTimeout(refresh, live * 1000);
      }
    };

    setTimeout(refresh, element.dataset.live * 1000);
  };

  document.querySelectorAll('[data-live]').forEach(keepLive);

  // The log of a job.
  const page = document.querySelector('[data-job]');

  if (!page) {
    return;
  }

  const MOST = 1000;
  const EVERY = 1500;
  const address = page.dataset.job;
  const list = document.getElementById('steps');
  const stepOf = (number) => list?.querySelector(`[data-step="${number}"]`);

  // Sets the colors that programs choose with codes such as `\x1b[31m`.
  const CODES = /\x1b\[([\d;]*)m|\x1b\[[\d;?]*[A-Za-z]|\x1b\][^\x07]*\x07/g;
  const LINKS = /https?:\/\/[^\s<>"'`\x1b]*[^\s<>"'`\x1b.,:;!?)\]}]/g;

  const colorOf = (number) => {
    if (number < 16) {
      return null;
    }

    if (number > 231) {
      const gray = 8 + (number - 232) * 10;

      return `rgb(${gray} ${gray} ${gray})`;
    }

    const part = (each) => (each ? 55 + each * 40 : 0);
    const rest = number - 16;

    return `rgb(${part(Math.floor(rest / 36))} ${part(
      Math.floor(rest / 6) % 6,
    )} ${part(rest % 6)})`;
  };

  const apply = (style, codes) => {
    for (let i = 0; i < codes.length; i += 1) {
      const code = codes[i];
      const side = code >= 40 && code < 50 ? 'back' : 'front';

      if (code === 0) {
        for (const key of Object.keys(style)) {
          delete style[key];
        }
      } else if (code === 1) {
        style.bold = true;
      } else if (code === 2) {
        style.faint = true;
      } else if (code === 3) {
        style.italic = true;
      } else if (code === 4) {
        style.line = true;
      } else if (code === 22) {
        delete style.bold;
        delete style.faint;
      } else if (code === 23) {
        delete style.italic;
      } else if (code === 24) {
        delete style.line;
      } else if (code === 39 || code === 49) {
        delete style[side];
      } else if (code === 38 || code === 48) {
        if (codes[i + 1] === 5) {
          const number = codes[i + 2] ?? 0;

          style[side] = colorOf(number) ?? number;
          i += 2;
        } else if (codes[i + 1] === 2) {
          style[side] = `rgb(${codes.slice(i + 2, i + 5).join(' ')})`;
          i += 4;
        }
      } else if (code >= 30 && code < 48) {
        style[side] = code % 10;
      } else if (code >= 90 && code < 98) {
        style.front = code - 82;
      } else if (code >= 100 && code < 108) {
        style.back = code - 92;
      }
    }
  };

  // Text with addresses as links.
  const addText = (target, text) => {
    let at = 0;

    for (const match of text.matchAll(LINKS)) {
      const link = document.createElement('a');

      link.href = match[0];
      link.rel = 'noreferrer nofollow';
      link.textContent = match[0];
      target.append(text.slice(at, match.index), link);
      at = match.index + match[0].length;
    }

    target.append(text.slice(at));
  };

  const addStyled = (target, text) => {
    const style = {};
    let at = 0;

    const add = (part) => {
      if (!part) {
        return;
      }

      if (!Object.keys(style).length) {
        addText(target, part);

        return;
      }

      const span = document.createElement('span');

      for (const name of ['bold', 'faint', 'italic', 'line']) {
        span.classList.toggle(`is-${name}`, Boolean(style[name]));
      }

      for (const [side, property] of [
        ['front', 'color'],
        ['back', 'backgroundColor'],
      ]) {
        if (typeof style[side] === 'number') {
          span.classList.add(`${side}-${style[side]}`);
        } else if (style[side]) {
          span.style[property] = style[side];
        }
      }

      addText(span, part);
      target.append(span);
    };

    for (const match of text.matchAll(CODES)) {
      add(text.slice(at, match.index));
      at = match.index + match[0].length;

      if (match[1] !== undefined) {
        apply(style, match[1].split(';').map(Number));
      }
    }

    add(text.slice(at));
  };

  const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' });

  const MARKS = {
    error: 'Error: ',
    warning: 'Warning: ',
    notice: 'Notice: ',
    debug: '',
    group: '',
  };

  // A line starts with its time. Returns the element and what the line marks.
  const lineOf = (step, number, text) => {
    const space = text.indexOf(' ');
    const time = text.slice(0, space);
    const rest = text.slice(space + 1);
    const mark = /^##\[(\w+)\]/.exec(rest);
    const kind = mark && (mark[1] in MARKS || mark[1] === 'endgroup') ? mark[1] : '';

    if (kind === 'endgroup') {
      return { kind };
    }

    const line = document.createElement(kind === 'group' ? 'summary' : 'div');
    const count = document.createElement('a');
    const moment = document.createElement('time');
    const content = document.createElement('span');

    line.className = `line${kind ? ` is-${kind}` : ''}`;
    line.id = `step:${step}:${number + 1}`;
    count.href = `#${line.id}`;
    count.textContent = number + 1;
    moment.textContent = clock.format(new Date(time));
    moment.dateTime = time;

    let shownText = kind ? MARKS[kind] + rest.slice(mark[0].length) : rest;

    if (shownText.startsWith('[command]')) {
      shownText = shownText.slice(9);
      line.classList.add('is-command');
    }

    addStyled(content, shownText);
    line.append(count, moment, content);

    return { kind, line };
  };

  // The lines of a step that are on the page: from `first` up to `end`. New lines
  // belong to the last group until it ends.
  const logs = new Map();

  const fill = (log, number, first, lines) => {
    const part = document.createDocumentFragment();

    lines.forEach((text, i) => {
      const { kind, line } = lineOf(number, first + i, text);

      if (kind === 'group' || kind === 'endgroup') {
        log.group = null;
      }

      if (!line) {
        return;
      }

      if (kind === 'group') {
        const group = document.createElement('details');

        group.className = 'group';
        group.append(line);
        part.append(group);
        log.group = group;
      } else {
        (log.group ?? part).append(line);
      }
    });

    return part;
  };

  const linesOf = async (number, query) =>
    site.json(`${address}/lines?step=${number}${query}`);

  const moreButton = (text, run) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'more-lines';
    button.textContent = text;
    button.hidden = true;
    button.addEventListener('click', async () => {
      button.disabled = true;

      try {
        await run();
      } catch (error) {
        site.say(error.message);
      }

      button.disabled = false;
    });

    return button;
  };

  const totalOf = (number) => Number(stepOf(number).dataset.lines);

  const showButtons = (number) => {
    const log = logs.get(number);

    log.before.hidden = log.first === 0;
    log.after.hidden =
      log.isFollowed || log.end >= totalOf(number) || !log.end;
  };

  // Adds lines below the ones that are there.
  const addMore = async (number) => {
    const log = logs.get(number);

    if (log.isBusy) {
      return;
    }

    log.isBusy = true;

    try {
      const { lines } = await linesOf(number, `&from=${log.end}`);

      log.body.append(fill(log, number, log.end, lines));
      log.end += lines.length;
    } finally {
      log.isBusy = false;
      showButtons(number);
    }
  };

  const addEarlier = async (number) => {
    const log = logs.get(number);
    const from = Math.max(0, log.first - MOST);
    const { lines } = await linesOf(
      number,
      `&from=${from}&most=${log.first - from}`,
    );
    const height = document.documentElement.scrollHeight;

    log.body.prepend(fill({}, number, from, lines));
    log.first = from;
    showButtons(number);
    window.scrollBy(0, document.documentElement.scrollHeight - height);
  };

  // Shows a part of the log of a step: around a line, or the end or the start.
  const load = async (number, around) => {
    const step = stepOf(number);
    const isFinal = step.querySelector('.look:not(.is-running)');
    const isEnd = !isFinal || step.dataset.tone === 'bad';
    let query = '&from=0';

    if (around) {
      query = `&from=${Math.max(0, around - MOST / 2)}`;
    } else if (isEnd) {
      query = '';
    }

    const { first, lines } = await linesOf(number, query);
    const body = document.createElement('div');
    const holder = document.createElement('div');
    const log = {
      first,
      end: first + lines.length,
      body,
      group: null,
      isFollowed: !isFinal,
      before: moreButton('Show earlier lines', () => addEarlier(number)),
      after: moreButton('Show more lines', () => addMore(number)),
    };

    logs.set(number, log);
    body.append(fill(log, number, first, lines));
    holder.className = 'lines';
    holder.append(log.before, body, log.after);
    step.querySelector('.lines')?.remove();
    step.append(holder);
    showButtons(number);

    if (!lines.length) {
      holder.classList.add('is-empty');
    }
  };

  const open = async (number, around) => {
    const step = stepOf(number);
    const log = logs.get(number);

    if (
      !log ||
      (around && (around <= log.first || around > log.end))
    ) {
      await load(number, around);
    }

    step.open = true;
  };

  // Steps that the script opens are closed again when they succeed.
  let isOurs = false;
  const opened = new Set();

  const openOurs = async (number, around) => {
    isOurs = true;
    opened.add(number);
    await open(number, around).catch((error) => site.say(error.message));
    setTimeout(() => {
      isOurs = false;
    });
  };

  // The `toggle` event doesn't bubble.
  list?.addEventListener(
    'toggle',
    (event) => {
      const step = event.target;

      if (!step.matches('.step') || isOurs) {
        return;
      }

      const number = Number(step.dataset.step);

      opened.delete(number);

      if (step.open && !logs.has(number)) {
        load(number).catch((error) => site.say(error.message));
      }
    },
    true,
  );

  // Lines have addresses such as `#step:3:12`.
  const showLine = async (number, line, isFound) => {
    await openOurs(number, line);
    opened.delete(number);

    const element = document.getElementById(`step:${number}:${line}`);

    if (!element) {
      return;
    }

    const group = element.closest('.group');

    if (group) {
      group.open = true;
    }

    for (const each of list.querySelectorAll('.is-here')) {
      each.classList.remove('is-here');
    }

    element.classList.add('is-here');
    element.scrollIntoView({ block: 'center' });

    if (!isFound) {
      element.querySelector('a').focus({ preventScroll: true });
    }
  };

  const showAddress = () => {
    const found = /^#step:(\d+):(\d+)$/.exec(location.hash);

    if (!found || !stepOf(found[1])) {
      return false;
    }

    showLine(Number(found[1]), Number(found[2]));

    return true;
  };

  addEventListener('hashchange', showAddress);

  // The number of a line in a group would open or close the group.
  list?.addEventListener('click', (event) => {
    const link = event.target.closest('summary.line > a');

    if (link) {
      event.preventDefault();
      location.hash = link.hash;
    }
  });

  // Searching.
  const find = page.querySelector('[data-find]');

  if (find) {
    const field = find.querySelector('input');
    const status = find.querySelector('[data-matches]');
    const arrows = find.querySelectorAll('[data-step-to]');
    let matches = [];
    let at = -1;
    let asked = '';
    let pause;

    const go = (by) => {
      if (!matches.length) {
        return;
      }

      at = (at + by + matches.length) % matches.length;
      status.textContent = `${at + 1} of ${matches.length}`;
      showLine(matches[at].step, matches[at].line + 1, true);
    };

    const search = async () => {
      const text = field.value.trim();

      if (text === asked) {
        go(1);

        return;
      }

      asked = text;
      at = -1;
      matches = [];

      if (text) {
        const found = await site.json(
          `${address}/search?q=${encodeURIComponent(text)}`,
        );

        if (asked !== text) {
          return;
        }

        matches = found.matches;
      }

      status.textContent = text && !matches.length ? 'No matches' : '';

      for (const arrow of arrows) {
        arrow.hidden = !matches.length;
      }

      go(1);
    };

    const start = () => {
      clearTimeout(pause);
      search().catch((error) => {
        status.textContent = error.message;
      });
    };

    // It also searches when someone stops typing.
    field.addEventListener('input', () => {
      clearTimeout(pause);
      pause = setTimeout(() => {
        if (field.value.trim() !== asked) {
          start();
        }
      }, 300);
    });
    field.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') {
        return;
      }

      event.preventDefault();

      if (event.shiftKey && field.value.trim() === asked) {
        go(-1);
      } else {
        start();
      }
    });

    for (const arrow of arrows) {
      arrow.addEventListener('click', () => go(Number(arrow.dataset.stepTo)));
    }

    find.hidden = false;
  }

  // The times of the lines. The choice stays for the next log.
  const times = page.querySelector('[data-times]');

  if (times) {
    const set = (isOn) => {
      list.classList.toggle('has-times', isOn);
      times.setAttribute('aria-pressed', isOn);
    };

    set(localStorage.getItem('log-times') === 'yes');
    times.hidden = false;
    times.addEventListener('click', () => {
      const isOn = times.getAttribute('aria-pressed') !== 'true';

      localStorage.setItem('log-times', isOn ? 'yes' : 'no');
      set(isOn);
    });
  }

  // While the job is running: the steps, and the lines of the open ones.
  const isDone = () =>
    document.getElementById('job-top').dataset.done === 'yes';

  const isAtEnd = () =>
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 80;

  const update = async () => {
    const next = await pageAt(address);
    const top = document.getElementById('job-top');
    const follows = isAtEnd();

    for (const step of next.querySelectorAll('.step')) {
      const number = Number(step.dataset.step);
      const current = stepOf(number);

      if (!current) {
        list.querySelector('.console-empty')?.remove();
        list.append(document.adoptNode(step));
        site.prepare(step);
      } else {
        const summary = current.querySelector('summary');

        Object.assign(current.dataset, { ...step.dataset });
        replace(summary, document.adoptNode(step.querySelector('summary')));
      }
    }

    page
      .querySelector('[data-raw]')
      ?.toggleAttribute('hidden', !list.querySelector('.step'));

    for (const step of list.querySelectorAll('.step')) {
      const number = Number(step.dataset.step);
      const isRunning = step.dataset.tone === 'running';
      const log = logs.get(number);

      if (isRunning && !log && (follows || !opened.size)) {
        await openOurs(number);
      } else if (step.open && log?.isFollowed) {
        await addMore(number);

        while (!isRunning && log.end < totalOf(number)) {
          await addMore(number);
        }
      }

      if (log && !isRunning) {
        log.isFollowed = false;
        showButtons(number);

        if (step.dataset.tone === 'good' && opened.has(number)) {
          opened.delete(number);
          isOurs = true;
          step.open = false;
          setTimeout(() => {
            isOurs = false;
          });
        }
      }
    }

    if (follows) {
      window.scrollTo(0, document.documentElement.scrollHeight);
    }

    if (!isUsed(top)) {
      replace(top, document.adoptNode(next.getElementById('job-top')));
    }
  };

  const follow = async () => {
    if (!document.hidden) {
      try {
        await update();
      } catch {
        // The server may be restarting.
      }
    }

    if (!isDone()) {
      setTimeout(follow, EVERY);
    }
  };

  if (!isDone()) {
    setTimeout(follow, EVERY);
  }

  if (!showAddress()) {
    const first =
      list?.querySelector('.step[data-tone="running"]') ??
      list?.querySelector('.step[data-tone="bad"]');

    if (first) {
      openOurs(Number(first.dataset.step));
    }
  }
})();
