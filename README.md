# Gitango

Self hosted Git repositories, code review and CI.

Gitango is in development. You can host repositories, push and clone over HTTPS
and SSH, browse and edit code in the browser, compare changes and publish
releases. Every repository has a wiki, and snippets share code and notes with a
link. Organizations and teams share repositories. Issues have labels, milestones, templates, child issues and
notifications, discussions have answers and votes, and projects plan the work on
tables, boards and roadmaps. Pull requests have
reviews, rules, conflict resolution and a merge queue. Workflows test and deploy
your code on your own runners, with actions written in Zuri. Other tools can
connect with webhooks, the REST API and OAuth.

## Getting started

You need [Zuri](https://zurilang.org) 0.1 and Git 2.40 or newer.

```sh
zuri restore
zuri run . serve
```

Open <http://localhost:3000> and create your administrator account.

By default, Gitango uses SQLite and stores everything in a `data` folder in
the current directory. See [Configuration](docs/admin/settings.md) to change
this.

## Moving from GitHub

Import your repository with its issues, pull requests and releases, or push it
as it is. Its workflows, code owners, issue and pull request templates and
language settings work without changes. See
[Move from GitHub](docs/guide/move-from-github.md).

## Documentation

For administrators:

* [Installation](docs/admin/running.md)
* [Configuration](docs/admin/settings.md)
* [Databases](docs/admin/databases.md)
* [File storage](docs/admin/storage.md)
* [Backups](docs/admin/backup.md)
* [HTTPS](docs/admin/https.md)
* [Git over SSH](docs/admin/ssh.md)
* [Several nodes](docs/admin/nodes.md)
* [Email](docs/admin/mail.md)
* [Managing users](docs/admin/users.md)
* [Company sign in](docs/admin/sign-in.md)
* [Managing organizations](docs/admin/organizations.md)
* [Managing repositories](docs/admin/repositories.md)
* [Actions for the server](docs/admin/actions.md)
* [Pages for the server](docs/admin/pages.md)
* [Package advisories](docs/admin/advisories.md)
* [Webhooks for the server](docs/admin/webhooks.md)
* [OAuth apps](docs/admin/apps.md)
* [Server settings on the website](docs/admin/console.md)
* [Monitoring](docs/admin/health.md)

For users:

* [Move from GitHub](docs/guide/move-from-github.md)
* [Import a repository](docs/guide/import.md)
* [Clone and push](docs/guide/git.md)
* [Your account](docs/guide/account.md)
* [Home page and activity](docs/guide/activity.md)
* [Repositories](docs/guide/repositories.md)
* [Organizations](docs/guide/organizations.md)
* [Browse and edit code](docs/guide/code.md)
* [Commits, branches and tags](docs/guide/history.md)
* [Insights](docs/guide/insights.md)
* [Search](docs/guide/search.md)
* [Releases](docs/guide/releases.md)
* [Wikis](docs/guide/wikis.md)
* [Mirrors](docs/guide/mirrors.md)
* [Snippets](docs/guide/snippets.md)
* [Projects](docs/guide/projects.md)
* [Issues](docs/guide/issues.md)
* [Discussions](docs/guide/discussions.md)
* [Pull requests](docs/guide/pull-requests.md)
* [Reviews](docs/guide/reviews.md)
* [Rules](docs/guide/rules.md)
* [Secrets in repositories](docs/guide/secrets.md)
* [Vulnerable packages](docs/guide/dependencies.md)
* [Code scanning](docs/guide/code-scanning.md)
* [Security advisories](docs/guide/security-advisories.md)
* [Security overview](docs/guide/security-overview.md)
* [Settings file](docs/guide/settings-file.md)
* [Actions](docs/guide/actions.md)
* [Workflow syntax](docs/guide/workflow-syntax.md)
* [Write an action](docs/guide/write-an-action.md)
* [Secrets and variables](docs/guide/actions-secrets.md)
* [Environments and deployments](docs/guide/deployments.md)
* [Runners](docs/guide/runners.md)
* [Pages](docs/guide/pages.md)
* [Notifications](docs/guide/notifications.md)
* [Large files](docs/guide/large-files.md)
* [Packages](docs/guide/packages.md)
* [Webhooks](docs/guide/webhooks.md)
* [Apps and sign in](docs/guide/apps.md)
* [Access tokens and the API](docs/guide/api.md)

## Development

Run Gitango with `--set dev=true` to reload templates and styles as you edit
them.

Run the tests with:

```sh
zuri test
```

Tests use SQLite by default. To test other databases, list them in
`GITANGO_TEST_DATABASES`: `sqlite`, and your servers. Each test creates its own
database and drops it when it's done.

```sh
export GITANGO_TEST_DATABASES="sqlite,postgresql://user:password@localhost:5432,mysql://root:password@localhost:3306"
```

The suite finishes sooner with one run for each database, side by side, and a few
files at once in each:

```sh
GITANGO_TEST_DATABASES=sqlite zuri test --jobs 2 &
GITANGO_TEST_DATABASES=postgresql://user:password@localhost:5432 zuri test --jobs 2 &
wait
```

The test that visits every route as each kind of person is in eleven parts, which
finish together when they all run at once:

```sh
zuri test -m 'access*.test.zu' --jobs 11
```

The tests for jobs in containers run if Docker has the images `alpine:latest` and
`gitango/ubuntu:24.04`. The runner builds the second one for its first job. Set
`GITANGO_TEST_IMAGE` to use another image with Git, Node.js and Python.

The tests for LDAP directories run an OpenLDAP server in Docker. Build its image
first, or they're skipped:

```sh
docker build -t gitango-test-ldap tests/_support/ldap
```

The tests for files in a bucket run SeaweedFS in Docker. Pull its image first, or
they're skipped:

```sh
docker pull chrislusf/seaweedfs:4.56
```

One test pushes and pulls images with Docker. Docker Desktop needs the image
`node:24-alpine` for it. Without Docker or that image, the test is skipped.

On macOS, the tests for Zuri actions in containers also need Zuri for Linux. Set
`GITANGO_TEST_ZURI` to a folder with its release archives, such as
`zuri-0.1.0-aarch64-unknown-linux-gnu.tar.gz` and the one for `musl`. Without them,
these tests are skipped.

The packages have their own tests. Run `zuri test` in the folder of a package, such as
`packages/tango`.

The examples in the API reference come from the tests. After you add or change
an endpoint, update them with:

```sh
GITANGO_API_EXAMPLES=tmp/examples.jsonl zuri test
zuri run tools/api_examples.zu tmp/examples.jsonl
```

Commit messages are a single line of lowercase words, up to 80 characters.
Run `zuri run tools/commit_message.zu --install` to check this automatically
when you commit.

| Folder | Contents |
| --- | --- |
| `app` | Application code |
| `templates`, `assets` | HTML templates, styles and scripts |
| `migrations` | Database migrations |
| `packages` | Standalone packages |
| `tests` | Tests |
| `docs` | Documentation |

## License

MIT
