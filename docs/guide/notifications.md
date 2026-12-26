# Notifications

Gitango notifies you about issues, pull requests, discussions, releases and
[snippets](snippets.md#comments) that you follow, on the website and by email.

## What you get

You get notifications about an issue, pull request or discussion when you:

* started it or commented on it
* are assigned to it
* are mentioned, or a team you belong to is
* are asked to review it, or a team you belong to is
* select **Subscribe** in its sidebar
* watch the repository

For pull requests, this includes reviews, merges and new commits. If you only
watch the repository, you aren't notified about new commits.

You get notifications about comments on your snippets, and on the snippets you
commented on or were mentioned in, and about the status updates of the
[projects](projects.md#status-updates) that you subscribed to.

You also get one if a run that you started fails, if you can approve a
[deployment](deployments.md#protect-an-environment) that is waiting, or if you can
apply changes of a [settings file](settings-file.md#who-can-apply-changes).

Select **Unsubscribe** in the sidebar to stop the ones about a single conversation. You
get notifications again if someone mentions or assigns you, or when you comment.

## Watch a repository

Use the **Watch** menu at the top of a repository:

| Option | Notifications |
| --- | --- |
| Participating and mentions | Only conversations you take part in or are mentioned in |
| All activity | All issues, pull requests, discussions and releases |
| Ignore | None, not even for mentions |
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
| Unread | Notifications you haven't opened yet |
| Saved | Notifications you saved for later |
| Done | Notifications you marked as done |

Each issue, pull request and discussion has one notification. A new comment marks it
as unread and moves it back to the inbox. Opening the page marks it as read.

Notifications that are done are deleted after 150 days without new activity,
unless you saved them.

## Email

Go to **Settings > Notifications** to choose which notifications you also get by
email:

| Option | Emails |
| --- | --- |
| Issues, pull requests and discussions you take part in | When you opened it, commented, or were assigned, mentioned or asked for a review. Comments on snippets and status updates of projects are included. |
| Repositories you watch | New issues, pull requests, discussions, comments and releases, and changes of the wiki if you selected them |
| Your own activity | A copy of your own comments, issues and pull requests |
| Workflow runs and approvals | A workflow run that you started fails, a deployment is waiting for your review, or a [settings file](settings-file.md#who-can-apply-changes) is waiting for you to apply it |
| Security alerts | A repository that you administer uses a [vulnerable package](dependencies.md#alerts), contains a [secret](secrets.md#alerts) or has [new code scanning alerts](code-scanning.md#alerts), or you pushed a secret yourself. Also [private reports and advisories](security-advisories.md#notifications-and-webhooks) that you work on or are credited for. |

Emails about the same page belong to one conversation, so email apps show them
together. Each email has a link to unsubscribe.

### Reply by email

If your server supports it, you can reply to a notification to add a comment. If
the email is about a comment on a line of code or in a discussion, your reply is added
to that conversation. The footer of the email says whether you can reply. Quoted text,
signatures and attachments aren't included.

Don't forward these emails. The reply address belongs to your account.
