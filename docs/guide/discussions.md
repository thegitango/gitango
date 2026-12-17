# Discussions

Use discussions for questions, ideas and announcements. Issues are for work that
someone will do, and discussions are for everything you want to talk about.

## Turn discussions on

Discussions are off in new repositories. You need admin access to turn them on:

1. Go to **Settings > General**.
2. Select **Discussions**, then **Save changes**.

You can also do this in the [settings file](settings-file.md#details). If you turn
discussions off, they're kept and come back when you turn them on again.

## Start a discussion

1. Open the repository and go to **Discussions**.
2. Select **New discussion**, then a category.
3. Enter a title and a description.
4. Select **Start discussion**.

Everyone who can see the repository can start discussions, comment and vote. Texts
use Markdown, and [mentions and links](issues.md#refer-to-people-issues-and-commits)
work like in issues. A discussion, an issue and a pull request never have the same
number, so `#12` always links to the right one.

## Reply and vote

Select **Write a reply** below a comment to answer it. A comment at the end of the page
starts a new thread.

Select the arrow below a description or a comment to vote for it. To see the best
comments first, select **Most votes** above the comments.

## Mark the answer

In categories for questions, one comment or reply can be the answer. Select **Mark as
answer** below it. The answer is then also shown below the question, and the list of
discussions shows **Answered**.

You can do this if you asked the question or have triage access.

## Categories

Each discussion belongs to a category. You start with these:

| Category | Format |
| --- | --- |
| Announcements | Announcement |
| General | Open discussion |
| Ideas | Open discussion |
| Q&A | Question and answer |
| Show and tell | Open discussion |

The format decides what people can do:

| Format | Use |
| --- | --- |
| Open discussion | For conversations that have no right or wrong answer |
| Question and answer | For questions, where one comment can be marked as the answer |
| Announcement | Only people with maintain access can start a discussion, and everyone can comment |

To add, edit, sort or delete categories, go to **Settings > Discussions**. You need
maintain access. A repository can have up to 25 categories. When you delete one, choose a
category for its discussions.

To move a discussion to another category, change **Category** in its sidebar. You need
triage access.

## Manage discussions

| To | You need |
| --- | --- |
| Edit or close a discussion | To be its author. To edit others, write access. To close others, triage access. |
| Change labels | Triage access |
| Pin up to 3 discussions above the list | Write access |
| Lock a discussion, or transfer it to another repository | Write access |
| Delete a discussion | Admin access |

When you close a discussion, you can choose a reason:

| Reason | Use |
| --- | --- |
| Resolved | The topic is settled |
| Outdated | It isn't relevant anymore |
| Duplicate | Another discussion is about the same topic |

If you delete a comment that has replies, the replies stay.

### Convert an issue

If an issue is a question or an idea, select **Convert to discussion** in its sidebar and
choose a category. With **Convert to issue**, you can turn a discussion into an issue. You
need write access for both.

The number, comments and labels stay, and the old address leads to the new page.

| Conversion | Removed |
| --- | --- |
| Issue to discussion | Assignees, milestone, due date and linked issues |
| Discussion to issue | Votes and the mark of the answer. Replies become comments. |

## Find discussions

The search box above the list accepts words and filters:

```text
is:open is:unanswered label:setup author:ada
```

| Filter | Finds discussions |
| --- | --- |
| `is:answered`, `is:unanswered` | With or without an answer. Only for questions. |
| `category:ideas` | In a category |
| `reason:outdated` | That were closed for this reason. Others are `resolved` and `duplicate`. |
| `sort:votes-desc` | With the most votes first |

The [filters for issues](issues.md#find-issues) work too, except the ones for assignees,
milestones, due dates and linked issues.

To see your discussions in all repositories, open the menu on your picture and select
**Your discussions**.

## Get notified

You get notifications about discussions that you start, comment on or are mentioned in.
To get them for all new discussions, open the **Watch** menu of the repository, select
**Custom** and then **Discussions**. If you reply to an email about a comment, your text is
added to the same thread. See [Notifications](notifications.md).

To tell other programs, use the events `discussion` and `discussion_comment` of
[webhooks](webhooks.md#events) or [workflows](workflow-syntax.md#other-events).
