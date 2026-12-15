# Sending mail

Gitango writes to people when they have to confirm their address, when they
forget their password, and when something changes that matters to the safety
of their account. It needs a mail server for that.

## Set it up

Any server that speaks SMTP will do, whether it's your own or one you pay
for:

```toml
[mail]
url = "smtp://gitango:secret@mail.example.com:587"
from = "Acme Git <git@example.com>"
```

Use `smtp://` for port 587, where the connection starts plain and is then
encrypted, and `smtps://` for port 465, where it's encrypted from the start.
If the name or the password has signs such as `@`, `/` or `#` in it, write
them as `%40`, `%2F` and `%23`.

Passwords don't have to be in the settings file. `GITANGO_MAIL_URL` in the
environment does the same.

A mail server on the same machine usually has no certificate. Set `mail.tls`
to `prefer` for one of those.

## Try it

```console
$ gitango admin mail you@example.com
Sent. Look for it at you@example.com.
```

If that fails, it shows what the mail server had to say. Admins can do the
same on the website, under **Admin** and then **Mail**.

## When a letter doesn't go out

Gitango keeps trying for about half a day if the mail server is away. If the
server turns a letter down for good, such as for an address that doesn't
exist, it's listed on that same page with the reason, and you can send it
once more from there. Letters that failed are deleted after 30 days.

## Without a mail server

Everything still works, with a few differences:

- Nobody has to confirm their address, since there's no way to ask them.
- Nobody can reset their own password. An admin makes a link for them, under
  **Admin** and then **People**, or with `gitango admin user password`.
- Invitations are links that you pass on yourself.
