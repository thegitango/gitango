# Release notes

## 0.1.0

This is the first release of Gitango: self hosted Git repositories, built to replace GitHub,
Bitbucket and GitLab. To install it, see [Installation](docs/admin/install.md).

### What's in it

* **Repositories:** Git over HTTPS and SSH, Git LFS, forks, a web editor, code search, wikis,
  snippets, releases and mirrors.
* **Pull requests:** reviews, suggested changes, code owners, rulesets, conflict resolution on
  the website and a merge queue.
* **Issues, discussions and projects:** templates, labels, milestones, boards and roadmaps.
* **Actions:** runs GitHub workflows on your own Linux and macOS machines, in Docker containers
  or directly on the machine. You can write your own actions in Zuri.
* **Packages:** container images, npm, PyPI, Maven and Zuri.
* **Pages:** static websites from your repositories, also on your own domains.
* **Security:** alerts for secrets and vulnerable packages, pull requests that update vulnerable
  packages, blocked pushes with secrets, code scanning results from other tools, and advisories.
* **Sign in:** passkeys, two factor authentication, OpenID Connect and LDAP. Your identity
  provider can manage accounts with SCIM, and its groups can decide who is in a team.
  Organizations can limit access to their own networks.
* **Integrations:** webhooks, a REST API and OAuth apps.
* **Administration:** automatic HTTPS certificates, backups, an audit log that
  can be sent to Splunk, syslog and S3, metrics, S3 storage and several nodes behind a load
  balancer.
* **Public pages:** a landing page, downloads and a comparison with other products, for a public
  website about Gitango. They're off by default.

### Requirements

* Linux or macOS, on x86-64 or ARM64
* Git 2.40 or newer
* 2 GB of memory for a small team
* Optional: PostgreSQL 12, MySQL 8.0 or MariaDB 10.5, or newer. SQLite is built in.

### Coming from another server

* **From GitHub**, the importer copies code, issues, pull requests, reviews, releases and the wiki.
  Most repositories and their workflows work without changes. See
  [Move from GitHub](docs/guide/move-from-github.md).
* **From GitLab**, it copies code, issues, merge requests, approvals, releases and the wiki.
* **From Bitbucket Cloud and Data Center**, it copies code and pull requests with their comments
  and approvals.
* **From any other Git server**, it copies branches, tags and the history. See
  [Import a repository](docs/guide/import.md).

### Known limits

* Neither the server nor the runner works on Windows, so jobs with `runs-on: windows-latest`
  don't run.
* Pull requests that update packages are only for known vulnerabilities, not for every new version.
* The steps `init` and `analyze` of `github/codeql-action` aren't supported. You can upload the
  results of CodeQL and other scanners.
