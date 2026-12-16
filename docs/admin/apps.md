# OAuth apps

Users can sign in to other apps with their Gitango account. See
[Apps and sign in](../guide/apps.md) for how apps connect.

## Apps for everyone

Create apps that your whole company uses, such as a wiki or a dashboard, in
**Administration > OAuth apps**. They belong to the server and not to a user, so
they keep working when someone leaves.

Users have to allow access the first time they sign in. For your own apps, select
**Trust this app** to skip this question. Only trust apps that you run yourself,
because they get access without asking.

## Apps of users and organizations

By default, all users can create apps for themselves and for organizations that they
own. To change this, open **Users and organizations** and set **Who can create OAuth
apps** to **Administrators only**. Existing apps keep working.

You can open, change and delete every app in the same list.

## If a client secret leaks

1. Open the app and create a new client secret.
2. Enter it in the settings of the app, and then delete the old one.
3. Select **Revoke access** to sign out all users, in case someone has used the old
   secret.

## Keys for ID tokens

Gitango signs ID tokens with its own keys and replaces them every 90 days. Apps
load the new keys automatically, so you don't have to do anything.

The private keys are encrypted in the database with `secret.key`, which is in your
[data folder](running.md#data-folder).

## HTTPS

Use [HTTPS](https.md) if people sign in to other apps with Gitango. Many apps refuse
to connect to a server without it. Also check that `url` in your
[configuration](settings.md) is the address that your users open, because apps
compare it with the issuer in the ID tokens.
