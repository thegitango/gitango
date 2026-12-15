// Making a passkey, and signing in with one. Everything about them stays
// hidden in browsers that can't.
(() => {
  const credentials = window.PublicKeyCredential;

  if (!credentials?.parseCreationOptionsFromJSON) {
    return;
  }

  const token = () => document.querySelector('[name="_csrf"]').value;

  const send = async (address, body) => {
    const answer = await fetch(address, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-Token': token(),
      },
      body: JSON.stringify(body),
    });

    // Somebody who took too long is sent off to show who they are again.
    if (answer.redirected) {
      location.assign(answer.url);

      return new Promise(() => {});
    }

    const said = await answer.json();

    if (!answer.ok) {
      throw new Error(said.message);
    }

    return said;
  };

  // Runs something, and says under the button why it didn't work.
  const attempt = async (near, button, action) => {
    const problem = near.querySelector('[data-passkey-problem]');

    problem.hidden = true;
    button.disabled = true;

    try {
      await action();
    } catch (error) {
      // The browser says this when somebody closes its window.
      const gaveUp = ['NotAllowedError', 'AbortError'].includes(error.name);

      problem.textContent = gaveUp
        ? 'Nothing came back from your passkey. Try again.'
        : error.name === 'InvalidStateError'
          ? 'This device has a passkey for your account already.'
          : error.message;
      problem.hidden = false;
      button.disabled = false;
    }
  };

  for (const button of document.querySelectorAll('[data-passkey]')) {
    button.addEventListener('click', () =>
      attempt(button.closest('form'), button, async () => {
        const options = await send('/sign-in/passkey/ask', {
          purpose: button.dataset.passkey,
        });
        const passkey = await navigator.credentials.get({
          publicKey: credentials.parseRequestOptionsFromJSON(options),
        });
        const { go } = await send('/sign-in/passkey', {
          passkey: passkey.toJSON(),
          next: button.dataset.next,
        });

        location.assign(go);
      }),
    );
    button.hidden = false;
  }

  for (const form of document.querySelectorAll('[data-new-passkey]')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      attempt(form, form.querySelector('[type="submit"]'), async () => {
        const options = await send('/settings/security/passkeys/ask', {});
        const passkey = await navigator.credentials.create({
          publicKey: credentials.parseCreationOptionsFromJSON(options),
        });
        const { go } = await send('/settings/security/passkeys', {
          name: form.elements.passkey_name.value,
          passkey: passkey.toJSON(),
        });

        location.assign(go);
      });
    });
  }

  for (const each of document.querySelectorAll('[data-with-passkeys]')) {
    each.hidden = false;
  }
})();
