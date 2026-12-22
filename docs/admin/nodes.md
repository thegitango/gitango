# Several nodes

One `gitango serve` handles a lot of people. Run Gitango on several machines when
the website has to stay up while you restart one of them, or when one machine
isn't enough.

Each running Gitango process is a node. `gitango serve` runs the website, SSH
and background jobs together, and `gitango web`, `gitango ssh` and
`gitango worker` run one part each. For example:

| Machine | Command | What it does |
| --- | --- | --- |
| `git-1` | `gitango web` and `gitango ssh` | Website, API, Git over HTTPS and SSH |
| `git-2` | `gitango web` and `gitango ssh` | The same, behind the same load balancer |
| `git-3` | `gitango worker` | Emails, webhooks, mirrors, search and the other background jobs |

You can run as many workers as you like. They share the jobs, and each
scheduled task runs on one worker at a time.

## What the nodes share

* **A database server.** Use [PostgreSQL, MySQL or MariaDB](databases.md).
  SQLite only works on one machine. To move an existing server, see
  [Migrating between databases](databases.md#migrating-between-databases).
* **The data folder.** It holds the repositories, `secret.key`, the SSH host
  keys and the certificates. Put it on a network file system that every node
  mounts at the same path, such as NFS.
* **The same settings.** Use the same config file everywhere. Only settings such
  as `web.host` may differ between machines.
* **The same version of Gitango.** See [Upgrades](#upgrades).

Uploaded files, Git LFS files, packages and logs of Actions can go into a
[bucket](storage.md) instead of the data folder. Repositories always stay in
the data folder.

People can use any web node. Sessions, rate limits and the job queue are in the
database, so the load balancer doesn't need to send someone to the same node
every time.

## Load balancers

A load balancer that ends HTTPS itself and forwards requests adds the address of
each visitor to `X-Forwarded-For`. Set it up as described in
[HTTPS](https.md#behind-a-load-balancer), with `web.trusted_proxies`.

A load balancer that forwards TCP connections, which you need for SSH and for
HTTPS that ends at Gitango, can send the address of each visitor with the
PROXY protocol. Turn it on in your load balancer and list its addresses:

```toml
[web]
proxy_protocol = ["10.0.0.0/8"]

[ssh]
proxy_protocol = ["10.0.0.0/8"]
```

Gitango reads versions 1 and 2 of the PROXY protocol. Connections from these
addresses must start with it, and Gitango closes the ones that don't.
Connections from other addresses work as usual. Only list load balancers you
run, because they can send any address. Health checks that send the PROXY
protocol without an address are fine.

`web.proxy_protocol` also covers the port that
[redirects HTTP to HTTPS](https.md#redirect-http-to-https).

### HAProxy

```text
frontend https
    bind :443
    mode tcp
    default_backend gitango_web

backend gitango_web
    mode tcp
    option httpchk GET /readyz
    server git-1 10.0.1.11:3000 send-proxy-v2 check check-send-proxy check-ssl verify none
    server git-2 10.0.1.12:3000 send-proxy-v2 check check-send-proxy check-ssl verify none

frontend ssh
    bind :22
    mode tcp
    timeout client 1h
    default_backend gitango_ssh

backend gitango_ssh
    mode tcp
    timeout server 1h
    server git-1 10.0.1.11:2222 send-proxy-v2 check check-send-proxy
    server git-2 10.0.1.12:2222 send-proxy-v2 check check-send-proxy
```

If the load balancer listens on port 22 and Gitango on 2222, set
`ssh.public_port = 22` so that the addresses of repositories are right.

### nginx

The `stream` module forwards TCP connections. `proxy_protocol on` sends
version 1:

```text
stream {
    upstream gitango_web {
        server 10.0.1.11:3000;
        server 10.0.1.12:3000;
    }

    upstream gitango_ssh {
        server 10.0.1.11:2222;
        server 10.0.1.12:2222;
    }

    server {
        listen 443;
        proxy_pass gitango_web;
        proxy_protocol on;
    }

    server {
        listen 22;
        proxy_pass gitango_ssh;
        proxy_protocol on;
        proxy_timeout 1h;
    }
}
```

### Cloud load balancers

Network load balancers of cloud providers can usually send version 2. On AWS,
turn on **Proxy protocol v2** in the attributes of the target groups of a
Network Load Balancer.

## Certificates

With [automatic certificates](https.md#automatic-certificates), every web node
can answer the checks of Let's Encrypt, because they're in the data folder. One
worker requests and renews the certificate, and every node starts using the new
one within a few seconds.

If you use your own certificate, put the files where every node can read them,
such as the data folder.

## Upgrades

Upgrade all nodes together:

1. Stop every node.
2. Install the new version on every machine.
3. Start one node. It runs the migrations of the database.
4. Start the others.

A node with an older version than the database doesn't start, and says:

```text
A newer version of Gitango upgraded this database to 0129_nodes. Upgrade Gitango here to the same version.
```

## See the nodes

**Administration > Nodes** lists every node with its machine, what it runs, its
version, the addresses it listens on and when it started. A node notes every 30
seconds that it runs. When it hasn't for 90 seconds, it's marked
**Not responding**. A node that stops normally leaves the list, and one that
crashed stays in it for a day.

The overview of the administration says how many nodes run, and warns when one
doesn't respond or the nodes run different versions. Tokens with
`server:admin` can list the nodes in the API with `GET /admin/nodes`, and
[`/metrics`](health.md#metrics) has `gitango_nodes`. To be told when a node
stops responding:

```text
gitango_nodes{state="not_responding"} > 0
```

Use `/readyz` on each node in the health checks of your load balancer. It
only fails when that node can't reach the database, the data folder or Git.
