# Your account

Select your profile picture and then **Settings** to manage your account.

## Profile

Your profile shows your name, picture, bio and public keys to anyone who can
access the server. All fields are optional. Your email address is private
unless you choose to show it in **Settings > Emails**.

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
issues and comments you wrote elsewhere. The files of your repositories aren't included. To back up those,
[clone them](git.md).

You can also delete your account there. This permanently deletes your
repositories too, and it can't be undone. If you're the only owner of an
organization, make someone else an owner first.
