# HTTPS

Use HTTPS for every server that other people can access. Gitango has built in
HTTPS support, so you don't need a separate web server.

Set `url` to your public address, starting with `https://`. Gitango uses it
for links in pages and emails, and tells browsers to always use HTTPS.

## Automatic certificates

Gitango can request and renew free certificates from
[Let's Encrypt](https://letsencrypt.org):

```toml
url = "https://git.example.com"

[web]
host = "0.0.0.0"
port = 443
auto_certificate = true
acme_email = "you@example.com"
```

Before you start:

* Point the DNS record for `git.example.com` to your server.
* Open port 80 to the internet. Let's Encrypt uses it to verify your domain
  every time the certificate is renewed.
* Read the [Let's Encrypt terms of service](https://letsencrypt.org/repository/).
  You accept them when you turn this on.

The first certificate usually takes a few seconds. Until then, Gitango uses a
temporary certificate and your browser shows a warning. If the warning doesn't
go away, request the certificate manually to see the error:

```console
$ gitango admin certificate
Requesting a certificate for git.example.com from acme-v02.api.letsencrypt.org...
Certificate issued. It's valid until 15 March 2027.
```

Run this command while Gitango is running, with the same user and
configuration. Gitango also retries every 15 minutes.

Let's Encrypt limits failed requests to a few per hour. While you test your
setup, use the staging server. It has higher limits, but browsers don't trust
its certificates.

```toml
[web]
acme_server = "https://acme-staging-v02.api.letsencrypt.org/directory"
```

When it works, remove this setting and restart Gitango to get a real
certificate.

If you run `gitango web` and `gitango worker` separately, the worker requests
the certificate. Both need access to the same data folder.

### Private networks

If your server isn't accessible from the internet, you can use an internal
ACME server. It needs to reach Gitango on port 80. Set its URL in
`web.acme_server` and install your company's root certificate on the server
that runs Gitango.

## Use your own certificate

Add the paths to your certificate and private key in PEM format:

```toml
url = "https://git.example.com"

[web]
host = "0.0.0.0"
port = 443
redirect_port = 80
tls_cert = "/etc/gitango/cert.pem"
tls_key = "/etc/gitango/key.pem"
```

If you have intermediate certificates, add them to the same file after your
own certificate. Gitango checks the certificate on startup and won't start if
the key doesn't match.

To renew the certificate, replace both files. Gitango loads the new certificate
within a few seconds, without a restart. If the new certificate is invalid,
Gitango keeps using the old one and logs an error. Run `gitango admin health`
to see when your certificate expires.

## Redirect HTTP to HTTPS

Set `web.redirect_port` to redirect HTTP requests to HTTPS. With
`web.auto_certificate`, this is port 80 by default.

Gitango rejects HTTP requests that send data, such as pushes and form
submissions, instead of redirecting them. This way you can find and update
clients that send passwords without encryption.

## Ports 80 and 443

On Linux, only privileged processes can listen on ports below 1024. Give
Gitango the `CAP_NET_BIND_SERVICE` capability instead of running it as root. The
[service for systemd](install.md#4-start-the-service) has it.

With the website on port 443, its addresses don't have a port. To get the same for SSH,
[use port 22](ssh.md#use-port-22).

If another web server on the same machine already uses port 443, you can:

* Add a second IP address and set `web.host` to it.
* Use a different port, for example `https://git.example.com:8443`.
* Forward requests for Gitango from the other web server. See the next section
  for the requirements.

## Behind a load balancer

If your load balancer forwards TCP connections, set up HTTPS in Gitango. Then
either turn on client IP preservation in your load balancer, or have it send
the PROXY protocol and list its addresses:

```toml
[web]
proxy_protocol = ["10.0.0.0/8"]
```

Otherwise, all requests appear to come from the load balancer. See
[Several nodes](nodes.md#load-balancers) for examples.

If your load balancer terminates HTTPS, don't add a certificate to Gitango.
Make sure that your load balancer:

* Uses HTTP/1.1 to connect to Gitango
* Keeps the original `Host` header
* Adds the client IP address to `X-Forwarded-For`
* Doesn't limit the request size, so users can push large repositories
* Doesn't buffer requests and responses, and allows at least an hour for each
  transfer

Then add the IP addresses of your load balancer:

```toml
[web]
trusted_proxies = ["10.0.0.0/8"]
```

Gitango ignores `X-Forwarded-For` from any other address. Only add servers you
control, because a trusted proxy can send any client IP address.
