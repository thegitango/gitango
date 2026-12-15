# webauthn

The server side of passkeys, following WebAuthn level 3. It creates
challenges and verifies the credentials from `navigator.credentials`.

```zuri
import webauthn

# Register a passkey.
var challenge = webauthn.challenge()
var expected = {
  challenge,
  origins: ['https://example.com'],
  site: 'example.com',
  verify_user: true,
}
var passkey = webauthn.register(request.json_body(), expected)

# Sign in. `stored` is the saved passkey.
expected.extend(stored)

var result = webauthn.authenticate(request.json_body(), expected)
```

In the browser, send `credential.toJSON()` without changes. Use
`attestation: 'none'` and the algorithms in `webauthn.ALGORITHMS`.

Store the challenge on the server, for example in the session. Accept it only
once, and delete it even if the verification fails. After each sign in, save
the new `sign_count`.

Invalid responses raise `WebAuthnError`. Its `reason` is a short code, such as
`challenge`, `origin` or `copied`. Its message is for the log.

## Limitations

- Attestation isn't checked, so you can't restrict which authenticator models
  are allowed.
- Supported keys are Ed25519, P-256 with SHA-256, and RSA with SHA-256 and at
  least 2048 bits. This covers all current phones, computers and security
  keys.
- Extensions are ignored.
