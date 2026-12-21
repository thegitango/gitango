# Monitoring

## Health checks

| Endpoint | Description |
| --- | --- |
| `/healthz` | Returns `ok` while Gitango is running. Use it to restart Gitango if it stops responding. |
| `/readyz` | Returns 200 when the database, data folder and Git are available, and 503 when they aren't. With [a bucket](storage.md), it checks the bucket too. Use it to stop sending traffic to a server that isn't ready. |

Both endpoints are public. `/readyz` shows which check failed but not why. For
details, look at the logs or run:

```console
$ gitango admin health
problem  database: MariaDB 10.4.34 isn't supported. Upgrade to 10.5 or newer.
ok       data folder: /var/lib/gitango
ok       git: 2.54.0
```

The command exits with status 1 if a check fails.

## Logs

Gitango writes logs to standard output and errors to standard error.

```text
2026-12-15T14:23:29+01:00 INFO [web]: GET / 200 14ms id=a4bf10308 ip=203.0.113.9
```

When something goes wrong, the error page shows a request ID. Search your logs
for this ID to find the error.

Set `log.format` to `json` if you collect logs with another tool. Set
`log.level` to `debug` to include requests for static files and health checks.

## Server busy errors

Users see "Server busy" when all upload and download slots are in use and the
queue is full. Other pages aren't affected. If this happens often, increase
`web.transfers`.
