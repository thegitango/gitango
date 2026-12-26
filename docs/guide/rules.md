# Rules

Rules protect branches and tags, and define what can be pushed. For example, you
can require a review before anything reaches `main`. They apply to pushes, the
website and the API.

## Create a ruleset

A ruleset is a group of rules for the same branches, tags or pushes.

1. Go to **Settings > Rules** in the repository and select **New ruleset**. You
   need admin access.
2. Choose a ruleset for branches, tags or pushes.
3. Enter a name and the branches or tags that the rules apply to.
4. Select the rules.
5. Optionally, choose who can bypass them.
6. Select **Create ruleset**.

If several rulesets apply to a branch, all of their rules apply.

Owners of an organization can create rulesets for several repositories in
**Settings > Rules** of the organization.

### Choose branches

| Pattern | Matches |
| --- | --- |
| `main` | Only `main` |
| `release/*` | `release/1.0`, but not `release/1.0/fix` |
| `release/**` | `release/1.0` and `release/1.0/fix` |
| `v?` | `v1`, but not `v10` |

You can also select the default branch, or all branches, and add exceptions.

### Try rules first

Choose how the rules are enforced:

| Enforcement | Effect |
| --- | --- |
| Active | Changes that don't follow the rules are rejected |
| Report only | Nothing is rejected, but **Results** lists the changes that would have been |
| Disabled | The rules are turned off |

**Results** shows the pushes and merges from the last 30 days that didn't follow
the rules, or that bypassed them.

## Rules for branches and tags

| Rule | Effect | Tags |
| --- | --- | --- |
| Restrict creation | Only people on the bypass list can create them | Yes |
| Restrict updates | Only people on the bypass list can change them | Yes |
| Restrict deletion | Only people on the bypass list can delete them | Yes |
| Block force pushes | Pushes can't remove or replace commits | No |
| Require linear history | Merge commits can't be added | No |
| Require signed commits | New commits must have a verified signature | No |
| Require a pull request before merging | Commits can't be pushed directly | No |
| Require status checks to pass | Commits can only be added after these checks were successful | No |
| Require workflows to pass | Workflows of your organization run for all pull requests and must be successful. Only for organizations. | No |
| Require merge queue | Pull requests are tested together and merged in order | No |
| Restrict names | New branches or tags must match a pattern | Yes |
| Restrict commit messages | The messages of new commits must match a pattern | No |
| Restrict author or committer email addresses | New commits must use an address that matches a pattern | No |

### Reviews

**Require a pull request before merging** has these options:

