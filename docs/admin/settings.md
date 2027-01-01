# Configuration

You can configure Gitango in four ways. If a setting is defined in more than
one place, Gitango uses the first one in this order:

1. Command line: `gitango serve --set web.port=8080`
2. Environment variable: `GITANGO_WEB_PORT=8080`
3. Configuration file
4. Default value

In the configuration file, settings are grouped into sections:

```toml
name = "Acme Git"

[web]
port = 8080
trusted_proxies = ["127.0.0.1"]
```

On the command line and in environment variables, separate list values with
commas: `--set web.trusted_proxies=127.0.0.1,10.0.0.0/8`.

### Where to save the file

Gitango doesn't create a configuration file. Create a file with the name `gitango.toml` in one
of these folders. Gitango uses the first one it finds:

1. The folder that you start Gitango from
2. The folder of the `gitango` program
3. Your home folder

To use another file, set its path with `--config` or `GITANGO_CONFIG`. Gitango then doesn't look
in these folders.

Gitango only reads one file. When it starts, the log shows which one:

```text
starting Gitango 0.1.0, data folder /srv/gitango, configuration file /home/ada/gitango.toml
```

Relative paths in the file start from the folder of the file. This is also true for the data
folder if you don't set it: with the file in your home folder, it's the folder `data` in there.
If you already have a data folder somewhere else, set its full path when you create the file:

```toml
data = "/srv/gitango"
```

Gitango won't start if the configuration contains an unknown setting.

Administrators can change `name` and the limits of files, pushes, packages,
Actions, requests, mirrors and Pages on the website. A value set there overrides
all four, and takes effect within a few seconds. See
[Server settings on the website](console.md).

## General

| Setting | Default | Description |
| --- | --- | --- |
| `name` | `Gitango` | Name of your server, shown on every page. |
| `url` | `http://localhost` and the port | Public URL of your server, without a path. |
| `data` | `data` | Folder for repositories, uploads and the SQLite database. |
| `dev` | `false` | Reloads templates and styles when they change. Only use this for development. |

## File storage

Files other than repositories, such as Git LFS objects, packages, attachments,
release files, logs, artifacts and sites, are kept in `storage/` in the data
folder. They can go in a bucket of S3 or a service with the same API instead.
See [File storage](storage.md).

| Setting | Default | Description |
| --- | --- | --- |
| `storage.s3.endpoint` | | Address of the service, such as `https://s3.eu-west-1.amazonaws.com`. Files stay on disk when it's empty. |
| `storage.s3.bucket` | | Name of the bucket. |
| `storage.s3.region` | `us-east-1` | Region of the bucket. Services that don't have regions accept the default. |
| `storage.s3.access_key` | | ID of the access key. |
| `storage.s3.secret_key` | | Secret of the access key. Set it in `GITANGO_STORAGE_S3_SECRET_KEY` rather than the configuration file. |
| `storage.s3.path_style` | `false` | Puts the bucket in the path, as in `https://minio.example.com/gitango`, instead of the host name. MinIO, Ceph and SeaweedFS usually need this. |
| `storage.s3.prefix` | | Start of every key, such as `gitango`, so several servers can share a bucket. |
| `storage.s3.ca_cert` | | Certificate authorities in PEM format to trust for the service, besides those of the system. |
| `storage.s3.serve_direct` | `false` | Sends people to signed links in the bucket to download files, so the files don't pass through Gitango. |

## Web server

