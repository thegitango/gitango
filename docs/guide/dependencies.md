# Vulnerable packages

Gitango reads the manifest and lock files in your repository, checks the packages in them for
known vulnerabilities, and shows you which version fixes them.

This is on for all repositories until you [turn it off](#settings). Forks have to turn it on.

## Alerts

Go to **Security > Package alerts** in the repository. You need write access. Each alert
shows the package, the file that has it, the severity and the first fixed
version.

Administrators of the repository get a [notification](notifications.md) and an email about new
ones.

To fix a vulnerability, update the package and push the changed file to the default branch, or
[let Gitango open a pull request](#pull-requests-with-fixes). The alert then closes automatically. For example, with npm:

```sh
npm install left@1.2.0
git commit --all --message "Update left"
git push
```

If the alert says **Indirect**, the package is a dependency of another package. Update that
package, or use your package manager to update the indirect one, for example with
`npm audit fix`, `cargo update`, `bundle update` or `composer update`.

If the vulnerability doesn't affect you, dismiss the alert and select a reason. You can reopen it
at any time. A different vulnerability in the same package raises a new alert.

## Pull requests with fixes

Gitango can update a vulnerable package for you and open a pull request with the change.

* **For one alert:** open it and select **Create pull request**. You need write access.
* **For all alerts:** turn on **Open pull requests with fixes** in **Settings > Security**. It's off
  by default.

Each pull request updates one package in one folder, and lists the vulnerabilities that it fixes. At
most 10 are open in a repository at the same time, the most severe ones first.

* If the changed files get newer in the default branch, Gitango updates the pull request.
* If you add a commit, Gitango leaves the pull request to you.
* If you close it, Gitango doesn't suggest that version again.
* If the alert closes in another way, Gitango closes the pull request.

Gitango only updates packages with a known vulnerability. It doesn't open pull requests for every
new version.

### What you need

Gitango changes workflows, `action.yml`, `requirements.txt`, `pom.xml` and `*.versions.toml` itself.
For the other files, a [runner](runners.md) with Docker starts the package manager in a container:

| Files | Image |
| --- | --- |
| `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml` | `node:22-bookworm` |
| `poetry.lock`, `uv.lock`, `pdm.lock`, `Pipfile.lock` | `python`, with the version from your project |
| `requirements.txt` with hashes | `python:3.13-bookworm` |
| `go.mod` | `golang:1-bookworm` |
| `Cargo.lock` | `rust:1-bookworm` |
| `composer.lock` | `composer:2` |
| `Gemfile.lock`, `gems.locked` | `ruby:3-bookworm` |
| `gradle.lockfile` | `gradle:8-jdk17` |
| `project.lock` | The image of the runner for `ubuntu-latest` |

The runner needs the label `ubuntu-latest` and can't use `--host` for Zuri packages. The repository
needs Actions. The runs are listed
under **Actions** with the name **Package updates**.

The package manager first looks for a version that your ranges allow. If there is none, Gitango
raises the range in the manifest too. If that doesn't work either, for example because another
package needs the old version, the alert shows the reason. Go modules that are copied to a `vendor`
folder can't be updated this way.

### Private packages

Package managers can install packages from this server that are public or linked to the repository.
For another private package, its administrator has to add your repository under **Settings > Access >
Workflows** of the [package](packages.md#let-workflows-read-a-package).

For registries on other servers, add their passwords under **Private registries** in **Settings >
Security** of the repository or the organization. Without a username, the password is sent as a token. Zuri only
sends passwords over HTTPS.

These passwords are separate from the [secrets of workflows](actions-secrets.md). No other job gets
them, and an update only gets the ones for its own type of packages.

### What the jobs can do

A package manager can run code from your repository and from the packages that it reads, so its job
gets as little as possible:

* no secrets of workflows, and a token that can only read this repository and its packages
* no access to Docker on the machine of the runner, whatever its settings say
* no install scripts, where the package manager has an option for that

The job can't push. It returns the lock file, and Gitango checks it before the commit: no other file
changes, the vulnerable version is gone, and no package comes from a server that the old file
doesn't have.

Workflows that run for the pull request get no secrets, and their token can only read, as for pull
requests from forks. This ends when someone else adds a commit.

Look at the changes before you merge, as for any other pull request.

## Check pull requests

If a pull request adds a package or changes its version, Gitango adds the check
**Dependencies**. It fails if the new version has a known vulnerability, and lists them. Packages
that were already in the base branch don't count.

The check doesn't stop anyone from merging. To make sure that it's successful first,
[require the status check](rules.md#status-checks) `Dependencies` in a ruleset. It then also runs
for pull requests that don't change any packages, and in the merge queue.

## Supported files

| Packages | Exact versions | Ranges |
| --- | --- | --- |
| npm | `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml` | `package.json` |
| PyPI | `poetry.lock`, `uv.lock`, `pdm.lock`, `Pipfile.lock` | `pyproject.toml`, `Pipfile`, `requirements.txt` |
| Go | `go.mod` | |
| Cargo | `Cargo.lock` | `Cargo.toml` |
| Composer | `composer.lock` | `composer.json` |
| RubyGems | `Gemfile.lock`, `gems.locked` | `Gemfile`, `gems.rb` |
| Maven and Gradle | `gradle.lockfile` | `pom.xml`, `*.versions.toml` |
| Actions | | Workflows, `action.yml` |
| Zuri | `project.lock` | `project.toml` |

Commit the file with the exact versions. A range such as `^1.0.0` doesn't show which version you
use, so Gitango can't tell whether it's vulnerable. A file with ranges still works if it names
one exact version, such as `left==1.1.0` in `requirements.txt`.

For an action that you pin to a commit, write the version behind it:

```yaml
- uses: actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8 # v5.0.0
```

Gitango reads these files in the default branch, in all folders except `vendor`,
`node_modules` and others with downloaded packages. Zuri packages are listed, but there are no
advisories for them yet.

If a file has an error, **Insights > Dependencies** shows it. Until it's fixed, the list keeps the
packages from the last valid version of the file.

## List all packages

**Insights > Dependencies** shows every package of the repository, its version and which file it
comes from. Everyone who can see the repository can open it.

Select **Export SPDX** to download the list as a software bill of materials (SBOM) in the format
SPDX 2.3.

## Browse advisories

The page **Advisories** of your Gitango server, at `/advisories`, lists the known
vulnerabilities in packages of the kinds that repositories on the server use. Search for a
package, a CVE ID or a word, and filter by severity.

The list also has the [advisories](security-advisories.md) that repositories on this server
publish about their own packages. Their codes start with `TANGO-`, and they link to the
repository.

The severity comes from the CVSS score of the advisory:

| Severity | Score |
| --- | --- |
| Critical | 9.0 to 10 |
| High | 7.0 to 8.9 |
| Moderate | 4.0 to 6.9 |
| Low | 0.1 to 3.9 |

Malicious packages are listed as malware. Remove them immediately, and replace all passwords and
tokens on the computers where they were installed.

The advisories come from [OSV](https://osv.dev), which collects them from GitHub and the
projects themselves. Your administrator
[decides where they are downloaded from](../admin/advisories.md).

## Settings

Turn **Check for vulnerable packages** on or off in **Settings > Security** of a repository or an
organization. A repository uses the setting of its organization unless it has its own, and an
organization the one of the server.

If you turn it off, the alerts stay in the list, but Gitango doesn't update them anymore.

**Open pull requests with fixes** works the same way, and needs the alerts. If you turn it off, open
pull requests stay open.

## Use the API

List and dismiss alerts, create the pull request that fixes one, export the packages and compare the ones of two commits with the
[API](api.md). The alerts of all repositories of an organization are in
[one list](security-overview.md#use-the-api). [Webhooks](webhooks.md#events) can notify other
services about new alerts with the event `dependabot_alert`.
