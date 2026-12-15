# HTTPS and proxies

People will type passwords into Gitango, so use HTTPS for anything other
than trying it out on your own machine. There are two ways to do it.

Whichever you choose, set `url` to the address people use. Links in pages
and mail are built from it, and with `https://` at the front Gitango also
tells browsers never to use plain HTTP again.

## Gitango does it

Give it a certificate and its key, both as PEM files:

```toml
url = "https://git.example.com"

[web]
host = "0.0.0.0"
port = 443
tls_cert = "/etc/gitango/cert.pem"
tls_key = "/etc/gitango/key.pem"
```

If your certificate came with intermediate ones, put them in the same file,
below your own. Gitango tries the certificate out before it starts, so a
key that doesn't match is reported right away instead of by the first
visitor.

Linux only lets privileged programs listen on ports below 1024. Give Gitango
that one permission instead of running it as root, or pick a higher port.

Browsers and Git then use HTTP/2 when they can. After you renew the
certificate, restart Gitango.

## A proxy does it

If you already run nginx or something like it, let it handle HTTPS and pass
everything on. This is a working nginx setup:

```nginx
server {
  listen 443 ssl;
  http2 on;
  server_name git.example.com;

  ssl_certificate     /etc/nginx/cert.pem;
  ssl_certificate_key /etc/nginx/key.pem;

  client_max_body_size 0;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_request_buffering off;
    proxy_buffering off;
    proxy_read_timeout 1h;
  }
}
```

The lines about size and buffering matter. Without them nginx turns down any
push over 1 MB, and stores the larger ones on its own disk before Gitango
sees a byte.

Between the proxy and Gitango, use HTTP/1.1 as above. Gitango only speaks
HTTP/2 over HTTPS.

### Tell Gitango about the proxy

```toml
[web]
trusted_proxies = ["127.0.0.1"]
```

Behind a proxy, every visitor seems to come from the proxy itself. With this
setting Gitango believes the `X-Forwarded-For` header, but only when it comes
from one of the addresses you list. Ranges such as `10.0.0.0/8` work too.

List only your own proxies. Anybody whose address is on the list can pretend
to be somebody else.
