# Managing users

You can manage users in **Administration > Users**, from the command line or with the
[API](../guide/api.md#create-a-user).

## Who can sign up

Go to **Administration > Sign up** to choose who can create an account:

* **Anyone** who can access your server
* **Invitation only**
* **No one**

Administrators can always create accounts and send invitations.

People can also sign in with their company account, which creates an account the
first time. See [Company sign in](sign-in.md).

You can also limit sign ups to certain email domains. Users then need to
confirm their email address before they can use their account.

## Invite users

Go to **Administration > Invitations** and enter an email address. Each
invitation can be used once and expires after 7 days. You can revoke it at any
time before that.

## Create users

Go to **Administration > Users** and select **New user**. If you leave the
password blank, you get a link they can use to set their own. The link expires
after 24 hours.

From the command line:

```console
$ gitango admin user create brook --email brook@example.com
User brook created.
Send this link to brook to set a password. It expires in 24 hours.

https://git.example.com/reset-password/I4w0KQQ7jRdTlCmL...
```

Add `--admin` to create an administrator. Use `--ask-password` to enter a
password instead of creating a link. In a script, you can send the password to
standard input:

```sh
echo "$PASSWORD" | gitango admin user create brook --email brook@example.com --ask-password
```

## Commands

| Command | Description |
| --- | --- |
| `gitango admin user list` | List users. Use `--find` to filter by name, username or email address. |
| `gitango admin user create <name>` | Create a user. |
| `gitango admin user password <name>` | Create a password reset link. Use `--ask-password` to set a password instead. |
| `gitango admin user promote <name>` | Make a user an administrator. |
| `gitango admin user demote <name>` | Remove a user's admin access. |
| `gitango admin user disable-two-factor <name>` | Turn off two factor authentication for a user who lost their phone and recovery codes. |
| `gitango admin user sign-out <name>` | Sign a user out of all devices. |
| `gitango admin user suspend <name>` | Suspend a user. |
| `gitango admin user unsuspend <name>` | Unsuspend a user. |
| `gitango admin user rename <name> --to <name>` | Change a username. Links to the old username redirect to the new one. |
| `gitango admin user delete <name>` | Delete a user and all of their data. Use `--yes` to skip the confirmation prompt. |

Verify a user's identity before you reset their password or turn off their two
factor authentication.

## Suspend or delete users

Suspended users are signed out and can't sign in again. Their profile is
hidden and their access tokens stop working. Their data is kept, and you can
unsuspend them at any time.

Deleting a user can't be undone, and no one else can use their username. If they
are the only owner of an organization,
[choose another owner](organizations.md#organizations-without-an-owner) first.

## Sign in as someone

To reproduce a problem that a user reports, open their page in **Administration >
Users**, enter a reason such as the number of a support ticket, and select
**Sign in as**. You can't sign in as another administrator or a suspended user.

While you're signed in as them:

* A red bar at the top of every page shows whose account you're using, with
  **Back to your account**.
* You can't change their password, email addresses, keys, tokens, two factor
  authentication or other security settings.
* The audit log records your actions with both their name and yours.

They get an email with your name and reason, and the audit log has an entry
when you start and when you go back to your own account.

## Audit log

**Administration > Audit log** shows security events for every account,
including sign ins, password changes, new keys and tokens, and changes made by
administrators. Changes made from the command line are shown as "Command line".
You can [export it](console.md#export-the-audit-log) as CSV or JSON, or
[send every new entry](audit-streams.md) to another system.

## Rotate the encryption key

Gitango encrypts the secrets of two factor authentication and webhooks with the
key in `secret.key`. If someone else may have seen this file, rotate the key:

```console
$ gitango admin rotate-key
Encryption key rotated. 12 secrets encrypted again.
Restart Gitango to finish. Everyone will need to sign in again.
```
