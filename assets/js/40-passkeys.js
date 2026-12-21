// Adds passkeys and signs in with them. Everything related to passkeys stays
// hidden in browsers without support.
(() => {
  const credentials = window.PublicKeyCredential;

  if (!credentials?.parseCreationOptionsFromJSON) {
    return;
  }

  // Runs an action and shows errors below the button.
  const attempt = async (near, button, action) => {
    const problem = near.querySelector('[data-passkey-problem]');

    problem.hidden = true;
    button.disabled = true;

    try {
      await action();
    } catch (error) {
      // The user closed the browser's passkey dialog.
      const gaveUp = ['NotAllowedError', 'AbortError'].includes(error.name);

      problem.textContent = gaveUp
        ? 'Passkey request cancelled. Try again.'
        : error.name === 'InvalidStateError'
          ? 'This device already has a passkey for your account.'
          : error.message;
      problem.hidden = false;
      button.disabled = false;
    }
  };

  for (const button of document.querySelectorAll('[data-passkey]')) {
    button.addEventListener('click', () =>
      attempt(button.closest('form, .form'), button, async () => {
        const options = await site.send('/sign-in/passkey/ask', {
          purpose: button.dataset.passkey,
        });
        const passkey = await navigator.credentials.get({
          publicKey: credentials.parseRequestOptionsFromJSON(options),
        });
        const { go } = await site.send('/sign-in/passkey', {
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
        const options = await site.send('/settings/security/passkeys/ask', {});
        const passkey = await navigator.credentials.create({
          publicKey: credentials.parseCreationOptionsFromJSON(options),
        });
        const { go } = await site.send('/settings/security/passkeys', {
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
