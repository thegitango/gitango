# Settings file

Keep the settings of a repository in the file `.tango/settings.yml`. You can then
review changes to labels, rules and environments like code, see who changed them, and
copy them to other repositories.

```yaml
description: Freight tracking for small carriers

merging:
  methods: [squash]
  delete_branches: true

labels:
  - { name: bug, color: 'd73a4a', description: Something is broken }
  - { name: urgent, color: 'fbca04' }

rulesets:
  - name: Main branch
    include: [~DEFAULT_BRANCH]
    rules:
      block_force_pushes: true
      pull_request: { approvals: 1 }

environments:
  - name: production
    reviewers: [ada, northlight/release]
```

## Create the file

1. Go to **Settings > Settings file** in the repository. You need admin access.
2. Select **Create settings file**. It starts with the current settings.
3. Remove everything that you want to keep changing on the website.
4. Commit the file to the default branch.

Gitango only uses the file in the default branch.

To use the same settings in another repository, copy the file. You can also select
**Export settings** to download the current settings of any repository that you
manage.

## Change settings

Edit the file and open a pull request. The check **Settings file** shows errors with
their lines, and lists what would change. It only runs if the pull request changes the
file, so don't make it a required status check.

### Who can apply changes

Write access is enough to change the file, but not to change settings:

* If someone with admin access merges the pull request or pushes to the default
  branch, the changes are applied immediately.
* If someone else does it, people with admin access get a notification. They can
  check the changes in **Settings > Settings file** and select **Apply file**.
