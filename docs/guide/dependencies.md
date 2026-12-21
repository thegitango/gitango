# Vulnerable packages

Most projects use packages that other people write, and some versions of them have known
security problems. Gitango reads the files that list your packages, compares them with these
problems every day, and tells you which version fixes them.

This is on for all repositories until you [turn it off](#settings). Forks have to turn it on.

## Alerts

Go to **Security > Package alerts** in the repository. You need write access. Each alert
shows the package, the file that has it, how bad the problem is and the first version with a
fix.

Administrators of the repository get a [notification](notifications.md) and an email about new
ones.

To fix a problem, update the package and push the new file to the default branch. The alert
closes by itself. For example, with npm:

```sh
npm install left@1.2.0
git commit --all --message "Update left"
git push
```

Many packages aren't in your own list. Another package needs them, and the alert says
**Indirect**. Update the one that needs it, or ask your package manager for the newer version:
`npm audit fix`, `cargo update`, `bundle update` and `composer update` do this.

If you don't have to fix it, dismiss the alert and say why. It stays closed for this problem,
and you can reopen it at any time. An alert about the same package and another problem is a new
one.

## Check pull requests

If a pull request adds a package or changes its version, Gitango adds the check
**Dependencies**. It fails if the new version has a known problem, and lists the problems. What
was in the branch before doesn't count.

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

Commit the file with the exact versions. A range such as `^1.0.0` doesn't say which version you
use, so Gitango can't tell whether it has a problem. A file with ranges still counts if it names
one version, such as `left==1.1.0` in `requirements.txt`.

For an action that you pin to a commit, write the version behind it:

```yaml
- uses: actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8 # v5.0.0
```

Gitango reads these files in the default branch, in all folders except `vendor`,
`node_modules` and others with downloaded packages. Zuri packages are listed, but there are no
known problems for them yet.

If a file has a mistake, **Insights > Dependencies** shows what's wrong. Until it's fixed, the
packages from before stay in the list.

## List all packages

**Insights > Dependencies** shows every package of the repository, its version and which file it
comes from. Everyone who can see the repository can open it.

Select **Export as SPDX** to download the list as a software bill of materials. Customers and
auditors often ask for one. The file uses the format SPDX 2.3.

## Look up a problem

The page **Advisories** of your Gitango server, at `/advisories`, lists the known problems of all
packages that repositories on the server use. Search for a package, a CVE number or a word, and
choose how severe the problem is.

The list also has the [advisories](security-advisories.md) that repositories on this server
publish about their own packages. Their codes start with `TANGO-`, and they link to the
repository.

The severity comes from the CVSS score of the advisory:

| Severity | Score |
| --- | --- |
| Critical | 9.0 to 10 |
| High | 7.0 to 8.9 |
| Medium | 4.0 to 6.9 |
| Low | 0.1 to 3.9 |

Packages that steal data or do other harm on purpose are listed as malware. Remove these right
away, and replace every password and token that was on the computers where they were installed.

The advisories come from [OSV](https://osv.dev), which collects them from GitHub and the
projects themselves. Your administrator
[decides where they are downloaded from](../admin/advisories.md).

## Settings

Turn **Look for vulnerable packages** on or off in **Settings > Security** of a repository or an
organization. A repository uses the setting of its organization unless it has its own, and an
organization the one of the server.

If you turn it off, the alerts stay in the list, but Gitango doesn't update them anymore.

## Use the API

List and dismiss alerts, export the packages and compare the ones of two commits with the
[API](api.md). The alerts of all repositories of an organization are in
[one list](security-overview.md#use-the-api). [Webhooks](webhooks.md#events) can tell another
program about new alerts with the event `dependabot_alert`.
