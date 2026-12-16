# Secrets and variables

Workflows often need values that don't belong in the repository:

* **Secrets** are for passwords, tokens and keys. They're encrypted, and nobody can
  read them again after they're saved.
* **Variables** are for settings that everyone with access can see, such as the name
  of a server.

## Add a secret or a variable

| Place | Who can add them | Which jobs get them |
| --- | --- | --- |
| **Settings > Secrets and variables** of a repository | People with admin access | All jobs of the repository |
| **Settings > Environments**, on the page of an environment | People with admin access | Jobs with this [environment](deployments.md) |
| **Settings > Secrets and variables** of an organization | Owners | Jobs of all repositories, the private and internal ones, or the ones you select |

1. Select **New secret** or **New variable**.
2. Enter a name with letters, digits and `_`, such as `UPLOAD_KEY`. It can't start
   with a digit, `TANGO_` or `GITHUB_`.
3. Enter the value and save it.

If the same name exists in several places, the environment comes first, then the
repository, then the organization.

You can also use the [API](api.md).

## Use them in a workflow

```yaml
steps:
  - run: ./upload.sh
    env:
      UPLOAD_KEY: ${{ secrets.UPLOAD_KEY }}
      SERVER: ${{ vars.SERVER }}
```

A name that doesn't exist is an empty text. To skip a step without the secret, check
it in a variable, because `secrets` isn't available in `if`:

```yaml
jobs:
  upload:
    runs-on: ubuntu-latest
    env:
      UPLOAD_KEY: ${{ secrets.UPLOAD_KEY }}
    steps:
      - if: env.UPLOAD_KEY != ''
        run: ./upload.sh
```

## The token of a job

`secrets.TANGO_TOKEN` always exists. It's the token of the job for this server. See
[Permissions](actions.md#permissions) for what it can do.

## Keep secrets safe

* Gitango replaces secrets in logs with `***`. This doesn't work if a program changes
  them, for example by printing only a part. Hide such a value yourself with
  `::add-mask::`.
* Pull requests from forks don't get secrets.
* Everyone with write access can change a workflow and use the secrets of the
  repository. Put important ones in an environment that needs an approval.
* To sign in to a cloud provider, use
  [ID tokens](deployments.md#sign-in-without-stored-keys). Then there's no key to keep.
* If a secret may have leaked, replace it where it's used first, and then here.

## Limits

| | Secrets | Variables |
| --- | --- | --- |
| Organization | 1,000 | 1,000 |
| Repository | 100 | 500 |
| Environment | 100 | 100 |

A value can have up to 48 KB.
