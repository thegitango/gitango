// Functions that the other scripts use.
const site = (() => {
  const speaker = document.createElement('p');
  const shortcuts = [];

  speaker.className = 'unseen';
  speaker.setAttribute('role', 'status');
  document.body.append(speaker);

  // Reads the message of an error response.
  const problemOf = async (answer) => {
    try {
      return (await answer.json()).message;
    } catch {
      return `The server answered with status ${answer.status}.`;
    }
  };

  const check = async (answer) => {
    if (!answer.ok) {
      throw new Error(await problemOf(answer));
    }

    return answer;
  };

  const token = () => document.querySelector('[name="_csrf"]')?.value ?? '';

  document.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.(
      'input, textarea, select, [contenteditable]',
    );

    if (typing || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const found = shortcuts.find((each) => each.key === event.key);

    if (found) {
      event.preventDefault();
      found.run();
    }
  });

  return {
    token,
    shortcuts,

    // Runs a function when someone presses a key outside of a form field.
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

    async send(address, body) {
      const answer = await fetch(address, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-CSRF-Token': token(),
        },
        body: JSON.stringify(body),
      });

      // The server redirects if the user has to sign in or confirm their
      // identity again.
      if (answer.redirected) {
        location.assign(answer.url);

        return new Promise(() => {});
      }

      return (await check(answer)).json();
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
