# acme

Creates certificates for HTTPS: self-signed ones, and ones from Let's Encrypt
or any other ACME server with the HTTP challenge. Keys use the P-256 curve, and
signatures use ECDSA with SHA-256.

```zuri
import acme

# A self-signed certificate and its key, as PEM.
var made = acme.self_signed(['localhost', '*.localhost'], { days: 365 })

# One from Let's Encrypt. The server fetches
# http://<name>/.well-known/acme-challenge/<token> for each name, and
# `answer` is where the caller puts that file.
var client = acme.AcmeClient(acme.LETS_ENCRYPT, acme.new_key(), nil)
var issued = client.certificate(['example.com', 'www.example.com'], {
  email: 'admin@example.com',
  answer: @(token, content) => file('/srv/challenges/${token}', 'w').write(content),
  forget: @(token) => file('/srv/challenges/${token}').delete(),
})

echo acme.validity(issued.certificate).not_after
```

Store the account key passed to `AcmeClient`, because it identifies the account.
Use `acme.LETS_ENCRYPT_STAGING`, Let's Encrypt's staging server, to test your
setup.

## Features

- `self_signed(names, options)`: a certificate for serving TLS, valid from an
  hour back for `days` (365 when left out), with its new key.
- `AcmeClient`: registers the account or finds it by its key, places an order,
  responds to each HTTP challenge through `answer`, sends a signing request and
  returns the chain and the new key. Requests with an expired nonce are retried
  up to four times. Errors from the server raise `AcmeError` with the problem
  type, status and detail.
- `signing_request(names, key)`: a PKCS #10 request in DER, as ACME's
  finalize step takes it.
- `validity(pem)`: when the first certificate in `pem` starts and stops being
  valid, in seconds since the Unix epoch.
- `new_key()`, `blocks(pem)`, `to_pem(label, der)` and `spki(public_pem)`:
  create keys, and read and write PEM.
- `acme.der`: reads and writes the DER values that the package needs.

## Not supported

- Only HTTP challenges, so no wildcard certificates from Let's Encrypt,
  which needs DNS challenges for those.
- Only P-256 keys, for the account and for certificates.
- No revocation, account key rollover or ACME renewal information. Let's
  Encrypt recommends renewing a certificate after two thirds of its lifetime.
