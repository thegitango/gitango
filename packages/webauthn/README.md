# webauthn

The server's half of passkeys. It makes the challenges and checks what
`navigator.credentials` sends back, following WebAuthn level 3.

```zuri
import webauthn

# When somebody adds a passkey.
var asked = webauthn.challenge()
var expected = {
  challenge: asked,
  origins: ['https://example.com'],
  site: 'example.com',
  verify_user: true,
}
var passkey = webauthn.register(request.json_body(), expected)

# When they sign in with it. `stored` is the passkey from before.
expected.extend(stored)

var seen = webauthn.authenticate(request.json_body(), expected)
```

In the page, pass `credential.toJSON()` on as it is, and ask for
`attestation: 'none'` and the kinds of key in `webauthn.ALGORITHMS`.

A challenge is good for one answer. Keep it on the server, such as in the
session, and throw it away as soon as anything comes back. After each sign
in, save the new `sign_count`.

Anything wrong raises `WebAuthnError`. Its `reason` is one word, such as
`challenge`, `origin` or `copied`, and its message is meant for a log.

## What it leaves out

- It doesn't check which company made an authenticator, so there's no way to
  allow only certain models.
- Keys are Ed25519, P-256 with SHA-256, or RSA of at least 2048 bits with
  SHA-256. That covers every current phone, computer and security key.
- Extensions are skipped over.