| Option | Effect |
| --- | --- |
| Required approvals | How many people with write access must approve, up to 10 |
| Require review from code owners | The [owners](reviews.md#code-owners) of changed files must approve. [Sections](reviews.md#sections) can need several approvals. |
| Dismiss approvals when new commits are pushed | Reviewers have to approve again |
| Require approval of the latest push | Someone other than the person who pushed last must approve |
| Require resolved conversations | All conversations about the changes must be resolved |
| Allowed merge methods | Only these can be used for the branch |

### Status checks

Build servers and other tools can report a result for each commit, such as
`ci/test`. The result shows next to the commit and in the pull request.

Select **Require status checks to pass** and enter the names of the checks.
Gitango suggests the names that were reported recently. If you also select
**Require branches to be up to date before merging**, a pull request has to contain
the latest commits of the base branch.

To report a result, send it to the API. The access token needs the `repo:write`
permission.

```sh
curl https://git.example.com/api/v1/repos/ada/engine/statuses/a1b2c3d4e5f60718293a4b5c6d7e8f9012345678 \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "state": "success", "context": "ci/test", "target_url": "https://ci.example.com/builds/512" }'
```

The state is `pending`, `success`, `failure` or `error`.

### Required workflows

An organization can require [workflows](actions.md) in all or some of its repositories,
for example to scan every change for vulnerabilities. People can't change, skip or turn
them off in a repository.

1. Create a repository named `.tango` in the organization.
2. Add the workflow to the folder `.tango/workflows`, and commit it to the default
   branch. It needs the event `pull_request` or `pull_request_target`:

   ```yaml
   name: Security
   on: [pull_request, merge_group]
   jobs:
     scan:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - run: ./scan.sh
   ```

3. Go to **Settings > Rules** of the organization and create a ruleset for branches.
4. Choose the repositories and branches.
5. Select **Require workflows to pass** and the workflow.

To try it first, set the enforcement to **Report only**. The workflow then runs, but
doesn't block merges.

The workflow runs when a pull request is opened or gets new commits, and when it moves to
another branch. It checks out the repository of the pull request and uses its
[secrets and variables](actions-secrets.md). Filters such as `paths` and `branches` are
ignored, and so is `[skip ci]`.

| Situation | What happens |
| --- | --- |
| The pull request is older than the rule | Select **Run workflows** in the pull request, or push a commit |
| The [merge queue](pull-requests.md#merge-queue) tests a pull request | The workflow runs again if it has the event `merge_group` |
| Someone pushes directly to the branch | The push is rejected |
| The file is deleted or has errors | Nothing can be merged until it's fixed, or the rule is changed |
| Actions are turned off in a repository | Nothing can be merged until they're turned on |

Keep these in mind:

* Everyone who can change the repository `.tango` can change what runs in the others.
  Protect its default branch too.
* Everyone who can see a repository can see the logs of its workflows, even if `.tango` is
  private.
* A repository that uses actions from a private `.tango` needs
  [access to them](actions.md#settings).

### Merge queue

A [merge queue](pull-requests.md#merge-queue) tests pull requests together before
it merges them.

| Option | Use |
| --- | --- |
| Merge method | How the queue merges pull requests |
| Tested at once | How many pull requests are tested at the same time |
| Merged together | The queue waits until this many can be merged |
| Waiting time | How long it waits for more pull requests, in minutes |
| Time limit | Checks that take longer count as failed |
| Require every pull request to pass | Otherwise, only the last one of a group has to pass |

Your build server has to test the commits of the queue and report the results.
The queue keeps them in `refs/queue/<number>/<branch>`, with the number of the
pull request:

```sh
git ls-remote origin "refs/queue/*"
```

## Rules for pushes

These apply to all branches of the repository:

| Rule | Example |
| --- | --- |
| Restrict file paths | `secrets/**` |
| Restrict file extensions | `exe`, `zip` |
| Restrict file size | Files larger than 10 MB |
| Restrict path length | Paths longer than 200 characters |

## Rules for files

The file `.gitattributes` in your repository can set rules for some of its files. They
apply without a ruleset:

```gitattributes
migrations/**       tango-approvals=2
*.md                tango-label=docs
web/**              tango-label=web,needs%20design
*.psd               tango-max-size=50m
```

| Attribute | Use |
| --- | --- |
| `tango-approvals` | How many approvals a pull request needs to change the files, between 1 and 10 |
| `tango-label` | Labels for pull requests that change the files. Separate them with commas, and write a space as `%20`. |
| `tango-max-size` | How large a file can be, such as `500k`, `50m` or `1g` |

The last matching line applies. If a line has an error, people with write access see it
when they open the file.

Gitango uses the rules that are already in the branch being changed. A pull request
that edits `.gitattributes` still has to follow the old rules.

### Approvals

Only approvals from people with write access count. If the files of a pull request need
different numbers, the highest one applies.

No one can bypass this rule. It only applies to pull requests, so also create a ruleset
that [requires them](#reviews) for the branch.

### Labels

A pull request gets the labels when it's opened, and when new commits change more files.
You can remove them, and they aren't added again for the same files. Labels that don't
exist are ignored.

### Sizes

A push is rejected if it adds a file that is larger than allowed, and a pull request with
such a file can't be merged. Files that are already in the branch can stay.

A new branch has the rules of the default branch. Files in [Git LFS](large-files.md) and
tags aren't checked.

## Bypass rules

Add people, teams or access levels to the bypass list of a ruleset. For each entry,
choose when it applies:

| Option | Effect |
| --- | --- |
| Always | The rules don't apply to them |
| For pull requests only | They can merge a pull request that doesn't meet the rules, but can't push directly |

To merge such a pull request, select **Bypass rules and merge**. It's listed in
**Results**.

Deploy keys can be on the list too. No one else can bypass rules, not even
administrators of the server.

## See the rules of a branch

Everyone who can see the repository can see its active rules. Select the shield
next to a branch on the **Branches** page, or **View rules** in a pull request.
