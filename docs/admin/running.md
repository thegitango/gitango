# Installing and running

## What you need

* Zuri 0.1
* Git 2.40 or newer
* A disk with room for your repositories

That's all. A database server is optional, and [Choosing a
database](databases.md) helps you decide.

## Starting it

In these guides, `gitango` is short for `zuri run /path/to/gitango`.

```sh
gitango serve
```

This runs the website and the background work together. It listens on
`127.0.0.1:3000`, so only the machine itself can reach it until you change
that.

Put your settings in a file called `gitango.toml` in the folder you start
Gitango from:

```toml
name = "Acme Git"
url = "https://git.example.com"
data = "/var/lib/gitango"

[web]
host = "0.0.0.0"
```

If you keep the file somewhere else, point to it with `--config
/etc/gitango.toml`. [Every setting](settings.md) explains the rest.

Before you open it up to others, check that everything is in place:

```console
$ gitango admin health
ok       database: SQLite 3.53.2
ok       data folder: /var/lib/gitango
ok       git: 2.54.0
```

## What's in the data folder

Repositories, uploaded files and, with SQLite, the database. Run Gitango as
a user of its own that can write here, and don't let other users read it.

The `assets` folder in it only holds the website's styles and scripts. Gitango
makes it again when it starts, so there's no need to back it up.

To make a backup, stop Gitango and copy the folder. If your database is on
a server, back that up at the same moment.

## Stopping and updating

Press Ctrl+C or send it a `TERM` signal. It stops taking new connections,
gives uploads and downloads 30 seconds to finish, and then exits.

To update, stop it, put the new version in place and start it again. It
brings the database up to date by itself, before anybody can connect. If
you'd rather do that at a moment you choose, run `gitango admin migrate`.

## Website and background work apart

`gitango serve` is enough for most teams. If background work ever slows the
website down, run them as two programs with the same settings:

```sh
gitango web
gitango worker
```

Both need the same data folder and the same database.

## Keeping memory down

Set this in the environment before Gitango starts:

```sh
export ZURI_GC_NURSERY_MB=4
```

Without it, a 3 GB upload took Gitango to about 450 MB in our tests. With
it, the same upload stayed around 400 MB and was just as fast.
