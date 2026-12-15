# Every setting

A setting can come from four places. The first one that has it wins:

1. The command line: `gitango serve --set web.port=8080`
2. The environment: `GITANGO_WEB_PORT=8080`
3. The settings file
4. The default

In the file, the part before the dot is a section:

```toml
name = "Acme Git"

[web]
port = 8080
trusted_proxies = ["127.0.0.1"]
```

Everywhere else, write lists with commas, as in
`--set web.trusted_proxies=127.0.0.1,10.0.0.0/8`.

Gitango reads `gitango.toml` from the folder it's started in. To use another
file, name it with `--config` or `GITANGO_CONFIG`. A relative path in the
file starts from the folder the file is in.

If a name is misspelled, Gitango says so and doesn't start.

## General

| Setting | Default | What it does |
| --- | --- | --- |
| `name` | `Gitango` | What this install is called, at the top of every page. |
| `url` | `http://localhost` and the port | The address people type to reach it, with nothing after the host. |
| `data` | `data` | The folder where repositories and files are kept. |
| `dev` | `false` | Picks up edited templates and styles without a restart. It's for working on Gitango itself and makes pages slower. |

## Website

| Setting | Default | What it does |
| --- | --- | --- |
| `web.host` | `127.0.0.1` | The address to listen on. Use `0.0.0.0` to accept connections from other machines. |
| `web.port` | `3000` | The port to listen on. |
| `web.workers` | Half your processor cores, between 2 and 8 | How many copies of the website share the work. |
| `web.transfers` | `24` | How many large uploads and downloads run at once. As many again can wait in line. |
| `web.max_form_size` | `10485760` | The largest form or API request, in bytes. Pushes and file uploads aren't affected. |
| `web.auto_certificate` | `false` | Gets a certificate for [HTTPS](https.md) from Let's Encrypt and keeps it renewed. |
| `web.acme_email` | Not set | Where Let's Encrypt can write to you. |
| `web.acme_server` | `https://acme-v02.api.letsencrypt.org/directory` | Where certificates come from, if it isn't Let's Encrypt. |
| `web.tls_cert` | Not set | A certificate of your own in PEM format, if you'd rather bring one. |
| `web.tls_key` | Not set | The key that belongs to it. |
| `web.redirect_port` | Not set, or 80 with `web.auto_certificate` | A port that sends people from `http://` to `https://`. |
| `web.trusted_proxies` | None | The addresses of [load balancers](https.md#behind-a-load-balancer) in front of Gitango, one by one or as ranges. |

## API

| Setting | Default | What it does |
| --- | --- | --- |
| `api.limit` | `5000` | How many requests each person may make in an hour, over all their tokens. `0` means there's no limit. |
| `api.stranger_limit` | `60` | The same for each address that sends requests without a token. |

## Database

| Setting | Default | What it does |
| --- | --- | --- |
| `database.url` | SQLite, in the data folder | Which [database](databases.md) to use. |
| `database.pool` | `2` | How many connections each part of Gitango may open. |

## Mail

| Setting | Default | What it does |
| --- | --- | --- |
| `mail.url` | Not set | The [mail server](mail.md) that sends letters, such as `smtp://name:password@mail.example.com:587`. Without one, Gitango sends nothing. |
| `mail.from` | `gitango` at the host in `url` | The address letters come from. `Acme Git <git@example.com>` works too. |
| `mail.tls` | `require` | Whether letters have to be encrypted on the way to the mail server. `prefer` encrypts when it can, and `disable` never does. |

## Background work

| Setting | Default | What it does |
| --- | --- | --- |
| `jobs.workers` | `2` | How many background jobs run at once. |

## Log

| Setting | Default | What it does |
| --- | --- | --- |
| `log.level` | `info` | How much to write: `debug`, `info`, `warn` or `error`. |
| `log.format` | `text` | `text` is for people, `json` is for programs. |
