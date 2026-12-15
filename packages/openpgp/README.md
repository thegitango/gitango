# openpgp

Reads OpenPGP public keys and checks signatures made with them, following
RFC 9580. It doesn't make keys, sign or decrypt.

```zuri
import openpgp

var key = openpgp.read_keys(armored_key)[0]

echo key.fingerprint
echo key.emails()

var signature = openpgp.read_signature(armored_signature)

# `nil` when it's good, or a word such as `bad`, `expired` or `revoked`.
echo signature.problem_with(key, document)
```

Only what a key vouches for counts. A name or subkey without a proper
signature from the main key is left out, and so is a signing subkey that
doesn't vouch for the key in return.

To find the key for a signature, look for `signature.fingerprint` or, when
that's `nil`, `signature.key_id` among the main key and its `subkeys`. Both
are only hints. `problem_with()` is what proves it.

## What it knows

- Keys: Ed25519, RSA from 2048 bits up, and ECDSA on P-256, P-384 and P-521,
  in versions 4 and 6 of the format
- Hashes: SHA-256, SHA-384, SHA-512 and SHA-3. A document signed with SHA-1
  is `weak`.
- ECDSA only with the hash that goes with its curve, which is what GnuPG
  picks by itself

DSA and Ed448 keys are refused with a message that says so.