| Setting | Default | Description |
| --- | --- | --- |
| `web.host` | `127.0.0.1` | Address to listen on. Use `0.0.0.0` to accept connections from other machines. |
| `web.port` | `3000` | Port to listen on. |
| `web.workers` | Half your CPU cores, between 2 and 8 | Number of web workers. |
| `web.transfers` | `24` | Maximum number of concurrent uploads and downloads. Eight times as many can wait in a queue. |
| `web.max_form_size` | `10485760` | Maximum size of a form or API request, in bytes. This doesn't limit pushes or file uploads. |
| `web.auto_certificate` | `false` | Request and renew [HTTPS](https.md) certificates from Let's Encrypt. |
| `web.acme_email` | None | Contact email address for Let's Encrypt. |
| `web.acme_server` | `https://acme-v02.api.letsencrypt.org/directory` | ACME server to request certificates from. |
| `web.tls_cert` | None | Path to your own TLS certificate in PEM format. |
| `web.tls_key` | None | Path to the private key for your certificate. |
| `web.redirect_port` | None, or 80 with `web.auto_certificate` | Port that redirects HTTP requests to HTTPS. |
| `web.trusted_proxies` | None | IP addresses or ranges of your [load balancers](https.md#behind-a-load-balancer). |
| `web.proxy_protocol` | None | IP addresses or ranges of load balancers that send the [PROXY protocol](nodes.md#load-balancers). |

## SSH

See [Git over SSH](ssh.md).

| Setting | Default | Description |
| --- | --- | --- |
| `ssh.enabled` | `true` | Allow Git over SSH. |
| `ssh.host` | The value of `web.host` | Address to listen on. |
| `ssh.port` | `2222` | Port to listen on. To leave it out of addresses, [use port 22](ssh.md#use-port-22). |
| `ssh.public_host` | The host in `url` | Host in the SSH addresses of repositories. |
| `ssh.public_port` | The value of `ssh.port` | Port in the SSH addresses of repositories. Set this if a load balancer or container forwards a different port. |
| `ssh.workers` | `32` | Maximum number of concurrent SSH connections. |
| `ssh.max_per_address` | `16` | Maximum number of concurrent SSH connections for each IP address. Set to `0` for no limit. |
| `ssh.proxy_protocol` | None | IP addresses or ranges of load balancers that send the [PROXY protocol](nodes.md#load-balancers) for SSH. |

## Git

| Setting | Default | Description |
| --- | --- | --- |
| `git.max_file_size` | `104857600` | Maximum size of a single file in a push, in bytes. Set to `0` for no limit. |
| `git.max_push_size` | `2147483648` | Maximum size of a push, in bytes. Set to `0` for no limit. |
| `lfs.max_file_size` | `5368709120` | Maximum size of a file in Git LFS, in bytes. Set to `0` for no limit. Files of releases that are imported from another server have the same limit. |

## Imports and mirrors

People can [import repositories](../guide/import.md) from other Git servers, and keep them as mirrors. The size limits of pushes don't apply to imports and mirrors.

| Setting | Default | Description |
| --- | --- | --- |
| `mirrors.enabled` | `true` | Lets repositories copy from other servers on a schedule, and push to them after each push. When it's `false`, mirrors stop, and imports still work. |
| `mirrors.min_interval` | `600` | Shortest time between two syncs of a mirror, in seconds. |

## Files in issues

| Setting | Default | Description |
| --- | --- | --- |
| `uploads.max_size` | `26214400` | Maximum size of a file attached to an issue or comment, in bytes. Set to `0` for no limit. |

## Packages

| Setting | Default | Description |
| --- | --- | --- |
| `packages.enabled` | `true` | Turn on the package registries for containers, npm, PyPI, Maven, Zuri and files. |
| `packages.max_file_size` | `5368709120` | Maximum size of a file in a package, such as a layer of a container image, in bytes. Set to `0` for no limit. |

## Pages

[Pages](pages.md) publishes websites from repositories.

| Setting | Default | Description |
| --- | --- | --- |
| `pages.domain` | None | Domain for the sites, such as `example-pages.com`. Each owner gets a subdomain. Without it, Pages is off. |
| `pages.tls_cert` | None | Path to a TLS certificate for all subdomains of `pages.domain`, in PEM format. |
| `pages.tls_key` | None | Path to the private key for `pages.tls_cert`, in PEM format. |
| `pages.auto_certificate` | The value of `web.auto_certificate` | Request certificates for the addresses of sites from Let's Encrypt. |
| `pages.max_size` | `1073741824` | Maximum size of a site, in bytes. The default is 1 GB. Set to `0` for no limit. |
| `pages.keep_deploys` | `10` | Number of earlier versions of each site that people can go back to. |
| `pages.dns_servers` | None | DNS servers that check custom domains, such as `9.9.9.9`. The default are the ones of this machine. |

## Actions

| Setting | Default | Description |
| --- | --- | --- |
| `actions.github_url` | `https://github.com` | Server for actions and reusable workflows that aren't on this server. Set it to an empty string to turn this off. |
| `actions.max_log_size` | `104857600` | Maximum size of the log of a job, in bytes. The default is 100 MB. Lines after that aren't saved. |
| `actions.max_artifact_size` | `5368709120` | Maximum size of an artifact, in bytes. The default is 5 GB. Set to `0` for no limit. |
| `actions.max_cache_size` | `10737418240` | Maximum size of all caches of a repository, in bytes. The default is 10 GB. When a repository reaches it, the caches that weren't used for the longest time are deleted. |

## Outgoing connections

Gitango loads images in a README from other servers, sends events to webhooks, and connects to other servers for imports and mirrors.

| Setting | Default | Description |
| --- | --- | --- |
| `outgoing.allowed_networks` | None | Private IP addresses or ranges that images, webhooks, imports and mirrors can use, for example `10.0.0.0/8`. Other private addresses are blocked. |

## API

| Setting | Default | Description |
| --- | --- | --- |
| `api.limit` | `5000` | Requests per hour for each user. Set to `0` for no limit. |
| `api.anonymous_limit` | `60` | Requests per hour for each IP address without an access token. Set to `0` for no limit. |

## Security

| Setting | Default | Description |
| --- | --- | --- |
| `advisories.url` | `https://osv-vulnerabilities.storage.googleapis.com` | URL of the OSV database or a mirror of it. Gitango downloads [known vulnerabilities](../guide/dependencies.md) from it once a day. Set it to an empty string to turn off the download. See [Package advisories](advisories.md). |
| `scans.max_size` | `33554432` | The largest file with the results of [code scanners](../guide/code-scanning.md), in bytes without compression. Reading a file needs up to 20 times its size in memory for a moment, and only one is read at a time. |

## Search

| Setting | Default | Description |
| --- | --- | --- |
| `search.code` | `true` | Whether people can search the code of [all repositories at once](../guide/search.md#code). The files are copied to the database, which needs up to 2.5 times their size. If you turn this off, the copy is deleted within an hour, and people can still search in one repository at a time. |
| `search.limit` | `60` | Searches per minute for each user. Set to `0` for no limit. |
| `search.anonymous_limit` | `20` | Searches per minute for each IP address without signing in. Set to `0` for no limit. |

The limits are for the website and the API together.

Gitango builds the search index in the background. **Administration > Search** shows how many
repositories are left. You can also rebuild the index of the code there.

## Database

| Setting | Default | Description |
| --- | --- | --- |
| `database.url` | SQLite in the data folder | URL of your [database](databases.md). |
| `database.pool` | `2` | Maximum number of database connections per worker. |

## Email

| Setting | Default | Description |
| --- | --- | --- |
| `mail.url` | None | URL of your [SMTP server](mail.md), for example `smtp://user:password@mail.example.com:587`. Gitango can't send email without it. |
| `mail.from` | `gitango` at the host in `url` | Sender address. You can include a name: `Acme Git <git@example.com>`. |
| `mail.tls` | `require` | Encryption for SMTP connections. `require` only sends over encrypted connections, `prefer` uses encryption when available and `disable` turns it off. |
| `mail.reply_address` | None | Address that receives [replies to notifications](mail.md#reply-to-notifications-by-email), for example `reply@example.com`. |
| `mail.inbox_url` | None | IMAP URL of the mailbox for this address, for example `imaps://reply%40example.com:password@mail.example.com/INBOX`. |

## Background jobs

| Setting | Default | Description |
| --- | --- | --- |
| `jobs.workers` | `2` | Number of background workers. |

## Logging

| Setting | Default | Description |
| --- | --- | --- |
| `log.level` | `info` | Minimum log level: `debug`, `info`, `warn` or `error`. |
| `log.format` | `text` | Log format: `text` or `json`. |

## Metrics

`/metrics` is off until you set one of these. See [Metrics](health.md#metrics).

| Setting | Default | Description |
| --- | --- | --- |
| `metrics.allowed_networks` | None | IP addresses or ranges that can read `/metrics` without a token, such as the one of your Prometheus server. |
| `metrics.token` | None | Token that Prometheus sends from other addresses, with at least 20 characters. Set it in `GITANGO_METRICS_TOKEN` rather than the configuration file. |
