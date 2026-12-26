# Code scanning

Code scanners such as Semgrep, ESLint and Bandit find bugs and vulnerabilities in your code. Run
one in a workflow and send its results to Gitango. Each problem becomes an alert that your team
can fix or dismiss, and pull requests get a check that fails when they add new problems.

Gitango doesn't scan code itself. It reads results in the SARIF 2.1.0 format, which most scanners
support.

## Send results from a workflow

Add a workflow that runs the scanner and sends its file with the action `gitango/upload-scan`.
The job needs the permission `security-events: write`:

```yaml
name: Code scanning
on:
  push:
    branches: [main]
  pull_request:
  schedule:
    - cron: '30 4 * * 1'

permissions:
  contents: read
  security-events: write

jobs:
  semgrep:
    runs-on: ubuntu-latest
    container: semgrep/semgrep
    steps:
      - uses: actions/checkout@v4
      - run: semgrep scan --config p/default --sarif --output semgrep.sarif
      - uses: gitango/upload-scan@v1
        with:
          path: semgrep.sarif
```

Run it for pushes to the default branch, so that the alerts stay current, and for pull requests,
so that they get a [check](#check-pull-requests). The weekly run finds problems with rules
that were added to the scanner since the last push.

The action is built into the runner. It has these inputs:

| Input | Default | What it does |
| --- | --- | --- |
| `path` | | The SARIF file, or a folder. All `.sarif` files in a folder are sent together. |
| `category` | The workflow, the job and its matrix values | Tells scans of the same tool apart, such as `frontend` and `backend`. A new scan replaces the last one with the same tool and category. |
| `ref` | The branch or pull request of the run | Such as `refs/heads/main` or `refs/pull/7/merge` |
| `sha` | The commit in the workspace | The commit that was scanned |
| `token` | `${{ tango.token }}` | The token that sends the results |
| `wait` | `true` | Waits up to 2 minutes until Gitango has read the results, and fails if they aren't valid |

The output `sarif-id` is the ID of the upload in the [API](#use-the-api).

Most scanners write SARIF with an option:

| Scanner | Languages | Command |
| --- | --- | --- |
| [Semgrep](https://semgrep.dev) | Many | `semgrep scan --sarif --output results.sarif` |
| [ESLint](https://eslint.org) | JavaScript, TypeScript | `eslint . --format @microsoft/eslint-formatter-sarif --output-file results.sarif` |
| [Bandit](https://bandit.readthedocs.io) | Python | `bandit -r . -f sarif -o results.sarif` |
| [gosec](https://github.com/securego/gosec) | Go | `gosec -fmt sarif -out results.sarif ./...` |
| [Brakeman](https://brakemanscanner.org) | Ruby on Rails | `brakeman -f sarif -o results.sarif` |
| [Hadolint](https://github.com/hadolint/hadolint) | Dockerfiles | `hadolint -f sarif Dockerfile > results.sarif` |
| [Trivy](https://trivy.dev) | Containers, configuration | `trivy fs --format sarif --output results.sarif .` |

ESLint needs the package `@microsoft/eslint-formatter-sarif`, and Bandit is installed with
`pip install "bandit[sarif]"`.

Pull requests from forks can send results too, but only for their own pull request.

## Alerts

Go to **Security > Code alerts** in the repository. You need write access. The list shows the
problems in the default branch, with the most severe ones first. Choose another branch or a pull
request to see its results, or filter by severity, tool and text.

An alert shows the code with the problem, the message of the scanner, the help text of its
rule and the branches where it was found.

When the latest scan of the default branch no longer finds a problem, its alert is automatically
closed as fixed. A problem that moves to another line stays the same alert. Gitango recognizes it
by the fingerprint that the scanner sends, or by the code of the line.

If a problem doesn't need a fix, dismiss the alert and select a reason. This applies to all
branches, and you can reopen the alert at any time.

Administrators of the repository get a [notification](notifications.md) and an email about new
alerts in the default branch.

### Severity

Gitango uses the security score of a rule if the scanner sends one, and the level of the result
otherwise:

| Severity | Security score | Level |
| --- | --- | --- |
| Critical | 9.0 to 10 | |
| High | 7.0 to 8.9 | `error` |
| Moderate | 4.0 to 6.9 | `warning` |
| Low | 0.1 to 3.9 | `note` |
| Information | | `none` |

## Check pull requests

When a workflow sends results for a pull request, Gitango adds a check for each tool, such as
**Code scanning / Semgrep**. It lists the problems that the pull request adds, with a note on
each line in **Files changed**.

Problems that the base branch already has don't count. If the base branch was never scanned, or
had the problem before and fixed it, only problems on lines that the pull request changes count.

The check fails for new problems that are high or critical. To change this, go to
**Settings > Security** and choose under **Pull request checks fail for new**. Organizations and
the server can set it for all their repositories.

If the base branch has results of a category that the pull request doesn't, the check is neutral
and names the missing one. This happens when a job of the workflow didn't run.

The check doesn't stop anyone from merging. To make sure that it's successful first,
[require the status check](rules.md#status-checks) in a ruleset. For the
[merge queue](pull-requests.md#merge-queue), also run the workflow for the event `merge_group`.

## Scans

Select **Scans** on the page of the alerts to see the latest scan of each tool and category, for
the default branch or another one. Files that Gitango couldn't read are listed at the top with
the error.

To delete the results of a tool, select **Remove**. Alerts that no other scan has found are then
marked as fixed. This is useful after you stop using a scanner.

Gitango keeps scans for 90 days, and always the latest one of each tool. Results of a deleted
branch or a closed pull request are deleted after 30 days.

## Limits

A file can have up to 32 MB without compression. Your administrator can
[change this](../admin/settings.md#security). Gitango keeps the 5,000 most severe results of a
scan, and the page **Scans** shows if any were skipped.

## Use the API

List, dismiss and reopen alerts, send results and delete scans with the [API](api.md). The
endpoints are the same as GitHub's, so tools that send results to GitHub work here too. The
alerts of all repositories of an organization are in [one list](security-overview.md#use-the-api).
[Webhooks](webhooks.md#events) can notify other services about alerts with the event
`code_scanning_alert`.
