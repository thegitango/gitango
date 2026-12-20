# Actions

Actions test, build and publish your code when something happens, such as a push or
a new pull request. You describe the steps in a workflow file in your repository.

Workflow files from GitHub work without changes. See
[Move from GitHub](move-from-github.md#workflows).

## Create a workflow

You need write access to the repository.

1. Select **Actions** in the menu of the repository, and then **New workflow**.
2. Choose a workflow to start with, or an empty file.
3. Change the file if you need to, and commit it.

Workflow files are in the folder `.tango/workflows` and end with `.yml` or `.yaml`.
This one tests a Zuri project for every push to `main` and for every pull request:

```yaml
# .tango/workflows/test.yml
name: Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: gitango/setup-zuri@v1
      - run: zuri restore
      - run: zuri test
```

| Part | Meaning |
| --- | --- |
| `on` | The [events](workflow-syntax.md#events) that start the workflow |
| `jobs` | The jobs. They run at the same time, unless one `needs` another. |
| `runs-on` | The label of the [runner](runners.md) that the job needs |
| `steps` | What the job does, one step after the other |
| `uses` | An action, which is a step that others can reuse |
| `run` | Commands for the shell |

Each job starts in an empty folder, so most jobs begin with `actions/checkout`.

All keys are listed in [Workflow syntax](workflow-syntax.md).

## See the results

The page of a run shows its jobs and what they wrote to the log while they run.
Select a job to open its log, and select a line number to get a link to the line.

The results also appear next to commits and in the **Checks** tab of pull requests.
To only allow a merge if a job was successful, add the name of the job to the required
checks in a [rule](rules.md).

You get a [notification](notifications.md) if a run that you started fails.

### Run again or stop

| Button | What it does |
| --- | --- |
| **Run again** | Repeats all jobs, or only the failed ones. The commit and the workflow file stay the same. The results of earlier attempts are kept. |
| **Cancel run** | Stops the jobs. Steps with `if: always()` still run. |
| **Stop now** | Appears after you canceled a run. Ends the jobs without these steps. |

Select **Turn on debug logging** when you run a workflow again to see more details in
the log.

### Keep a commit from starting workflows

Add `[skip ci]` to the commit message. This works for pushes and pull requests.

## Start a workflow by hand

Add the event `workflow_dispatch`. It can ask for values:

```yaml
on:
  workflow_dispatch:
    inputs:
      server:
        description: Where to deploy
        type: choice
        options: [staging, production]
      dry_run:
        description: Only show what would change
        type: boolean

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./deploy.sh "$SERVER"
        env:
          SERVER: ${{ inputs.server }}
          DRY_RUN: ${{ inputs.dry_run }}
```

Select the workflow on the **Actions** page, and then **Run workflow**. The workflow
file has to be in the default branch. You can then choose another branch or tag.

Other programs can start it with the [API](api.md).

## Use Zuri in a step

With `shell: zuri`, a step runs Zuri code instead of shell commands. The package
`tango` is always available. It reads the event, calls the API and sets outputs.

```yaml
on:
  issues:
    types: [opened]

permissions:
  issues: write

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - shell: zuri
        run: |
          import tango

          var issue = tango.context.event().issue

          if issue.title.lower().contains('crash') {
            tango.api().post(
              '/repos/${tango.context.repository}/issues/${issue.number}/labels',
              { labels: ['bug'] },
            )
          }
```

To use the same code in several workflows, [write an action](write-an-action.md).

## Use actions

`uses` names an action:

| Example | Where the action comes from |
| --- | --- |
| `ada/label-by-size@v1` | The repository `ada/label-by-size` on this server |
| `ada/tools/publish@v1` | The folder `publish` in the repository `ada/tools` |
| `./.tango/actions/publish` | A folder in your own repository, after `actions/checkout` |
| `docker://alpine:3.22` | A Docker image |

The part after `@` is a tag, a branch or the full hash of a commit. Tags and branches
can be moved to other code later. A hash can't, so it's the safest choice for actions
of people you don't know.

If a repository doesn't exist on this server, Gitango uses the one with the same name
on github.com. Administrators can turn this off.

These actions are a part of the runner and don't have to be downloaded:

| Action | What it does |
| --- | --- |
| `actions/checkout` | Gets the code of a repository |
| `gitango/setup-zuri` | Installs a version of Zuri |
| `actions/cache` | Keeps files for later runs |
| `actions/upload-artifact` | Uploads files of a run |
| `actions/download-artifact` | Downloads files of a run |
| `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages` | Publish a [website](pages.md) |
| `gitango/upload-scan` | Sends the results of a [code scanner](code-scanning.md) |

## Pass files to other jobs

Jobs don't share their files. Upload an artifact in one job, and download it in
another one:

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: make
      - uses: actions/upload-artifact@v4
        with:
          name: program
          path: build/

  test:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: program
      - run: ./program --version
```

You can download artifacts on the page of the run. They're deleted after 90 days,
unless the [settings](#settings) or `retention-days` say otherwise.

## Keep files for later runs

A cache keeps downloads and build results, so later runs are faster:

```yaml
- uses: actions/cache@v4
  with:
    path: .zuri/libs
    key: packages-${{ hashFiles('project.lock') }}
    restore-keys: packages-
```

If there's a cache with this `key`, its files are restored. If not, the newest cache
that starts with one of the `restore-keys` is used, and the files are saved with the
new `key` at the end of the job.

A run can use the caches of its own branch, of the default branch, and of the base
branch of its pull request. To see and delete caches, select **Actions**, and then
**Caches**. A cache is deleted if no workflow uses it for 7 days.

## Permissions

Each job has its own token for this server. Steps get it as
`${{ secrets.TANGO_TOKEN }}` or `${{ tango.token }}`. It expires when the job ends.

`permissions` says what the token can do. Permissions that aren't in the list are
removed:

```yaml
permissions:
  contents: read
  pull-requests: write
```

| Permission | What `write` allows |
| --- | --- |
| `actions` | Start, cancel and delete runs, and delete caches |
| `checks` | Create checks |
| `contents` | Push commits, and change branches, tags and releases |
| `deployments` | Create deployments |
| `id-token` | Get an [ID token](deployments.md#sign-in-without-stored-keys) for other services |
| `issues` | Change and comment on issues |
| `packages` | Publish [packages](packages.md) for the owner of the repository, and delete versions of the ones linked to it. With `read`, the job can install the private packages that are linked to the repository. |
| `pull-requests` | Change, review and comment on pull requests |
| `security-events` | Send the results of [code scanners](code-scanning.md), and dismiss and reopen their alerts. With `read`, the job can list the alerts. |
| `statuses` | Set the status of commits |
| `vulnerability-alerts` | Nothing more than `read`, which lists the [alerts about packages](dependencies.md#alerts) |

The [API reference](api.md#find-an-endpoint) says for each endpoint which permission a
job needs.

Without `permissions`, a job can only read the code, unless the settings of the
repository allow more.

What a job does with its token starts no other workflows, so that they can't start each
other forever. The events `workflow_dispatch` and `repository_dispatch` are the
exception.

## Pull requests from forks

Workflows also run for pull requests from forks. Their jobs can read the repository,
but they can't write to it, don't get your secrets and don't see security alerts.

People who contribute for the first time need an approval before their workflows run.
Check the changes in the pull request, and then select **Approve and run**.

> [!WARNING]
> The event `pull_request_target` runs the workflow of the base branch, with write
> access and secrets. Never check out or run the code of the pull request in it.

Workflows in the fork itself are turned off until its owner turns Actions on.

## Show a badge

Open the workflow and select **Status badge** to get the Markdown for your README:

```markdown
[![Tests](https://git.example.com/ada/engine/actions/workflows/test.yml/badge.svg)](https://git.example.com/ada/engine/actions/workflows/test.yml)
```

The badge shows the latest result on the default branch. Add `?branch=next` or
`?event=release` to the address of the image to show another one.

## Settings

Administrators of a repository can change these under **Settings > Actions**:

| Setting | Default |
| --- | --- |
| Whether workflows run | On |
| Which actions and reusable workflows can be used | All |
| Whose pull requests from forks need an approval | First time contributors |
| Workflows for pull requests from forks of private repositories | Off |
| What jobs can do if a workflow has no `permissions` | Read |
| Which other repositories can use the actions of a private repository | None |
| How long logs and artifacts are kept | 90 days |

Organizations have the same settings for all of their repositories. A repository can't
allow what its organization forbids.

## If a workflow doesn't start

* Open the **Actions** page. If the file has a mistake, the run says which line is
  wrong.
* Check that the file is in `.tango/workflows`, in the branch of the event. Events
  without a branch, such as new issues, use the file in the default branch.
* Check the filters, such as `branches` and `paths`.
* Check the pull request for conflicts. Its workflows start when they're resolved.
* If the run stays **Queued**, no [runner](runners.md) has the label in `runs-on`, or
  all of them are busy. A job fails if no runner takes it within 24 hours.
