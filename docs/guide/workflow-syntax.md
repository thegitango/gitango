# Workflow syntax

This page lists everything that a workflow file can contain. If you're new to
workflows, start with [Actions](actions.md).

Workflow files are in `.tango/workflows` and end with `.yml` or `.yaml`. If a file has
an error, the page of the run shows the line.

## Workflow

| Key | Description |
| --- | --- |
| `name` | Name of the workflow. Default: the path of the file |
| `description` | What it's for. It's only visible in the file. |
| `run-name` | Title of its runs. It can use `tango`, `inputs` and `vars`. |
| `on` | The [events](#events) that start it |
| `permissions` | What the jobs can do with their token. See [Permissions](actions.md#permissions). |
| `env` | Environment variables for all jobs |
| `defaults.run` | The `shell` and `working-directory` of all commands |
| `concurrency` | Limits which runs can run at the same time. See [Concurrency](#concurrency). |
| `cache-mode` | How jobs can use caches: `read`, `write`, `write-only` or `none` |
| `jobs` | The [jobs](#jobs) by ID |

## Events

`on` is the name of an event, a list of names, or an object with settings:

```yaml
on:
  push:
    branches: [main, 'release/**']
    paths: ['src/**', '!**.md']
  pull_request:
    types: [opened, synchronize, labeled]
  schedule:
    - cron: '30 6 * * 1-5'
      timezone: Europe/Berlin
```

### Events for code

| Event | When it happens | Filters |
| --- | --- | --- |
| `push` | Someone pushes a branch or a tag | `branches`, `tags`, `paths` |
| `pull_request` | A pull request is opened or changed. Jobs get the result of a test merge. | `types`, `branches`, `paths` |
| `pull_request_target` | The same, but with the workflow of the base branch and with secrets | `types`, `branches`, `paths` |
| `pull_request_review` | A review is submitted, edited or dismissed | `types` |
| `pull_request_review_comment` | Someone comments on a line | `types` |
| `merge_group` | The [merge queue](pull-requests.md#merge-queue) tests pull requests | `types`, `branches` |
| `create`, `delete` | A branch or tag is created or deleted | |
| `release` | A release is published or changed | `types` |

`pull_request` and `pull_request_target` start for `opened`, `synchronize` (new
commits) and `reopened` if you don't set `types`. Other events start for all types.

`branches` of pull requests are the base branches.

### Other events

| Event | When it happens | Filters |
| --- | --- | --- |
| `workflow_dispatch` | Someone selects **Run workflow** or uses the API | |
| `schedule` | At the times you set | |
| `workflow_call` | Another workflow [uses it](#reuse-a-workflow) | |
| `workflow_run` | Another workflow starts or completes | `types`, `workflows`, `branches` |
| `repository_dispatch` | Another service sends an event through the API | `types` |
| `issues` | An issue is opened or changed | `types` |
| `issue_comment` | Someone comments on an issue or a pull request | `types` |
| `discussion` | A [discussion](discussions.md) is started or changed | `types` |
| `discussion_comment` | Someone comments on a discussion | `types` |
| `label`, `milestone` | A label or milestone is created or changed | `types` |
| `check_run`, `check_suite` | Checks of other services are created or completed | `types` |
| `status` | The status of a commit changes | |
| `deployment`, `deployment_status` | A deployment is created or its state changes | |
| `page_build` | A site of [Pages](pages.md) was published from a branch | |
| `gollum` | Pages of the [wiki](wikis.md) are created, edited or deleted | |
| `registry_package` | A version of a [package](packages.md) linked to the repository is published, or gets new files or tags | `types` |
| `fork` | Someone forks the repository | |
| `watch` | Someone [stars](repositories.md#stars) the repository | `types` |
| `public` | The repository becomes public | |

The [webhook guide](webhooks.md#events) lists the types of each event.

### Filters

Each filter also has a form that excludes: `branches-ignore`, `tags-ignore` and
`paths-ignore`. You can't use both forms of one filter. Use patterns that start with
`!` instead.

A filter that an event doesn't support has no effect. `create` with `tags`, for example,
also runs for new branches.

| Pattern | Matches |
| --- | --- |
| `*` | Any characters except `/` |
| `**` | Any characters |
| `?` | Zero or one of the character before it |
| `+` | One or more of the character before it |
| `[0-9]` | One character of the list |
| `!` at the start | Excludes what earlier patterns match |

Add at least one pattern without `!`, such as `branches: ['**', '!old/**']`. Patterns
with `!` alone match nothing, so `tags: ['!**']` turns off all tags.

### Schedules

`cron` has five fields: minute, hour, day of the month, month and day of the week.
Times are in UTC, unless you set `timezone`.

| Example | When it runs |
| --- | --- |
| `0 4 * * *` | Every day at 4:00 |
| `*/15 * * * *` | Every 15 minutes |
| `30 6 * * 1-5` | Monday to Friday at 6:30 |
| `0 0 1 * *` | On the first day of each month |

Schedules use the workflow file in the default branch.

### Inputs

`workflow_dispatch` and `workflow_call` can have `inputs`. `workflow_dispatch` can have up
to 25:

| Key | Description |
| --- | --- |
| `description` | Shown in the form |
| `type` | `string`, `number` or `boolean`. For `workflow_dispatch` also `choice` and `environment`. |
| `required` | Whether a value is needed |
| `default` | The value to use if none is entered |
| `options` | The values of a `choice` |

## Jobs

| Key | Description |
| --- | --- |
| `name` | Name of the job. Default: its ID |
| `runs-on` | Label of the [runner](runners.md), or a list of labels that it needs all of. Use `group` and `labels` to choose a group. |
| `needs` | IDs of the jobs that have to be successful first |
| `if` | A condition. The job is skipped if it's false. |
| `steps` | The [steps](#steps) |
| `env` | Environment variables for all steps |
| `permissions` | Overrides the permissions of the workflow |
| `outputs` | Values for jobs that need this one |
| `strategy` | Runs the job several times with different values. See [Matrix](#matrix). |
| `environment` | The [environment](deployments.md) that it deploys to: a name, or an object with `name` and `url`. With `deployment: false`, no deployment is created. |
| `concurrency` | See [Concurrency](#concurrency) |
| `container` | A Docker image for the steps |
| `services` | Docker containers that run next to the job, such as a database |
| `defaults.run` | The `shell` and `working-directory` of the commands |
| `timeout-minutes` | Ends the job after this time. Default: 360 |
| `cancel-timeout-minutes` | How long the job can clean up after it was canceled. Default: 5 |
| `continue-on-error` | Whether the run can be successful if this job fails |
| `cache-mode` | Overrides the cache mode of the workflow |

### Outputs

```yaml
jobs:
  version:
    runs-on: ubuntu-latest
    outputs:
      number: ${{ steps.read.outputs.number }}
    steps:
      - uses: actions/checkout@v4
      - id: read
        run: echo "number=$(cat VERSION)" >> "$TANGO_OUTPUT"

  build:
    needs: version
    runs-on: ubuntu-latest
    steps:
      - run: echo "Building ${{ needs.version.outputs.number }}"
```

### Matrix

This creates four jobs:

```yaml
jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        zuri: ['0.1', latest]
        database: [sqlite, postgres]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: gitango/setup-zuri@v1
        with:
          zuri-version: ${{ matrix.zuri }}
      - run: zuri test
        env:
          DATABASE: ${{ matrix.database }}
```

| Key | Description |
| --- | --- |
| `matrix` | Up to 256 combinations. `exclude` removes some, and `include` adds others or more values. |
| `fail-fast` | Whether the other jobs are canceled if one fails. Default: `true` |
| `max-parallel` | How many of them can run at the same time |

### Containers and services

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    container: node:24
    services:
      db:
        image: postgres:18
        env:
          POSTGRES_PASSWORD: test
        options: --health-cmd pg_isready --health-interval 2s
    steps:
      - uses: actions/checkout@v4
      - run: npm test
        env:
          DATABASE_URL: postgres://postgres:test@db/postgres
```

In a `container`, the name of a service is also its hostname. Without a `container`, add
the port to `ports` and connect to `localhost`.

`container` and each service can have `image`, `env`, `ports`, `volumes`, `options`
and `credentials` with `username` and `password`. Services can also have `command` and
`entrypoint`. The job starts when all services with a health check are healthy.

### Concurrency

Only one run or job of a group runs at a time. The next one waits, and replaces another
one that's already waiting:

```yaml
concurrency:
  group: deploy-${{ tango.ref }}
  cancel-in-progress: true
```

| Key | Description |
| --- | --- |
| `group` | Name of the group |
| `cancel-in-progress` | Cancels the one that's running instead of waiting for it |
| `queue` | `max` lets all of them wait. Default: `single` |

### Reuse a workflow

A workflow with the event `workflow_call` can be a job of another one:

```yaml
# .tango/workflows/release.yml
jobs:
  publish:
    uses: ./.tango/workflows/publish.yml
    with:
      channel: stable
    secrets: inherit
```

```yaml
# .tango/workflows/publish.yml
on:
  workflow_call:
    inputs:
      channel:
        type: string
        required: true
    secrets:
      UPLOAD_KEY:
        required: true
```

Use `owner/repository/.tango/workflows/file.yml@v1` for a workflow in another
repository. `secrets: inherit` passes on all secrets. You can also list them one by one.

## Steps

A step has either `run` or `uses`:

| Key | Description |
| --- | --- |
| `name` | Name in the log |
| `id` | For the outputs of the step |
| `run` | Commands |
| `shell` | `bash`, `sh`, `zuri`, `python`, `pwsh`, `powershell`, or a command with `{0}` for the file |
| `working-directory` | The folder for `run` |
| `uses` | The [action](actions.md#use-actions) |
| `with` | Inputs of the action |
| `env` | Environment variables for this step |
| `if` | A condition. Without `always()`, `failure()` or `cancelled()`, the step only runs if the ones before were successful. |
| `continue-on-error` | Continues with the next step if this one fails |
| `timeout-minutes` | Ends the step after this time |
| `background` | Continues with the next step while this one runs |

Without `shell`, commands run with `bash -e`, or with `sh -e` if there's no bash. Both
stop at the first command that fails.

### Run steps in parallel

```yaml
steps:
  - uses: actions/checkout@v4
  - parallel:
      - run: make lint
      - run: make test
  - id: server
    run: ./server
    background: true
  - run: ./check-server.sh
  - cancel: server
```

| Step | What it does |
| --- | --- |
| `parallel` | Runs a list of steps at the same time and waits for all of them |
| `wait` | Waits for steps in the background, by their IDs |
| `wait-all` | Waits for all steps in the background |
| `cancel` | Stops a step in the background |

## Expressions

Expressions are in `${{ }}`. In `if`, the braces are optional:

```yaml
if: tango.ref == 'refs/heads/main' && !contains(tango.event.head_commit.message, 'draft')
```

> [!WARNING]
> Don't use values that other people can change, such as the title of an issue, directly in
> `run`. They could contain commands. Pass them in `env` instead, and use the variable.

| Kind | Syntax |
| --- | --- |
| Values | `'text'`, `1.5`, `true`, `false`, `null`. Write `''` for a quote in a string. |
| Operators | `==`, `!=`, `<`, `<=`, `>`, `>=`, `&&`, `\|\|`, `!` |
| Fields | `tango.ref`, `matrix['zuri']`, `tango.event.labels.*.name` |

String comparisons aren't case sensitive.

### Functions

| Function | Result |
| --- | --- |
| `contains(text, part)` | Whether a string contains another one, or a list contains a value |
| `startsWith(text, start)`, `endsWith(text, end)` | Whether a string starts or ends with another one |
| `format('{0} of {1}', a, b)` | The string with the values inserted |
| `join(list, ', ')` | The values of a list as one string |
| `toJSON(value)`, `fromJSON(text)` | Converts to JSON and back |
| `hashFiles('**/project.lock')` | A hash of the files, for the keys of caches |
| `case(condition, value, ..., otherwise)` | The value after the first condition that's true |
| `success()` | Whether everything before was successful |
| `failure()` | Whether something before failed |
| `cancelled()` | Whether the run was canceled |
| `always()` | Always true |

### Contexts

| Context | Contains |
| --- | --- |
| `tango` | The run and its event. See below. |
| `inputs` | Values of `workflow_dispatch` or `workflow_call` |
| `vars` | [Variables](actions-secrets.md) from the settings |
| `secrets` | [Secrets](actions-secrets.md), and `TANGO_TOKEN` |
| `env` | Variables from `env` |
| `needs` | `result` and `outputs` of the jobs that this one needs |
| `steps` | `outputs`, `outcome` and `conclusion` of earlier steps with an `id` |
| `matrix`, `strategy` | Values of the matrix |
| `runner` | `name`, `os`, `arch`, `temp`, `tool_cache` and `debug` |
| `job` | `status`, `container` and `services` |

The most important values in `tango`:

| Value | Example |
| --- | --- |
| `tango.event_name` | `push` |
| `tango.event` | The payload of the event, as for [webhooks](webhooks.md#requests) |
| `tango.repository` | `ada/engine` |
| `tango.ref` | `refs/heads/main` |
| `tango.ref_name` | `main` |
| `tango.ref_type` | `branch` or `tag` |
| `tango.sha` | Hash of the commit |
| `tango.head_ref`, `tango.base_ref` | Branches of the pull request |
| `tango.actor` | Username of the person who started the run |
| `tango.run_id`, `tango.run_number`, `tango.run_attempt` | `4711`, `12`, `1` |
| `tango.server_url`, `tango.api_url` | Addresses of this server |
| `tango.workspace` | The folder with the code |
| `tango.token` | The token of the job |

## Commands in a step

Commands can pass values to the runner through files. Their paths are in environment
variables:

| Write to | For example | What it does |
| --- | --- | --- |
| `$TANGO_OUTPUT` | `number=1.2` | Sets an output of the step |
| `$TANGO_ENV` | `LEVEL=debug` | Sets a variable for the next steps |
| `$TANGO_PATH` | `/opt/tool/bin` | Adds a folder to `PATH` |
| `$TANGO_STEP_SUMMARY` | `### Results` | Adds Markdown to the page of the run |

For a value with several lines, write `name<<END`, the lines, and `END`.

They can also write these lines to the log:

| Line | What it does |
| --- | --- |
| `::error file=src/main.zu,line=3::Unused variable` | Shows an error on the page of the run and next to the line in pull requests. `warning` and `notice` work too. |
| `::group::Install` and `::endgroup::` | Collapses the lines between them |
| `::add-mask::text` | Hides a value in the log |
| `::debug::text` | Writes a line that's only shown with debug logging |

In Zuri, the package `tango` has [functions](write-an-action.md#functions) for all of
this.

## Environment variables

All steps have these variables. Most of them have the values of the `tango` context:

| Variable | Value |
| --- | --- |
| `CI`, `TANGO_ACTIONS` | `true` |
| `TANGO_REPOSITORY`, `TANGO_REF`, `TANGO_REF_NAME`, `TANGO_SHA` | `tango.repository`, `tango.ref` and so on |
| `TANGO_EVENT_NAME` | `tango.event_name` |
| `TANGO_EVENT_PATH` | Path of a JSON file with `tango.event` |
| `TANGO_WORKSPACE` | `tango.workspace` |
| `TANGO_RUN_ID`, `TANGO_RUN_NUMBER`, `TANGO_RUN_ATTEMPT` | `tango.run_id` and so on |
| `TANGO_SERVER_URL`, `TANGO_API_URL` | Addresses of this server |
| `RUNNER_OS`, `RUNNER_ARCH`, `RUNNER_TEMP`, `RUNNER_TOOL_CACHE` | The `runner` context |

The token isn't included. To use it in a command, set it in `env`:

```yaml
- run: ./publish.sh
  env:
    TOKEN: ${{ secrets.TANGO_TOKEN }}
```
