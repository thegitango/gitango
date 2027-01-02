# Gitango

Self hosted Git repositories built to replace GitHub, Bitbucket and GitLab.

* **Repositories** over HTTPS and SSH, with a web editor, wikis, snippets, releases
  and mirrors
* **Pull requests** with reviews, code owners, branch rules, conflict resolution
  and a merge queue
* **Actions** that run GitHub workflows on your own runners, with actions written
  in Zuri
* **Issues, discussions and projects** with templates, milestones, boards and
  roadmaps
* **Packages and Pages** for container images, npm, PyPI, Maven and Zuri packages,
  and static websites
* **Security** with secret scanning, alerts and pull requests for vulnerable
  packages, code scanning and advisories
* **Teams and sign in** with organizations, passkeys, OpenID Connect and LDAP
* **Integrations** through webhooks, a REST API and OAuth apps

## Getting started

Gitango is a single file. You only need Git 2.40 or newer:

```sh
curl -fLo gitango "https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-$(uname -m)-unknown-linux-gnu"
chmod +x gitango
./gitango serve
```

This is the download for Linux. [Installation](docs/admin/install.md#download) lists the
other systems, the image for Docker and how to build Gitango from source.

Open <http://localhost:3000> and create your administrator account. See
[Installation](docs/admin/install.md) to push your first repository and to set
up a server for your team.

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

* [Installation](docs/admin/install.md)
* [Running Gitango](docs/admin/running.md)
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
* [Audit log streams](docs/admin/audit-streams.md)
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

You need [Zuri](https://zurilang.org) 0.1.3 or newer. Start Gitango from a clone of this
repository:

```sh
zuri restore
zuri run . serve --set dev=true
```

With `dev=true`, templates and styles reload as you edit them.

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

To finish sooner, test each database in its own run and run several files at once:

```sh
GITANGO_TEST_DATABASES=sqlite zuri test --jobs 2 &
GITANGO_TEST_DATABASES=postgresql://user:password@localhost:5432 zuri test --jobs 2 &
wait
```

The access tests visit every route with each access level. Run their files at the
same time:

```sh
zuri test -m 'access*.test.zu' --jobs 8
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
`zuri-0.1.3-aarch64-unknown-linux-gnu.tar.gz` and the one for `musl`. Without them,
these tests are skipped.

The packages have their own tests. Run `zuri test` in the folder of a package, such as
`packages/tango`.

The examples in the API reference come from the tests. After you add or change
an endpoint, update them with:

```sh
GITANGO_API_EXAMPLES=tmp/examples.jsonl zuri test
zuri run tools/api_examples.zu tmp/examples.jsonl
```

Commit messages are a single line of lowercase words, up to 80 characters. Add `[skip ci]`
at the end if a change doesn't need tests, such as a typo in this file. Never tag such a commit,
because its release wouldn't be built.
Run `zuri run tools/commit_message.zu --install` to check this automatically
when you commit.

### Workflows

Gitango tests and builds itself with its own [Actions](docs/guide/actions.md):

| File | What it does |
| --- | --- |
| `.tango/workflows/test.yml` | Tests the packages, and Gitango with SQLite, PostgreSQL, MySQL and MariaDB. It runs for pull requests and every night. Pushes to `main` only use SQLite. |
| `.tango/workflows/release.yml` | Builds a version when its tag is pushed. See [Publish a version](#publish-a-version). |
| `.tango/actions/draft-release` | The action that creates the draft of a release. It's written in Zuri. |
| `.tango/settings.yml` | The [settings](docs/guide/settings-file.md) of the repository: labels, merging, rules and environments. |

They need a [runner](docs/guide/runners.md) with Docker and at least 4 GB of memory for each
job. Tests that start containers themselves are skipped there, so run them on your computer.

The history contains three made-up tokens from tests. When you push it to a new repository on
Gitango, [allow them](docs/guide/secrets.md#push-it-anyway) once.

| Folder | Contents |
| --- | --- |
| `app` | Application code |
| `.tango` | Workflows and settings of this repository |
| `templates`, `assets` | HTML templates, styles and scripts |
| `migrations` | Database migrations |
| `packages` | Standalone packages |
| `deploy` | The systemd service, the Dockerfile and the Compose file |
| `tests` | Tests |
| `docs` | Documentation |

## Publish a version

Zuri has to be published first, because `zuri bundle` downloads it for each system.

1. Change the version in `project.toml`, `app/version.zu`, `deploy/compose.yaml`,
   `docs/admin/install.md` and this file, and describe it in `CHANGELOG.md`. The tests check that they match.
2. Go to **Actions > Tests**, run the workflow for `main` and wait until it passes. This tests all four
   databases. The release doesn't run the tests again.
3. Create the tag and push it to [gitango/gitango](https://gitango.dev/gitango/gitango). You need
   admin access:

   ```sh
   git tag -a v0.1.0 -m "Gitango 0.1.0"
   git push origin v0.1.0
   ```

   The workflow **Release** builds the programs and creates a draft release with
   the notes from `CHANGELOG.md`.
4. Download the two files for macOS from the draft, and sign and notarize them. Create their
   checksums again with `shasum -a 256`, and replace the four files in the draft.
5. Publish the release. The download links on the website and in the guides point to its files, so they
   work from then on.

### Docker image

The workflow also builds the image and pushes it to a registry if you set these in
**Settings > Secrets and variables**:

| Name | Kind | Value |
| --- | --- | --- |
| `IMAGE` | Variable | Name of the image, such as `gitango.dev/gitango/gitango` |
| `IMAGE_USER` | Variable | Username for the registry. Not needed for the registry of your own Gitango. |
| `IMAGE_PASSWORD` | Secret | Password or token for the registry. Not needed for the registry of your own Gitango. |

This job needs a runner with the label `docker` that can [use Docker](docs/guide/runners.md#use-docker-in-jobs).

### Build it yourself

To build the programs without a runner:

```sh
zuri restore
zuri bundle --format exe --output dist/release \
  --target x86_64-unknown-linux-gnu --target aarch64-unknown-linux-gnu \
  --target x86_64-unknown-linux-musl --target aarch64-unknown-linux-musl \
  --target x86_64-apple-darwin --target aarch64-apple-darwin
cp deploy/gitango.service deploy/compose.yaml dist/release
cd dist/release
for file in gitango-*; do shasum -a 256 "$file" > "$file.sha256"; done
```

And the image for both processors:

```sh
zuri bundle --format dir --target x86_64-unknown-linux-musl --target aarch64-unknown-linux-musl
docker buildx build --platform linux/amd64,linux/arm64 -f deploy/Dockerfile \
  -t gitango.dev/gitango/gitango:0.1.0 --push .
```

## License

[MIT](LICENSE). See [NOTICE.md](NOTICE.md) for the licenses of other projects in Gitango.
