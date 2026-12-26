// Functions that the other scripts use.
const site = (() => {
  const speaker = document.createElement('p');
  const shortcuts = [];
  const preparers = [];
  let copies = 0;

  // The first key of a shortcut such as `g i`.
  let pressed = '';
  let forget;

  speaker.className = 'unseen';
  speaker.setAttribute('role', 'status');
  document.body.append(speaker);

  // Reads the message of an error response.
  const problemOf = async (answer) => {
    try {
      return (await answer.json()).message;
    } catch {
      return `The server responded with status ${answer.status}.`;
    }
  };

  const check = async (answer) => {
    if (!answer.ok) {
      throw new Error(await problemOf(answer));
    }

    return answer;
  };

  const token = () => document.querySelector('[name="_csrf"]')?.value ?? '';

  const post = async (address, type, body) => {
    const answer = await fetch(address, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': type,
        'X-CSRF-Token': token(),
      },
      body,
    });

    // The server redirects if the user has to sign in or confirm their
    // identity again.
    if (answer.redirected) {
      location.assign(answer.url);

      return new Promise(() => {});
    }

    return (await check(answer)).json();
  };

  document.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.(
      'input, textarea, select, [contenteditable]',
    );

    if (
      typing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.key.length > 1 ||
      !site.usesKeys()
    ) {
      return;
    }

    const keys = pressed ? `${pressed} ${event.key}` : event.key;
    const found = shortcuts.find((each) => each.key === keys);

    clearTimeout(forget);
    pressed = '';

    if (found) {
      event.preventDefault();
      found.run();
    } else if (shortcuts.some((each) => each.key.startsWith(`${keys} `))) {
      pressed = keys;
      forget = setTimeout(() => {
        pressed = '';
      }, 1500);
    }
  });

  return {
    token,
    shortcuts,

    // Whether shortcuts with a single key are on. People who use speech input turn
    // them off, since words would press them.
    usesKeys() {
      try {
        return localStorage.getItem('shortcuts') !== 'off';
      } catch {
        return true;
      }
    },

    // Runs a function when someone presses a key outside of a form field. The key can
    // also be two keys after each other, such as `g i`.
    shortcut(key, title, run) {
      shortcuts.push({ key, title, run });
    },

    // Reads a message to people who use a screen reader.
    say(text) {
      speaker.textContent = text;
    },

    async json(address) {
      const answer = await fetch(address, {
        headers: { Accept: 'application/json' },
      });

      return (await check(answer)).json();
    },

    async html(address) {
      const answer = await check(await fetch(address));

      return { text: await answer.text(), headers: answer.headers };
    },

    send: (address, body) =>
      post(address, 'application/json', JSON.stringify(body)),

    // Sends a form like the browser does, but without leaving the page.
    submit: (form, button) =>
      post(
        button?.hasAttribute('formaction') ? button.formAction : form.action,
        'application/x-www-form-urlencoded',
        new URLSearchParams(new FormData(form, button)).toString(),
      ),

    sendFields: (address, fields) =>
      post(
        address,
        'application/x-www-form-urlencoded',
        new URLSearchParams(fields).toString(),
      ),

    // Runs a function for the page, and again for parts that are added later.
    prepareWith(run) {
      preparers.push(run);
      run(document);
    },

    prepare(part) {
      for (const run of preparers) {
        run(part);
      }
    },

    // Copies a template. Its IDs get a number, so it can be used several times.
    copyOf(template) {
      const part = template.content.cloneNode(true);
      const number = ++copies;

      for (const element of part.querySelectorAll('[id]')) {
        element.id += `-${number}`;
      }

      for (const name of ['for', 'popovertarget']) {
        for (const element of part.querySelectorAll(`[${name}]`)) {
          element.setAttribute(
            name,
            `${element.getAttribute(name)}-${number}`,
          );
        }
      }

      return part;
    },

    // A path for use in an address. The slashes stay.
    encoded: (path) => path.split('/').map(encodeURIComponent).join('/'),

    escaped: (text) =>
      text.replace(/[&<>"]/g, (each) => `&#${each.charCodeAt(0)};`),

    sizeOf(bytes) {
      const units = ['bytes', 'KB', 'MB', 'GB', 'TB'];
      let unit = 0;

      while (bytes >= 1024 && unit < units.length - 1) {
        bytes /= 1024;
        unit++;
      }

      return `${unit && bytes < 10 ? bytes.toFixed(1) : Math.round(bytes)} ${units[unit]}`;
    },
  };
})();
