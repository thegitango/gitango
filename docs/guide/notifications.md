# Notifications

Gitango notifies you about issues, pull requests and releases that matter to you,
on the website and by email.

## What you get

You get notifications about an issue or pull request when you:

* opened it or commented on it
* are assigned to it
* are mentioned, or a team you belong to is
* are asked to review it, or a team you belong to is
* select **Subscribe** in its sidebar
* watch the repository

For pull requests, this includes reviews, merges and new commits. If you only
watch the repository, you aren't notified about new commits.

You also get one if a run that you started fails, if you can approve a
[deployment](deployments.md#protect-an-environment) that is waiting, or if you can
apply changes of a [settings file](settings-file.md#who-can-apply-changes).

Select **Unsubscribe** to stop the ones about an issue or pull request. You get
notifications again if someone mentions or assigns you, or when you comment.

## Watch a repository

Use the **Watch** menu at the top of a repository:

| Option | Notifications |
| --- | --- |
| Participating and mentions | Only conversations you take part in or are mentioned in |
| All activity | All issues, pull requests and releases |
| Ignore | None, not even mentions |
| Custom | The events you select, and conversations you take part in |

Gitango only notifies you about changes of the [wiki](wikis.md) if you select
**Custom**, then **Wiki**.

You automatically watch repositories that you create and the ones that someone
adds you to with write access. To change this, go to **Settings >
Notifications**. The same page lists all repositories you watch.

## Read your notifications

Select the bell at the top of the page. It has a dot when something is unread.

| View | Shows |
| --- | --- |
| Inbox | Everything you haven't marked as done |
| Unread | What you haven't opened yet |
| Saved | What you saved for later |
| Done | What you marked as done |

Each issue and pull request has one notification. A new comment marks it as unread
and moves it back to the inbox. Opening the issue marks it as read.

Notifications that are done are deleted after 150 days without new activity,
unless you saved them.

## Email

Go to **Settings > Notifications** to choose which notifications you also get by
email:

| Option | Emails |
| --- | --- |
| Issues and pull requests you take part in | When you opened it, commented, or were assigned, mentioned or asked for a review |
| Repositories you watch | New issues, pull requests, comments and releases, and changes of the wiki if you selected them |
| Your own activity | A copy of what you write yourself |
| Workflow runs and approvals | A workflow run that you started fails, a deployment is waiting for your review, or a [settings file](settings-file.md#who-can-apply-changes) is waiting for you to apply it |

Emails about the same issue belong to one conversation, so email apps show them
together. Each email has a link to unsubscribe.

### Reply by email

If your server supports it, you can reply to a notification to add a comment. If
the email is about a single comment on a line of code, your reply continues that
conversation. The footer of the email says whether you can reply. The quoted text and your signature are
left out, and attachments aren't added.

Don't forward these emails. The reply address belongs to your account.
