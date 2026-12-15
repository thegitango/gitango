# Gitango

A home for your Git repositories that you run yourself.

Gitango is under construction. So far it starts, keeps its database up to
date, does background work and serves its first pages. You can't push to it
yet. Accounts come next, and repositories after that.

## Try it

You need [Zuri](https://github.com/zuri-lang/zuri) 0.1 and Git 2.40 or
newer.

```sh
zuri restore
zuri run . serve
```

Then open <http://localhost:3000>. Everything Gitango keeps goes in a `data`
folder right here, and it uses SQLite unless you give it another database.

While you're changing Gitango itself, add `--set dev=true` and it picks up
edited templates and styles without a restart.

## Running it for other people

* [Installing and running](docs/admin/running.md)
* [Every setting](docs/admin/settings.md)
* [Choosing a database](docs/admin/databases.md)
* [HTTPS](docs/admin/https.md)
* [Health and logs](docs/admin/health.md)

## Working on it

```sh
zuri test
```

That uses SQLite. To run the same tests on other databases as well, name
some servers. Each test makes its own database there and removes it
afterwards.

```sh
export GITANGO_TEST_DATABASES="postgresql://user:password@localhost:5432,mysql://root:password@localhost:3306"
```

A commit message is a single line of lowercase words, 80 characters at the
most. Run `zuri run tools/commit_message.zu --install` once and Git checks
it for you.

| Folder | What's in it |
| --- | --- |
| `app` | The program |
| `templates`, `assets` | Pages, styles and scripts |
| `migrations` | Changes to the database, in order |
| `packages` | Libraries that could stand on their own |
| `tests` | One file for each part |
| `docs` | Guides for the people who run it |

## License

MIT
