# Secrets in repositories

Passwords, tokens and keys end up in commits easily, and everyone who can read the
repository can use them. Gitango looks for them in commits, the wiki, issues, pull requests,
discussions and comments. It knows the tokens of more than 100 services, and you can add
[your own formats](#add-your-own-formats).

This is on for all repositories until you [turn it off](#settings).

Passwords and tokens that your workflows need belong in
[secrets and variables](actions-secrets.md).

## When a push is stopped

If a push contains a secret, Gitango refuses it and tells you the file and the line:

```text
remote: This push contains a secret:
remote:
remote:   GitHub personal access token
remote:     config/app.toml:12 in commit 4b1f9d0c2e
remote:     Allow it: https://git.example.com/ada/engine/security/secrets/allow/kJ3v...
remote:
remote: Remove them from your commits and push again.
```

Nothing has left your computer yet, so you don't have to replace the secret. Remove it from
the commit instead.

If it's in your latest commit, delete it from the file and change the commit:

```sh
git commit --all --amend
git push
```

If it's in an older one, find the commit from the message and change it:

```sh
git rebase --interactive 4b1f9d0c2e~1
```

Write `edit` instead of `pick` in front of the commit and save. Then remove the secret, and
run `git commit --all --amend` and `git rebase --continue`. A new commit that only deletes the
line isn't enough, because the secret stays in the history.

### Push it anyway

Some of these aren't secret, such as a made up token in a test. Open the link in the
message, say why it can be pushed, and push again within 3 hours. Gitango still raises an
alert, which shows who allowed it and why.

Usually everyone with write access can do this. Your administrator can
[limit it](#settings).

A secret that already has an alert doesn't stop a push again.

Changes in the web editor and through the API are checked too. The editor shows the link
next to the message.

## Alerts

Go to **Security > Secrets** in the repository. Each secret has one alert with all the places
where it was found. Owners of an organization see the secrets of all its repositories in the
[security overview](security-overview.md#all-alerts-of-the-organization).

Administrators of the repository see all alerts. Others with write access see the ones about
secrets that they added. Both get a [notification](notifications.md) and an email.

When you get an alert:

1. **Replace the secret.** Create a new one at the service and revoke the old one. Someone
   may have copied it already, so deleting it from the repository isn't enough.
2. Change the programs that use it, and keep the new one out of the repository.
3. Close the alert as **Revoked**.

If it isn't a problem, close the alert with one of the other reasons. You can reopen it at
any time.

Gitango also reads what's already there, such as the history of a repository that you import.
Forks only get alerts for their own commits.

### Tokens of Gitango

If an access token for Gitango itself becomes public, Gitango revokes it right away and sends
its owner an email.

## What's found

| Kind | Stops a push | Examples |
| --- | --- | --- |
| Tokens and keys of services | Yes | GitHub, GitLab, AWS, Google Cloud, Slack, Stripe, npm, PyPI |
| Private keys without a password | Yes | SSH, TLS and GPG keys |
| Addresses with a password | No | `postgresql://ada:password@example.com/shop` |
| JSON web tokens | No | `eyJhbGciOi...` |
| Your own formats | If you choose so | |

The ones that don't stop a push are often used in examples, so they only raise an alert.

A push is read up to 32 MB. If it's larger, Gitango finds the rest after the push.

## Leave out files

Some files are full of made up secrets, such as test data. Mark them in `.gitattributes`:

```text
tests/data/** -tango-secrets
```

Gitango uses the file in the default branch. A push can't leave out its own files.

## Add your own formats

For example, the tokens of a service that only your company uses. Go to
**Settings > Security** in a repository or an organization and select **New format**.

* **Secret** is a regular expression for the secret itself, such as `acme_[0-9a-z]{32}`.
* **In front of it** and **After it** are for the text around it. Without them, it can be
  anything but a letter or digit.
* **Text to try it with** has to contain a made up secret. Select **Try it** to see what the
  format finds.

Gitango then looks for it in everything that's already there. Turn on **Stop pushes** once
the alerts are right.

Formats of an organization apply to all of its repositories, and the ones that an
administrator adds apply to the whole server.

## Settings

Choose what Gitango does in **Settings > Security** of a repository or an organization.
Administrators have the same settings for the server in **Administration > Security**.

| Setting | Default |
| --- | --- |
| Look for secrets | On |
| Stop pushes with secrets | On |
| Who can push a secret anyway | Everyone with write access |

A repository uses the settings of its organization unless it has its own, and an organization
the ones of the server. With **Use these settings everywhere**, the levels below can't change
them. See [Settings for many repositories](security-overview.md#settings-for-many-repositories).

## Use the API

List and close alerts, and change the settings and formats, with the [API](api.md). The alerts
of all repositories of an organization are in
[one list](security-overview.md#use-the-api). [Webhooks](webhooks.md#events) can tell another
program about new alerts with the event `secret_scanning_alert`. They never contain the secret
itself.