* If the pull request is [merged automatically](pull-requests.md#merge-automatically) or
  by a [merge queue](pull-requests.md#merge-queue), they get a notification too.

If the file already has changes that haven't been applied, new changes have to be applied
manually too. This way, no one applies the changes of others by accident.

Either all changes are applied or none. A file with errors isn't applied.

### Changes on the website

You can still change these settings on the website. Pages with settings from the file
show a notice. **Settings > Settings file** shows what is different, and **Apply file**
restores the settings in the file.

## What the file changes

Everything is optional. Gitango only changes what is in the file:

* If a key is missing, the setting stays as it is.
* Labels, rulesets and environments that aren't in the file stay as they are.
* If you remove one from the list, it's deleted. This also deletes the secrets and
  variables of an environment.
* If you remove a whole list, such as `labels`, nothing is deleted. You can then
  change them on the website again.

An entry always sets all values of a label, ruleset or environment. For example, a label
without `description` has no description.

These settings can't be in the file: the name, visibility and default branch of the
repository, who has access, secrets and variables, webhooks, deploy keys, and the
settings of Actions and [security](secrets.md#settings).

### Quotes

YAML reads some values as numbers. Put colors and names that could be numbers in quotes:

```yaml
labels:
  - { name: '1.10', color: '000000' }
```

### Forks

A fork also has the file, but it isn't applied there. To use it in the fork, go to
**Settings > Settings file** and select **Apply file**.

## Details

| Key | Value |
| --- | --- |
| `description` | Text, up to 350 characters |
| `website` | URL |
| `topics` | List of up to 20 [topics](repositories.md#topics) |
| `features.issues` | `true` or `false` |
| `features.discussions` | `true` or `false` |
| `features.wiki` | `true` or `false` |
| `features.template` | `true` if others can create repositories from this one |

```yaml
description: Freight tracking for small carriers
website: https://freight.example.com
topics: [logistics, zuri]
features:
  issues: true
  discussions: true
  wiki: false
  template: false
```

## Merging

These are the settings of [pull requests](pull-requests.md#settings).

| Key | Value |
| --- | --- |
| `methods` | List of `merge`, `squash`, `rebase` and `fast_forward` |
| `default_method` | One of the methods |
| `auto_merge` | `true` if pull requests can merge as soon as all requirements are met |
| `suggest_updates` | `true` to show a button that updates the branch |
| `delete_branches` | `true` to delete branches after the merge |
| `merge_title` | `default` or `title` |
| `merge_description` | `title`, `body` or `blank` |
| `squash_title` | `default` or `title` |
| `squash_description` | `commits`, `body` or `blank` |

```yaml
merging:
  methods: [merge, squash]
  default_method: squash
  auto_merge: true
  suggest_updates: true
  delete_branches: true
  merge_title: title
  merge_description: body
  squash_title: default
  squash_description: commits
```

## Labels

| Key | Value |
| --- | --- |
| `name` | Required |
| `color` | Required. Hexadecimal, with or without `#`. |
| `description` | Text |
| `renamed_from` | The old name |

If you change the name of a label, add `renamed_from`. Issues and pull requests then
keep the label. You can remove the key after the file was applied.

```yaml
labels:
  - name: defect
    color: '#d73a4a'
    description: Something is broken
    renamed_from: bug
```

## Rulesets

See [rules](rules.md) for what each rule does.

| Key | Value |
| --- | --- |
| `name` | Required |
| `target` | `branches`, `tags` or `pushes`. The default is `branches`. |
| `enforcement` | `active`, `report_only` or `disabled`. The default is `active`. |
| `include` | Required for branches and tags. Names or patterns, `~DEFAULT_BRANCH` or `~ALL`. |
| `exclude` | Exceptions |
| `rules` | See below |
| `bypass` | Who can bypass the rules |

Each entry of `bypass` has one of these keys. With `only: pull_requests`, they can bypass
the rules in pull requests, but not with a push.

| Key | Value |
| --- | --- |
| `role` | `admin`, `maintain`, `write` or `deploy_key` |
| `user` | A username |
| `team` | A team with its organization, such as `northlight/release` |

```yaml
rulesets:
  - name: Releases
    target: branches
    include: [main, release/*]
    exclude: [release/old]
    rules:
      restrict_deletion: true
      block_force_pushes: true
      pull_request:
        approvals: 2
        code_owners: true
      status_checks:
        names: [test, lint]
        up_to_date: true
      commit_messages:
        operator: regex
        pattern: '^[A-Z]+-\d+: '
    bypass:
      - role: admin
        only: pull_requests
      - team: northlight/release

  - name: Uploads
    target: pushes
    rules:
      file_size_mb: 20
      file_extensions: [exe, dll]
```

These rules are `true` or `false`:

| Key | Rule |
| --- | --- |
| `restrict_creation` | Restrict creation |
| `restrict_updates` | Restrict updates |
| `restrict_deletion` | Restrict deletion |
| `block_force_pushes` | Block force pushes |
| `linear_history` | Require linear history |
| `signed_commits` | Require signed commits |

These rules have settings:

| Key | Settings |
| --- | --- |
| `pull_request` | `approvals`, `code_owners`, `dismiss_stale_approvals`, `approve_last_push`, `resolve_conversations` and `methods`, a list of merge methods |
| `status_checks` | `names`, and `up_to_date` |
| `merge_queue` | `method`, `test_at_once`, `merge_together`, `wait_minutes`, `timeout_minutes` and `every_pull_request` |
| `names` | A pattern for the names of new branches or tags |
| `commit_messages` | A pattern |
| `author_emails` | A pattern |
| `committer_emails` | A pattern |

A pattern has an `operator`, which is `starts_with`, `ends_with`, `contains` or `regex`,
and the `pattern` itself. Add `negate: true` to reject what matches.

These rules only work with the target `pushes`:

| Key | Value |
| --- | --- |
| `file_paths` | List of files and folders that can't be changed |
| `file_extensions` | List of extensions that can't be added |
| `file_size_mb` | Largest file in MB |
| `path_length` | Longest path in characters |

## Environments

See [environments](deployments.md#protect-an-environment). Secrets and variables of an
environment are only on the website.

| Key | Value |
| --- | --- |
| `name` | Required |
| `reviewers` | Usernames, and teams such as `northlight/release` |
| `prevent_self_review` | `true` if people can't approve their own runs |
| `allow_bypass` | `false` if administrators need an approval too. The default is `true`. |
| `wait_minutes` | How long jobs wait before they start |
| `deploy_from` | `all`, `protected` for branches with rules, or `branches` and `tags` with names and patterns. The default is `all`. |

```yaml
environments:
  - name: production
    reviewers: [ada, northlight/release]
    prevent_self_review: true
    allow_bypass: false
    wait_minutes: 10
    deploy_from:
      branches: [main]
      tags: ['v*']

  - name: staging
    deploy_from: protected
```

## Use the API

Scripts can check, apply and export the file with the [API](api.md). The access token
needs the `repo:admin` permission.

```sh
curl https://git.example.com/api/v1/repos/ada/engine/settings-file/export \
  --header "Authorization: Bearer gtp_..." \
  --output settings.yml
```
