# Email

Gitango sends emails to confirm addresses, reset passwords, invite users and
notify people about security changes. You need an SMTP server to send them.

## Set up email

Add your SMTP server to `gitango.toml`:

```toml
[mail]
url = "smtp://gitango:secret@mail.example.com:587"
from = "Acme Git <git@example.com>"
```

Use `smtp://` for port 587 with STARTTLS, or `smtps://` for port 465. Special
characters in the username or password need to be URL encoded. For example, `@`
becomes `%40`, `/` becomes `%2F` and `#` becomes `%23`.

To keep the password out of the configuration file, use the `GITANGO_MAIL_URL`
environment variable instead.

If your mail server doesn't have a TLS certificate, set `mail.tls` to `prefer`.

## Send a test email

```console
$ gitango admin test-email you@example.com
Test email sent to you@example.com.
```

You can also do this in **Administration > Email**.

## Failed emails

If the mail server is unavailable, Gitango retries for about 12 hours. If the
mail server rejects an email, for example because the address doesn't exist,
Gitango doesn't retry.

Go to **Administration > Email** to see failed emails, view the error and
retry. Failed emails are deleted after 30 days.

## Use Gitango without email

You can run Gitango without a mail server, with these differences:

* Users don't need to confirm their email address.
* Users can't reset their own password. You can create a reset link for them in
  **Administration > Users** or with `gitango admin user password`.
* You need to share invitation links yourself.
