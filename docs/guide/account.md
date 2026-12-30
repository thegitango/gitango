# Your account

Select your profile picture and then **Settings** to manage your account.

## Profile

Your profile shows your name, picture, bio and public keys to anyone who can
access the server. All fields are optional. Your email address is private
unless you choose to show it in **Settings > Emails**.

To show a README on your profile, create a public repository with the same name as
your username and add a `README.md`.

Select **Pin repositories** on your profile to choose up to six repositories that it
shows first. These can be your own repositories or others that you can push to. People
only see the ones that they have access to.

### Contributions

Your profile shows how much you contributed on each day of the last 12 months. Choose an
earlier year above the calendar, or select a day to see where you contributed. These
count:

* Commits on the default branch of a repository that isn't a fork, if you are their author
  or a co-author. Merge commits don't count. Gitango recognizes your commits by your
  confirmed [email addresses](#email-addresses), and they have the date that you made
  them.
* Issues, pull requests and discussions that you opened, and reviews that you submitted
* Repositories that you created, except for forks

People only see contributions in repositories that they have access to. To include the
others, turn on **Count contributions in private repositories** in **Settings >
Profile**. People without access then see the number for each day. They never see where
you contributed.

You can change your username in **Settings > Account**. Links to your old
username redirect to the new one.

## Email addresses

Add every email address you use for commits in **Settings > Emails**. Commits
are linked to your account when their author address is one of your confirmed
addresses.

Password resets and security alerts go to your primary email address.

## Two factor authentication

Two factor authentication asks for a code from your phone when you sign in
with your password.

1. Go to **Settings > Password and security** and select **Set up**.
2. Scan the QR code with an authenticator app, such as Google Authenticator,
   1Password or Authy.
3. Enter the code from the app.
4. Save your recovery codes in a safe place.

If you lose your phone, sign in with a recovery code. Each code works once. You
can generate new codes at any time, which replaces the old ones.

If you lose your phone and your recovery codes, contact your administrator.

## Passkeys

A passkey lets you sign in with your fingerprint, face, PIN or a security key.
You don't need your password or a code from your phone.

Go to **Settings > Password and security** and select **Add passkey**. Add
passkeys on more than one device, so you can still sign in if you lose one of
them.

## Company accounts

If your administrator set up sign in with your company's account, you can link
it to your account in **Settings > Password and security**, under **Company
accounts**. Select **Link**, and sign in there or enter your username and
password for the directory. Then you can sign in with it instead of your
password.

When your account is linked to a directory, you sign in with your password
for the directory on the regular sign in page. If you leave the directory,
or the group that has access, your account is suspended.

To remove a link, select **Remove link**. You need another way to sign in
first, such as a password or a passkey.

If your company manages your account, you can't change your name, username or primary
email address in Gitango. Ask your administrator to change them.

## SSH keys

Add an SSH key to push and pull without entering your password. If you don't
have a key yet, create one:

```sh
ssh-keygen -t ed25519
```

Copy the contents of `~/.ssh/id_ed25519.pub` and add it in **Settings > SSH and
GPG keys**. Never share the file without `.pub`. It's your private key.

Choose **Signing** as the key type to sign commits with your SSH key. You can
add the same key for authentication and signing.

## GPG keys

If you sign commits with GPG, add your public key so that your commits show as
verified:

```sh
gpg --armor --export you@example.com
```

Commits are verified when the email address in the key is one of your confirmed
addresses.

## Sessions and security log

**Settings > Sessions** shows every device that's signed in to your account.
If you don't recognize one, sign it out and change your password.

**Settings > Security log** shows recent activity, such as sign ins, password
changes and new keys.

## Authorized apps

**Settings > Authorized apps** shows the apps that can access your account, with
their permissions. Revoke the access of apps that you no longer use. See
[Apps and sign in](apps.md).

## Export or delete your account

In **Settings > Account**, you can export your data as a ZIP file. It has your
account data, the issues of your repositories, your projects and snippets, and the
issues and comments you wrote elsewhere. The files of your repositories aren't included.
[Clone them](git.md) to back them up.

You can also delete your account there. This permanently deletes your
repositories too, and it can't be undone. If you're the only owner of an
organization, make someone else an owner first.
