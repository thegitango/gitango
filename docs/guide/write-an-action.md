# Write an action

An action is a step that several workflows can use. We recommend
[Zuri](https://github.com/zuri-lang/zuri) for actions:

* Runners bring Zuri to every job, so your users don't install anything.
* You commit your source code. There's nothing to build or bundle.
* The package `tango` reads inputs, sets outputs, calls the API and more.

This guide creates an action that labels pull requests by their size.

## Create the action

An action needs a file `action.yml` that describes it. Put it in the main folder of a
repository of its own, such as `ada/label-by-size`:

```yaml
# action.yml
name: Label by size
description: Labels pull requests by the number of changed lines
inputs:
  large:
    description: The number of lines from which a pull request is large
    default: "500"
  token:
    description: The token for the API
    default: ${{ tango.token }}
outputs:
  label:
    description: The label that was added
runs:
  using: zuri
  main: main.zu
```

`main.zu` next to it is the program:

```zuri
import tango

def main() {
  var large = tango.number('large', { min: 1 })
  var pull = tango.context.event().get('pull_request', nil)

  if pull == nil {
    tango.fail('This action only works for pull requests.')
  }

  var lines = pull.additions + pull.deletions
  var label = lines < large ? 'small' : 'large'

  tango.api().post(
    '/repos/${tango.context.repository}/issues/${pull.number}/labels',
    { labels: [label] },
  )
  tango.set_output('label', label)
  tango.info('${lines} lines changed, so the label is ${label}.')
}

tango.start(main)
```

`tango.start()` runs the function. If it raises an error, the step fails and the page of
the run shows the message. Use `tango.fail()` for problems that people can fix
themselves.

Commit both files and add a tag:

```sh
git add action.yml main.zu
git commit -m "Add the action"
git tag v1
git push origin main v1
```

## Use it

```yaml
on:
  pull_request:

permissions:
  pull-requests: write

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - id: size
        uses: ada/label-by-size@v1
        with:
          large: 800
      - run: echo "This one is ${{ steps.size.outputs.label }}"
```

All workflows on the server can use the action if the repository is public. If it's
private, go to **Settings > Actions** and choose who can use it in **Access from other
repositories**.

An action can also be in a folder of the repository that uses it, such as
`.tango/actions/label`. Then use it with `uses: ./.tango/actions/label` after
`actions/checkout`.

## Functions

These are the most important functions of `tango`. The README of the package describes
all of them.

| Function | What it does |
| --- | --- |
| `input(name)`, `number(name)`, `flag(name)`, `lines(name)` | Reads an input as text, number, yes or no, or list |
| `set_output(name, value)` | Sets an output |
| `set_variable(name, value)`, `add_path(folder)` | Changes the environment of the next steps |
| `info(text)`, `debug(text)`, `group(title, function)` | Writes to the log |
| `notice(text)`, `warning(text)`, `error(text)` | Shows a message on the page of the run. With `{ file, line }` as a second value, it also appears next to the line in pull requests. |
| `add_summary(markdown)` | Adds text to the page of the run |
| `mask(value)` | Hides a value in the log |
| `fail(message)` | Ends the action with an error |
| `context` | Repository, branch, commit and person, and `context.event()` with the payload |
| `api()` | A client for the [API](api.md) with the input `token` |
| `run(words)` | Runs a program and returns its exit code and output |
| `files(patterns)`, `hash_files(patterns)` | Finds files |
| `download(url)`, `save_tool()`, `find_tool()` | Downloads tools and keeps them for other jobs |
| `restore_cache()`, `save_cache()` | Keeps files for later runs |
| `upload_artifact()`, `download_artifact()` | Shares files of the run |
| `id_token(audience)` | Signs in to [other services](deployments.md#sign-in-without-stored-keys) |

## Use packages

Install packages as in every Zuri project, and commit `project.toml` and `project.lock`.
The runner installs them before the action starts. You don't have to commit the folder
`.zuri`.

If your action needs a certain version of Zuri, set it in `project.toml`. The runner
then downloads the newest release that fits:

```toml
zuri = "^0.2"
```

## Clean up at the end of the job

`post` names a program that runs at the end of the job, even if a later step fails. Pass
values to it with `save_state()`:

```yaml
runs:
  using: zuri
  main: main.zu
  post: stop.zu
```

```zuri
# stop.zu
import tango

tango.start(@{
  tango.run(['docker', 'stop', tango.state('container')])
})
```

`pre` names a program that runs before the first step of the job. With `pre-if` and
`post-if`, you can set conditions.

## Test it

Jobs bring their own copy of `tango`. To run the tests on your machine, install it from
the [registry of your server](packages.md#zuri-packages) as a development dependency:

```sh
zuri install tango --dev --registry https://git.example.com/packages/zuri
```

`tango.testing` runs the action the way a runner does:

```zuri
# tests/main.test.zu
import tango.testing
import test { * }

it('only works for pull requests', @{
  var result = testing.run('main.zu', { inputs: { large: '500' } })

  expect(result.code).to_be(1)
  expect(result.messages[0].text)
      .to_be('This action only works for pull requests.')
})
```

Select **Actions > New workflow > Zuri action** to get a workflow that runs the tests for
every push and then tries the action in a job.

## Other kinds of actions

| `using` | What it runs |
| --- | --- |
| `composite` | A list of `steps`, as in a workflow. Each `run` needs a `shell`. |
| `docker` | A container. `image` is a `Dockerfile` in the action, or an image such as `docker://alpine:3.22`. |
| `node24` | JavaScript with Node.js. All packages have to be in the repository. `node20` and other versions also run with Node.js 24. |

This action runs two commands:

```yaml
name: Install and test
description: Installs the packages and runs the tests
runs:
  using: composite
  steps:
    - run: zuri restore
      shell: bash
    - run: zuri test
      shell: bash
```

Actions made for GitHub work without changes.
