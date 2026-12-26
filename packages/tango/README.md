# tango

The package for writing Gitango actions in Zuri. It reads inputs, sets outputs,
writes to the log, calls the API, and works with caches and artifacts.

You don't have to install it. Every runner provides it to actions with
`using: zuri`, and to scripts with `shell: zuri`.

## An action

An action is a folder with an `action.yml` and a Zuri file:

```yaml
name: Label by size
description: Labels pull requests by the number of changed lines
inputs:
  large:
    description: The number of lines from which a pull request is large
    default: "500"
  token:
    default: ${{ tango.token }}
outputs:
  label:
    description: The label that was added
runs:
  using: zuri
  main: main.zu
```

```zuri
# main.zu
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

`tango.start()` runs the function. If it raises an error, the step fails and the
message is shown on the page of the run. Use `tango.fail()` for problems that
people can fix themselves. It doesn't print a stack trace.

## Functions

| Inputs | |
| --- | --- |
| `input(name, { required, trim })` | Text |
| `number(name, { required, min, max })` | A number, or `nil` |
| `flag(name)` | `true` or `false` |
| `lines(name, { required })` | A list with the lines |
| `choice(name, values)` | One of the values. The first one is the default. |

| Results | |
| --- | --- |
| `set_output(name, value)` | Sets an output of the action |
| `set_variable(name, value)` | Sets an environment variable for the next steps |
| `add_path(folder)` | Adds a folder to `PATH` for the next steps |
| `add_summary(markdown)` | Adds text to the summary of the job |
| `table(rows)` | Creates a Markdown table for the summary |
| `save_state(name, value)`, `state(name)` | Passes values from `main` to `post` |

| Log | |
| --- | --- |
| `info(text)`, `debug(text)` | Writes a line. Debug lines are hidden unless debug logging is on. |
| `notice`, `warning`, `error(text, { file, line })` | Shows a message on the page of the run and next to the line in pull requests |
| `group(title, function)` | Collapses the output of a function |
| `mask(value)` | Hides a value in the log |

| The run | |
| --- | --- |
| `context` | The repository, branch, commit, person and run |
| `context.event()` | The event that started the run |
| `context.number()` | The number of the pull request or issue |
| `is_in_job()`, `is_debug()` | Whether a runner runs the action, and whether debug logging is on |

| Programs and files | |
| --- | --- |
| `run(words, { folder, env, input, quiet, check })` | Runs a program and returns its exit code and output |
| `files(patterns)` | Finds files, such as `['src/**', '!**/*.md']` |
| `hash_files(patterns)` | The same hash as `hashFiles()` in workflows |
| `download(url, { path, headers, sha256 })` | Downloads a file |
| `save_tool(folder, name, version)`, `find_tool(name, version)` | Keeps a tool on the machine for other jobs |

| Gitango | |
| --- | --- |
| `api()` | A client for the API with `get`, `all`, `post`, `patch`, `put` and `delete` |
| `restore_cache(paths, key)`, `save_cache(paths, key)` | Keeps files for later runs |
| `upload_artifact(name, paths, { days })` | Uploads files that people can download |
| `artifacts()`, `download_artifact(name, folder)`, `delete_artifact(name)` | Works with the artifacts of this run |
| `id_token(audience)` | An ID token to sign in to other services |

`api()` uses the input `token`. The comments in `app/` describe every option.

## Tests

`tango.testing` runs an action the way a runner does:

```zuri
import tango.testing
import test { * }

it('labels small pull requests', @{
  var result = testing.run('main.zu', { inputs: { large: '500' } })

  expect(result.code).to_be(1)
  expect(result.messages[0].text)
      .to_be('This action only works for pull requests.')
})
```

The result has `code`, `log`, `messages`, `masks`, `outputs`, `variables`, `state`,
`folders` and `summary`. Set the event with `event` and other variables with `env`.

To run the tests on your computer, install the package for your user once. It's in
the folder `packages/tango` of Gitango:

```sh
zuri install --global --path packages/tango
```

Workflows don't need this step. `zuri test` finds the package in every job.
