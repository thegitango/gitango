# Pages

With [Pages](../guide/pages.md), people can publish websites from their repositories. It's
off until you set a domain for these sites.

## Choose a domain

Register a separate domain for the sites, such as `example-pages.com` if Gitango is at
`git.example.com`.

People can publish any JavaScript on their sites. On another domain, it can't read or
change anything on Gitango. So Gitango doesn't start if `pages.domain` is the domain in
`url` or one above it. A subdomain of it, such as `pages.git.example.com`, works, but
scripts on sites could then set cookies for your Gitango address. Only use one if you
trust everyone who can publish a site.

## Turn it on

1. Create a DNS record for `*.example-pages.com` that leads to your server, and one for
   `example-pages.com`.
2. Add the domain to your configuration:

   ```toml
   [pages]
   domain = "example-pages.com"
   ```

3. Set up [HTTPS](#https) for the sites.
4. Restart Gitango.

Each owner gets a subdomain, such as `ada.example-pages.com`. The sites use the same port
as Gitango.

## HTTPS

There are three ways to get certificates for the sites. Use the first one if you can.

### A certificate for all subdomains

Get a wildcard certificate for `*.example-pages.com` and `example-pages.com`, and add the
paths of its files:

```toml
[pages]
domain = "example-pages.com"
tls_cert = "/etc/gitango/pages-cert.pem"
tls_key = "/etc/gitango/pages-key.pem"
```

To renew it, replace both files. Gitango loads them within a few seconds.

### Automatic certificates

If Gitango has [automatic certificates](https.md#automatic-certificates), it also requests
one for each owner with a site and for each custom domain. To turn this on or off only for
the sites, set `pages.auto_certificate`.

You can use this together with a wildcard certificate. Gitango then only requests
certificates for custom domains.

Let's Encrypt limits how many certificates it issues for the subdomains of one domain,
currently 50 per week. If more owners than that start to use Pages in a week, use a
wildcard certificate.

Let's Encrypt has to reach port 80 of your server, as for the address of Gitango.

### Behind a load balancer

If your load balancer terminates HTTPS, it needs the certificates for
`*.example-pages.com` and for custom domains. Let it forward the original `Host` header.

## Custom domains

People can add their own domains to a site. A domain works after they created a TXT record
that only they can create. So nobody can take over the domain of somebody else.

Gitango asks the DNS servers of its machine. If these only know your internal names, set
others:

```toml
[pages]
dns_servers = ["9.9.9.9", "1.1.1.1"]
```

## Limits

| Setting | Default | Description |
| --- | --- | --- |
| `pages.max_size` | 1 GB | How large a site can be |
| `pages.keep_deploys` | `10` | How many earlier versions of each site are kept |

You can also change both in **Administration > Pages**, which wins over the configuration
file.

Files that several versions of a site have in common are only stored once. The files are
in the folder `storage/pages` of the data folder.

## Private sites

The site of a private or internal repository is only for people with access to the
repository. Administrators of the repository can make it public. The audit log has an entry
for this, and for new sites and domains.

To keep every site of a private or internal repository private, turn off **Sites of private
and internal repositories can be public** in **Administration > Pages**. Sites that are
public already become private too.

## Turn sites off for a while

Turn off **People can publish sites** in **Administration > Pages**. Nobody can publish a
site or deploy one again, and visitors get a page that says sites are turned off. Nothing
is deleted, and the sites come back when you turn it on again.
