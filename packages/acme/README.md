# acme

Certificates for serving HTTPS: self-signed ones, and ones from Let's
Encrypt or any other ACME server, proved over plain HTTP. Keys are on the
P-256 curve, and everything is signed with ECDSA and SHA-256.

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

Keep the account key passed to `AcmeClient`: the server knows the account by
it. `acme.LETS_ENCRYPT_STAGING` is Let's Encrypt's staging server, for trying
a setup out.

## What it has

- `self_signed(names, options)`: a certificate for serving TLS, valid from an
  hour back for `days` (365 when left out), with its new key.
- `AcmeClient`: registers the account, or finds it again by its key, places
  an order, answers each HTTP challenge through `answer`, sends a signing
  request and returns the chain and the new key. A nonce the server has
  stopped accepting is replaced, up to four times in a row. A refusal raises `AcmeError`, with
  the server's problem type, status and detail.
- `signing_request(names, key)`: a PKCS #10 request in DER, as ACME's
  finalize step takes it.
- `validity(pem)`: when the first certificate in `pem` starts and stops being
  valid, in seconds since the Unix epoch.
- `new_key()`, `blocks(pem)`, `to_pem(label, der)` and `spki(public_pem)`:
  keys and the PEM text they travel in.
- `acme.der`: the part of DER the rest uses, to write values and read them
  back.

## What it leaves out

- Only HTTP challenges, so no wildcard certificates from Let's Encrypt,
  which needs DNS challenges for those.
- Only P-256 keys, for the account and for certificates.
- No revoking, no account key rollover, and no ACME renewal information:
  renew when two thirds of a certificate's life has passed, as Let's Encrypt
  advises.
