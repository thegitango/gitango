# Secrets in repositories

Gitango scans commits, the wiki, issues, pull requests, discussions and comments for passwords,
tokens and keys that were added by accident. It recognizes the tokens of more than 100 services,
and you can add [custom formats](#add-custom-formats).

This is on for all repositories until you [turn it off](#settings).

Passwords and tokens that your workflows need belong in
[secrets and variables](actions-secrets.md).

## When a push is blocked

If a push contains a secret, Gitango blocks it and shows the file and the line:

```text
remote: This push contains a secret:
remote:
remote:   GitHub personal access token
remote:     config/app.toml:12 in commit 4b1f9d0c2e
remote:     Allow it: https://git.example.com/ada/engine/security/secrets/allow/kJ3v...
remote:
remote: Remove them from your commits and push again.
```

The secret wasn't saved on the server, so you don't have to replace it. Remove it from the
commit instead.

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

Some matches aren't real secrets, such as an example token in a test. Open the link in the
message, select a reason, and push again within 3 hours. Gitango still raises an
alert, which shows who allowed it and why.

By default, everyone with write access can do this. Your administrator can
[limit it](#settings).

A secret that already has an alert doesn't block pushes.

Changes in the web editor and through the API are checked too. The editor shows the link
next to the message.

## Alerts

Go to **Security > Secrets** in the repository. Each secret has one alert with all the locations
where it was found. Owners of an organization see the secrets of all its repositories in the
[security overview](security-overview.md#all-alerts-of-the-organization).

Administrators of the repository see all alerts. Others with write access see the ones about
secrets that they added. Both get a [notification](notifications.md) and an email.

When you get an alert:

1. **Replace the secret.** Create a new one at the service and revoke the old one. Someone
   may have copied it already, so deleting it from the repository isn't enough.
2. Update the apps that use it, and don't commit the new one.
3. Close the alert as **Revoked**.

If it isn't a problem, close the alert with one of the other reasons. You can reopen it at
any time.

Gitango also scans existing content, such as the history of a repository that you import.
Forks only get alerts for their own commits.

### Gitango tokens

If a Gitango access token is found in a public repository, it's revoked immediately. Gitango sends
its owner an email.

## What's found

| Kind | Blocks pushes | Examples |
| --- | --- | --- |
| Tokens and keys of services | Yes | GitHub, GitLab, AWS, Google Cloud, Slack, Stripe, npm, PyPI |
| Private keys without a password | Yes | SSH, TLS and GPG keys |
| Addresses with a password | No | `postgresql://ada:password@example.com/shop` |
| JSON web tokens | No | `eyJhbGciOi...` |
| Custom formats | Optional | |

The ones that don't block pushes are often used in examples, so they only raise an alert.

Gitango scans the first 32 MB of a push before accepting it, and the rest afterwards.

## Exclude files

Some files contain example secrets, such as test data. Mark them in `.gitattributes`:

```text
tests/data/** -tango-secrets
```

Gitango uses the `.gitattributes` file in the default branch, so a push can't exclude its own files.

## Add custom formats

Add formats for secrets that only you use, such as the tokens of an internal service. Go to
**Settings > Security** in a repository or an organization and select **New format**.

* **Secret** is a regular expression for the secret itself, such as `acme_[0-9a-z]{32}`.
* **Before the secret** and **After the secret** match the text around it. By default, this can
  be anything but a letter or digit.
* **Test text** has to contain an example of the secret. Select **Try it** to see what the
  format matches.

Gitango then scans all existing content for it. Turn on **Block pushes** once the alerts are
accurate.

Formats of an organization apply to all of its repositories, and the ones that an
administrator adds apply to the whole server.

## Settings

Choose what Gitango does in **Settings > Security** of a repository or an organization.
Administrators have the same settings for the server in **Administration > Security**.

| Setting | Default |
| --- | --- |
| Scan for secrets | On |
| Block pushes with secrets | On |
| Who can push a secret anyway | Everyone with write access |

A repository uses the settings of its organization unless it has its own, and an organization
the ones of the server. With **Use these settings everywhere**, the levels below can't change
them. See [Settings for many repositories](security-overview.md#settings-for-many-repositories).

## Use the API

List and close alerts, and change the settings and formats, with the [API](api.md). The alerts
of all repositories of an organization are in
[one list](security-overview.md#use-the-api). [Webhooks](webhooks.md#events) can notify other
services about new alerts with the event `secret_scanning_alert`. They never contain the secret
itself.
