# openpgp

Parses OpenPGP public keys and verifies signatures, following RFC 9580. It
doesn't create keys, sign or decrypt.

```zuri
import openpgp

var key = openpgp.read_keys(armored_key)[0]

echo key.fingerprint
echo key.emails()

var signature = openpgp.read_signature(armored_signature)

# `nil` if the signature is valid, or a reason such as `bad` or `expired`.
echo signature.problem_with(key, document)
```

Only parts of a key with a valid signature are used. User ids and subkeys
that aren't signed by the primary key are left out, and so are signing
subkeys that don't sign the primary key.

To find the key for a signature, compare `signature.fingerprint` with the
fingerprints of your keys and their `subkeys`. If it's `nil`, use
`signature.key_id`. Both values can be forged, so always call
`problem_with()`.

## Supported algorithms

- Keys: Ed25519, RSA with at least 2048 bits, and ECDSA with P-256, P-384 and
  P-521. Key versions 4 and 6 are supported.
- Hashes: SHA-256, SHA-384, SHA-512 and SHA-3. Documents signed with SHA-1
  are reported as `weak`.
- ECDSA signatures must use the hash that matches the curve, which is the
  default in GnuPG.

DSA and Ed448 keys aren't supported.
