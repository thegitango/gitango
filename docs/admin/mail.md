# Email

Gitango sends emails to confirm addresses, reset passwords, invite users, and
notify people about issues, pull requests, releases and security changes. You need
an SMTP server to send them.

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

## Reply to notifications by email

Gitango can add replies to notification emails as comments. It needs a mailbox
that it can read with IMAP:

1. Create a mailbox for this purpose, such as `reply@example.com`. Don't use the
   mailbox of a person.
2. Make sure that your mail server delivers addresses with a plus sign to the same
   mailbox, such as `reply+abc@example.com`. Each notification has its own reply
   address. This is called subaddressing or plus addressing.
3. Add the address and the mailbox to `gitango.toml` and restart Gitango:

   ```toml
   [mail]
   reply_address = "reply@example.com"
   inbox_url = "imaps://reply%40example.com:secret@mail.example.com/INBOX"
   ```

4. Go to **Administration > Email** and select **Test connection**.

Use `imaps://` for port 993, or `imap://` for port 143 with STARTTLS. `mail.tls`
also applies to this connection. To keep the password out of the configuration
file, use the `GITANGO_MAIL_INBOX_URL` environment variable.

Gitango checks the mailbox every minute and deletes the replies it has read. It
doesn't touch other emails. If a reply can't be added, for example because the
issue is locked, the sender gets an email with the reason.

Attachments aren't added. Emails larger than 25 MB are rejected.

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
* Users only get [notifications](../guide/notifications.md) on the website.
