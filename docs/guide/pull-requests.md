# Pull requests

A pull request proposes changes from one branch for another one. Others can
review the changes before they're merged.

## Open a pull request

1. Push your commits to a new branch.
2. Open the repository and go to **Pull requests > New pull request**. If you
   pushed the branch recently, select **Compare & pull request** instead.
3. Choose the branch to merge into and the branch with your changes.
4. Check the changes and select **Create pull request**.
5. Enter a title and a description, and select **Create pull request**.

To get feedback before your changes are ready, open the menu next to the button
and select **Create draft pull request**. A draft can't be merged until you
select **Ready for review**.

With triage access, you can also choose reviewers, assignees, labels and a
milestone.

### Propose changes without write access

You need a [fork](repositories.md#forks) to propose changes to a repository that
you can't push to.

* **In the browser:** open a file, select **Edit file** and then **Fork this
  repository**. Gitango saves your changes in a new branch of your fork and shows
  the page to open the pull request.
* **On your computer:** fork the repository, push to your fork and open the pull
  request from there.

Turn on **Allow edits from maintainers** to let people with write access to the
original repository push to your branch.

### Templates

To start every description with the same text, add the file
`.tango/PULL_REQUEST_TEMPLATE.md` to the default branch. If you need several
templates, add them to the folder `.tango/PULL_REQUEST_TEMPLATE`, and people can
choose one.

Templates in a repository named `.tango` apply to all of your repositories that
don't have their own.

> [!TIP]
> Moving from GitHub? Your templates work without changes. See
> [Move from GitHub](move-from-github.md).

### Close issues

Write `fixes #12` in the description to close issue 12 when the pull request is
merged into the default branch. Gitango shows these issues in the sidebar. See
[the supported keywords](issues.md#close-an-issue-with-a-commit).

## The page of a pull request

| Tab | Shows |
| --- | --- |
| Conversation | The description, comments, reviews and other activity |
| Commits | The commits that will be merged |
| Checks | The results of [status checks](rules.md#status-checks) |
| Files changed | The changes, where you can [review](reviews.md) them |

To get the changes as text, add `.diff` or `.patch` to the address of the page.

To try the changes on your computer, use the number of the pull request. This also
works for pull requests from forks:

```sh
git fetch origin refs/pull/12/head
git switch --detach FETCH_HEAD
```

## Add commits

Push to the same branch, and the new commits are added to the pull request.
Comments stay at the right line. If the line was changed, the comment shows as
**Outdated**.

### Update the branch

If the base branch has new commits, select **Update branch** to add them to your
branch. The menu next to the button has two options:

| Option | Result |
| --- | --- |
| Update with a merge commit | Merges the base branch into your branch |
| Update with a rebase | Moves your commits on top of the base branch and force pushes |

If the button is missing, turn on **Suggest updating branches** in the settings
of the repository. It's always there if a rule requires branches to be up to
date.

### Resolve conflicts

A pull request with conflicts can't be merged.

1. Select **Resolve conflicts**.
2. In each file, keep the lines you want and delete the markers, which start with
   `<<<<<<<`, `=======` and `>>>>>>>`.
3. Select **Commit merge**.

Some conflicts can only be resolved with Git, such as a file that was changed in
one branch and deleted in the other. The page shows which ones. Merge the base
branch on your computer and push:

```sh
git switch your-branch
git fetch origin
git merge origin/main
git push
```

## Merge a pull request

You need write access. The box at the end of the conversation shows if something
is still missing, such as an approval.

| Method | Result |
| --- | --- |
| Create a merge commit | Adds all commits and a merge commit |
| Squash and merge | Combines the commits into one |
| Rebase and merge | Adds the commits one by one, without a merge commit |
| Fast forward | Moves the base branch to your latest commit without creating a new one. The branch must be up to date. |

Gitango signs the commits that it creates, so they show as **Verified**.

If you push the commits of a pull request to the base branch yourself, Gitango
marks it as merged.

### Commit messages

The message of a merge commit or squashed commit starts with the title and description
that you choose in the [settings](#settings). You can edit it before you merge.

To use your own message, add the file `.tango/merge-message.md` or
`.tango/squash-message.md` to the base branch:

```text
${{ pull.title }} (#${{ pull.number }})

${{ pull.description }}

${{ pull.co_authors }}
${{ pull.reviewed_by }}
```

The first line is the title. These values are available:

| Value | Content |
| --- | --- |
| `pull.title`, `pull.number`, `pull.description`, `pull.url` | What the pull request shows |
| `pull.author` | Username of the author |
| `pull.base`, `pull.head` | The names of the branches |
| `pull.labels` | List of the labels |
| `pull.issues` | List of the issues that it closes, such as `#12` |
| `pull.approved_by` | List of the usernames of everyone who approved it |
| `pull.commits` | The titles of all commits, one on each line |
| `pull.co_authors` | `Co-authored-by: Name <email>` for everyone else who wrote a commit |
| `pull.reviewed_by` | `Reviewed-by: Name <email>` for everyone who approved it |

You can use the [operators and functions](workflow-syntax.md#expressions) of workflows, for
example to add a line only if there's something to show:

```text
${{ contains(pull.labels, 'security') && 'This fixes a security problem.' || '' }}
```

Empty lines in a row are combined. If the file has an error, people with write access see
it when they open the file, and Gitango uses the message from the settings.

### Merge automatically

If requirements are missing, select **Enable auto merge**. Gitango merges the pull
request as soon as it meets all of them. Auto merge is turned off again when
someone without write access pushes commits, or when the base branch is changed.

An administrator of the repository needs to turn on **Allow auto merge** first.

### Merge queue

If many pull requests are merged into a branch, each one would have to be updated
and tested again after every merge. A merge queue does this for you.

Select **Add to merge queue**. Gitango tests each pull request together with the
ones before it and merges them in order. If the checks of a pull request fail or
it has conflicts, it's removed from the queue and the others continue.

To see the queue, go to **Pull requests > Merge queue**. People with admin access
can move a pull request to the front.

Add the rule **Require merge queue** to turn it on. See [Rules](rules.md).

### After the merge

* **Delete branch** removes a branch that isn't needed anymore. **Restore branch**
  brings it back.
* **Revert** opens a pull request that undoes the changes.
* **Cherry pick** opens a pull request with the same changes for another branch,
  such as an older version.

When a branch is deleted after the merge, open pull requests that should be merged
into it continue with the base branch of the merged one.

## Find pull requests

The search works the same as [for issues](issues.md#find-issues) and has more
filters:

| Filter | Finds pull requests |
| --- | --- |
| `is:merged`, `is:unmerged` | That were merged or not |
| `is:draft`, `draft:false` | That are drafts, or ready for review |
| `is:queued` | In a merge queue |
| `base:main`, `head:fix/login` | To or from a branch. Use `head:ada:fix/login` for a fork. |
| `review:none` | Without a review |
| `review:required` | Without an approval or requested changes |
| `review:approved`, `review:changes_requested` | With this result |
| `review-requested:@me` | Waiting for a review from you or one of your teams |
| `user-review-requested:@me` | Waiting for a review from you, without your teams |
| `team-review-requested:acme/web` | Waiting for a review from a team |
| `reviewed-by:ada` | That ada reviewed |
| `status:success` | With this result of the status checks. Others are `failure` and `pending`. |
| `merged:>2026-01-31` | Merged after a date |
| `sha:a1b2c3d` | With a commit |

To see your pull requests in all repositories, open the menu on your picture and
select **Your pull requests**.

## Settings

Go to **Settings > General > Pull requests**. You need admin access.

| Setting | Use |
| --- | --- |
| Merge methods | Turn off the ones you don't want |
| Commit messages | Choose what the messages of merge commits and squashed commits start with, or [write your own](#commit-messages) |
| Default method | The one that's selected by default |
| Allow auto merge | Let people merge pull requests as soon as they meet all requirements |
| Suggest updating branches | Show **Update branch** even if no rule requires it |
| Delete branches automatically | Delete branches after they're merged |

To require reviews or status checks, add [rules](rules.md).
