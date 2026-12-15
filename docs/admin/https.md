# HTTPS

People will type passwords into Gitango, so use HTTPS for anything other
than trying it out on your own machine. Gitango does this itself. It doesn't
need another web server in front of it.

Set `url` to the address people use, with `https://` at the front. Links in
pages and mail are built from it, and browsers are told never to use plain
HTTP for it again.

## A certificate that looks after itself

Gitango can get a certificate from [Let's Encrypt](https://letsencrypt.org)
for free and renew it long before it runs out:

```toml
url = "https://git.example.com"

[web]
host = "0.0.0.0"
port = 443
auto_certificate = true
acme_email = "you@example.com"
```

Before you turn it on:

* `git.example.com` has to lead to this machine already.
* Port 80 has to be open to the internet. Let's Encrypt looks there to see
  that the name is really yours, each time the certificate is renewed.
* Turning it on means you agree to the
  [Let's Encrypt terms](https://letsencrypt.org/repository/).

The first certificate usually takes a few seconds. Until it's there, Gitango
uses a temporary one it made itself, and browsers warn about that. If the
warning stays, ask for the certificate yourself and you'll see what's wrong:

```console
$ gitango admin certificate
Asking acme-v02.api.letsencrypt.org for a certificate for git.example.com.
Done. It's good until 15 March 2027, and Gitango is already using it.
```

Run it while Gitango is running, as the same user and with the same settings.
When something is wrong Gitango also tries again every 15 minutes. Let's
Encrypt only allows a few failed attempts an hour, so while you're still
setting things up, practise on its test server. Browsers don't trust what it
hands out, but it's much more patient:

```toml
[web]
acme_server = "https://acme-staging-v02.api.letsencrypt.org/directory"
```

Take that line out again when it works, and the real certificate comes by
itself after a restart.

If you run `gitango web` and `gitango worker` separately, the worker is the
one that gets the certificate, and both need the same data folder.

### If Gitango can't be reached from the internet

Let's Encrypt can't help then, but a certificate server inside your company
can, as long as it speaks ACME and can reach Gitango on port 80. Put its
address in `acme_server`. Gitango trusts the same authorities as the machine
it runs on, so install your company's own there first.

## Your own certificate

Give Gitango the certificate and its key, both as PEM files:

```toml
url = "https://git.example.com"

[web]
host = "0.0.0.0"
port = 443
redirect_port = 80
tls_cert = "/etc/gitango/cert.pem"
tls_key = "/etc/gitango/key.pem"
```

If your certificate came with intermediate ones, put them in the same file,
below your own. Gitango tries the certificate out before it starts, so a key
that doesn't match is reported right away instead of by the first visitor.

When you renew it, replace the two files and you're done. Gitango notices
within a second or two and uses the new one for everybody who connects from
then on. If the new one doesn't work, it keeps the old one and says why in
the log. `gitango admin health` shows how long the certificate is good for.

## People who type http://

With `redirect_port` set, Gitango also listens there and sends people to the
same page over HTTPS. `auto_certificate` sets it to 80 for you. Anything that sends data is turned away instead. A
script or a Git remote that still uses `http://` has been sending passwords
in the open, and it's better to find out.

## Ports 80 and 443

Linux only lets privileged programs listen on ports below 1024. Give Gitango
that one permission instead of running it as root, or pick higher ports.

Only one program can listen on a port. If this machine already serves another
site on 443, you can

* give Gitango an IP address of its own and set `web.host` to it, or
* use another port, so the address becomes something like
  `https://git.example.com:8443`.

If neither works for you, the program that has port 443 will have to pass
requests for Gitango's name on to it. The next section has what it needs.

## Behind a load balancer

If it only passes connections along, leave HTTPS to Gitango. Make sure the
load balancer keeps the visitor's address on those connections, which many
call client IP preservation or transparent mode. Otherwise every visitor
seems to come from the load balancer.

If it handles HTTPS itself and talks to Gitango over plain HTTP, leave the
certificate out of Gitango's settings, and check that it

* uses HTTP/1.1 towards Gitango, which only speaks HTTP/2 over HTTPS
* passes the `Host` header on unchanged
* adds the visitor's address to `X-Forwarded-For`
* has no limit on the size of a request, or people can't push large
  repositories
* passes data along as it arrives, and gives a transfer an hour before it
  gives up

Then tell Gitango which addresses it connects from:

```toml
[web]
trusted_proxies = ["10.0.0.0/8"]
```

Otherwise every visitor seems to come from the load balancer. Gitango only
believes `X-Forwarded-For` when it comes from an address on this list, so
keep it to your own machines. Anybody on it can pretend to be somebody else.
