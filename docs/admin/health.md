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

## Metrics

Gitango has figures for [Prometheus](https://prometheus.io) at `/metrics`. It's off until
you say who can read it, with the addresses of your Prometheus servers, a token, or both:

```toml
[metrics]
allowed_networks = ["10.0.5.0/24"]
token = "dW5ndWVzc2FibGUgbWV0cmljcyB0b2tlbg"
```

Then add Gitango to `prometheus.yml`:

```yaml
scrape_configs:
  - job_name: gitango
    scheme: https
    authorization:
      credentials: dW5ndWVzc2FibGUgbWV0cmljcyB0b2tlbg
    static_configs:
      - targets: ["git.example.com"]
```

Leave out `authorization` if Prometheus is in `allowed_networks`. With several servers,
reading one of them is enough: each one adds its counts to the database every few seconds.

| Metric | Labels | Description |
| --- | --- | --- |
| `gitango_http_requests_total` | `area`, `status` | Requests by area, such as `web`, `api`, `git`, `lfs`, `packages`, `actions` or `pages`, and status class, such as `2xx`. |
| `gitango_http_request_duration_seconds` | `area` | A histogram of how long requests took. |
| `gitango_git_operations_total` | `operation`, `protocol` | Fetches, which include clones, and pushes over `http` and `ssh`. |
| `gitango_jobs_finished_total` | `queue`, `result` | [Background jobs](console.md#background-jobs) that were `done`, will be tried again (`retry`) or `failed`. |
| `gitango_info` | `version` | Always 1. |
| `gitango_people` | `state` | `active` and `suspended` accounts of people. |
| `gitango_organizations` | | Organizations. |
| `gitango_repositories` | | Repositories, without deleted ones. |
| `gitango_storage_bytes` | `kind` | Space used by repositories, Git LFS, packages and other files. |
| `gitango_jobs` | `state` | Background jobs that are `ready`, `running` or `failed`. |
| `gitango_mails` | `state` | Emails that are `waiting` to be sent or `failed`. |
| `gitango_actions_jobs` | `state` | Jobs of workflows that are `waiting` for approval, `queued` or `in_progress`. |
| `gitango_runners` | `state` | Runners that are turned on, `online` or `offline`. |
| `gitango_nodes` | `state` | [Nodes](nodes.md#see-the-nodes) that are `running` or `not_responding`. |
| `gitango_health_check` | `check` | 1 when a [health check](#health-checks) passes, 0 when it doesn't. |

The counts start from 0 when Gitango is installed, and don't go back to 0 when it restarts.

For example, alert when more than 1% of requests fail:

```text
sum(rate(gitango_http_requests_total{status="5xx"}[5m]))
  / sum(rate(gitango_http_requests_total[5m])) > 0.01
```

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
