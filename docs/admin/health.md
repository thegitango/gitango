# Health and logs

## Is it working?

| Address | What it tells you |
| --- | --- |
| `/healthz` | Says `ok` as long as Gitango is running. If it doesn't answer, restart it. |
| `/readyz` | Answers with status 200 when the database, the data folder and Git are all fine, and with 503 when one of them isn't. If it's 503, send visitors to another server. |

Both are open to everyone, so `/readyz` names what's wrong without any
details. For those, look in the log or ask on the server itself:

```console
$ gitango admin health
problem  database: MariaDB 10.4.34 is too old, 10.5 or newer is needed
ok       data folder: /var/lib/gitango
ok       git: 2.54.0
```

It exits with status 1 if there's a problem, so you can use it in a script.

## Logs

Gitango writes its log to standard output, and errors to standard error.
Whatever starts it, such as systemd or Docker, decides where that ends up.

```text
2026-12-15T14:23:29+01:00 INFO [web]: GET / 200 14ms id=a4bf10308 ip=203.0.113.9
```

When something breaks on our side, the error page shows that `id`. Ask for
it when somebody reports a problem, and you'll find the exact line.

Set `log.format` to `json` if a program reads your logs. Set `log.level` to
`debug` to also see styles, scripts and health checks, which are left out
otherwise because there are so many of them.

## When people see "A bit busy right now"

That means every slot for large uploads and downloads is taken, and so is
every place in line. Pages keep working meanwhile. If it happens often,
raise `web.transfers`.
