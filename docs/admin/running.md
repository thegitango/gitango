# Installation

## Requirements

* Zuri 0.1
* Git 2.40 or newer
* Enough disk space for your repositories

Gitango uses SQLite by default, so you don't need a database server. See
[Databases](databases.md) to use PostgreSQL, MySQL or MariaDB instead.

## Start the server

In this documentation, `gitango` is short for `zuri run /path/to/gitango`.

```sh
gitango serve
```

This starts the web server, the SSH server and the background workers. Gitango
listens on `127.0.0.1:3000` for HTTP and `127.0.0.1:2222` for [SSH](ssh.md) by
default, which only accepts connections from the same machine.

To change this, create a `gitango.toml` file in the folder you start Gitango
from:

```toml
name = "Acme Git"
url = "https://git.example.com"
data = "/var/lib/gitango"

[web]
host = "0.0.0.0"
```

Use `--config /etc/gitango.toml` to load the file from somewhere else. See
[Configuration](settings.md) for all available settings.

Open your server in a browser to create the first account. This account is an
administrator. Do this before you make the server public, because anyone who
gets there first can create it. You can also create it from the command line:

```sh
gitango admin migrate
```

```console
$ gitango admin user create ada --email ada@example.com
Administrator ada created.
Send this link to ada to set a password. It expires in 24 hours.

https://git.example.com/reset-password/hEeLMg0pGh8mZ4nX...
```

Use `gitango admin health` to check your setup:

```console
$ gitango admin health
ok       database: SQLite 3.53.2
ok       data folder: /var/lib/gitango
ok       git: 2.54.0
```

## Data folder

The data folder contains your repositories, uploaded files, encryption key
and, if you use SQLite, the database. Run Gitango as a dedicated user, and
make sure no other user can read this folder. Run `gitango admin` commands as
the same user.

The `assets` folder inside it contains generated styles and scripts. You don't
need to back it up.

## Backups

`gitango admin backup` writes the database, repositories, stored files and keys
into one file while Gitango runs, and `gitango admin restore` puts it on a new
server. See [Backups](backup.md).

You can also stop Gitango and copy the data folder. If you use a database
server, back up the database at the same time, and if you keep files in
[a bucket](storage.md), the bucket too.

Make sure your backup includes `secret.key` and the `ssh` folder. Gitango uses
`secret.key` to encrypt the secrets of two factor authentication, webhooks and
workflows, and the keys that sign ID tokens. They can't be recovered without it. The `ssh` folder
contains the [host keys](ssh.md#host-keys) of the SSH server.

## Stop and upgrade

Press Ctrl+C or send a `TERM` signal to stop Gitango. Running pushes, clones,
uploads and downloads get 30 seconds to finish.

To upgrade, stop Gitango, install the new version and start it again. Database
migrations run automatically on startup. To run them separately, use
`gitango admin migrate`.

## Run the servers and workers separately

`gitango serve` works well for most teams. If background jobs slow down your
website, you can run each part in a separate process:

```sh
gitango web
gitango ssh
gitango worker
```

All processes need access to the same data folder and database. To run them on
several machines, see [Several nodes](nodes.md).

## Reduce memory usage

These environment variables change how much memory Gitango uses. Set them before
you start it.

| Settings | Idle | Uploads and page views | Large files and diffs |
| --- | --- | --- | --- |
| Default | 410 MB | up to 680 MB | up to 1.1 GB |
| `ZURI_GC_NURSERY_MB=4` | 410 MB | up to 590 MB | up to 1.1 GB |
| `ZURI_GC_NURSERY_MB=4` and `ZURI_JIT=0` | 250 MB | up to 290 MB | up to 880 MB |

We measured this on a machine with 10 CPU cores and 16 GB of memory. The last
column is for 8 people who constantly open large files and diffs.

`ZURI_GC_NURSERY_MB=4` doesn't affect speed. `ZURI_JIT=0` turns off the JIT
compiler, and each page then takes about twice as much CPU time. Only use it on
small servers with few users.

You can also lower `web.workers`. Each web worker uses about 20 MB when idle,
and more under load.
