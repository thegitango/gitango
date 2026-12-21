# Security overview

Each repository has a **Security** page that sums up what it has: a security policy, advisories,
private reports and open alerts. Organizations have a security overview with the alerts of all
their repositories in one place, and the tools that each repository uses.

## The Security page of a repository

Open **Security** in the sidebar of a repository. Everyone who can see the repository finds:

| Part | What it shows |
| --- | --- |
| Security policy | Whether the repository has a [policy](security-advisories.md#security-policy) |
| Advisories | How many [advisories](security-advisories.md) were published. Administrators also see the reports that wait for them, and the drafts. |
| Private reports | Whether people can [report a problem privately](security-advisories.md#private-reports), with a button to do it |

People with write access also see the open alerts:

| Part | What it shows |
| --- | --- |
| Secrets | Open alerts about [passwords, tokens and keys](secrets.md), and whether pushes with them are stopped |
| Package alerts | Open alerts about [packages with known problems](dependencies.md), with the critical and high ones |
| Code alerts | Open problems that [code scanners](code-scanning.md) found in the default branch, or that no scanner has sent results yet |

Administrators see all secrets. Others with write access see the ones they pushed themselves, as
on the [list of secrets](secrets.md#alerts).

## The security overview of an organization

Open the organization and select **Security** in the sidebar. Owners see all repositories of the
organization. Other members see the repositories that they can write to, and only the secrets
that they pushed themselves where they aren't administrators. Private reports are counted for the
repositories that they administer.

The overview starts with the number of open alerts of each kind and how many repositories have
any. **Tools in use** shows how many repositories look for secrets, stop pushes with them, get
alerts about packages, have results from a code scanner and take private reports.

The table lists the repositories with the most urgent ones first: secrets and critical problems,
then high ones, then the rest. Find a repository by name, or show only the ones that:

* Have open alerts
* Don't look for secrets
* Don't get package alerts
* Have no results from a code scanner

Select a number to open the alerts of that repository.

### All alerts of the organization

**Secrets**, **Package alerts** and **Code alerts** below the overview list the alerts of all
repositories together, with the name of the repository beside each one. Filter them by state,
repository and, depending on the kind, by type, severity, package type, tool or a word. Code
alerts are the ones in the default branch of each repository.

## Settings for many repositories

Security settings come in three levels. A repository uses the settings of its organization unless
it has its own, and an organization uses the ones of the server.

| Level | Where |
| --- | --- |
| Server | **Administration > Security**, for administrators |
| Organization | **Settings > Security** of the organization, for owners |
| Repository | **Settings > Security** of the repository, for administrators |

New repositories of an organization start with the settings of the organization, and change when
the organization changes them. Only the settings that a repository chooses for itself stay as
they are.

To make sure that every repository uses the same settings, select **Use these settings
everywhere**. The levels below then can't change them, and the settings that they had chosen for
themselves no longer count. An administrator of the server can do the same for all
organizations.

Forks don't get package alerts unless someone turns them on for the fork, because the original
repository already has them.

## Webhooks

The event `security_and_analysis` tells a [webhook](webhooks.md) when secret scanning or push
protection is turned on or off for a repository. It's also sent when the change comes from the
settings of the organization or of the server, once for each repository that it changes. The
payload has the tools before the change in `changes.from.security_and_analysis` and the new ones
in `repository.security_and_analysis`.

## Use the API

These endpoints of the [API](api.md) list the alerts of all repositories of an organization,
with the repository in each alert. They show the same alerts as the pages.

| Endpoint | Alerts |
| --- | --- |
| `GET /orgs/{org}/secret-scanning/alerts` | Secrets |
| `GET /orgs/{org}/dependabot/alerts` | Packages with known problems |
| `GET /orgs/{org}/code-scanning/alerts` | Problems in the code of the default branches |

Administrators get the field `security_and_analysis` with `GET /repos/{owner}/{repo}`, and can
turn tools on or off with `PATCH /repos/{owner}/{repo}`:

```json
{
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "disabled" }
  }
}
```

Tools that Gitango doesn't have, such as `advanced_security`, are ignored. All settings are also
in `GET` and `PATCH /repos/{owner}/{repo}/security-settings`, and the same for organizations and
the server.
