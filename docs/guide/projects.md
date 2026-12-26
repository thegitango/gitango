# Projects

A project plans work across repositories. It lists issues, pull requests and drafts
in a table, on a board or on a roadmap, with fields that you add yourself, such as a
priority, an estimate or a sprint.

## Create a project

1. Select **New > Project**, or **New project** on the **Projects** tab of your
   profile or organization.
2. Choose the owner: you, or an organization that you're a member of.
3. Enter a title. For a project of an organization, you can start from one of its
   templates.
4. Choose the layout of the first view, and select **Create project**.

A new project is private. It has a **Status** field with the options Todo, In
progress and Done.

## Add items

* Type a title in the box below a view to add a draft. A draft lives only in the
  project, until you convert it to an issue.
* Paste a reference such as `acme/engine#12`, or the address of an issue or pull
  request, in the same box to add it.
* On the page of an issue or pull request, select **+** next to **Projects** in the
  sidebar.
* Let a [rule](#rules) add them.

Items keep their own order. Select the title of an item to open it with all of its
fields. A project can have up to 10,000 items, archived ones included.

To make a draft an issue, open it and select **Convert to an issue**. The issue gets
the title, the description and the assignees of the draft, and the item keeps its
place and its fields.

## Fields

Every project has these fields from the issues and pull requests: Title, Assignees,
Labels, Linked pull requests, Milestone, Repository, Reviewers, Parent issue and
Child issues. Change them on the issue or pull request.

Add your own in **Settings > Fields**. A project can have up to 50 fields, the built
in ones included.

| Kind | Values |
| --- | --- |
| Text | Up to 1,024 characters |
| Number | Whole or decimal numbers, which views can add up |
| Date | A day, such as a deadline |
| Single select | One of up to 50 options, each with a color and a description |
| Iteration | A period of time, such as a sprint of two weeks |

An iteration field starts with three iterations. Add more in its settings when you
need them, and change their dates if one runs longer.

In a table, double click a cell or press Enter on it to change the value of your own
fields. Press Enter to save, or Escape to cancel.

## Views

A project can have up to 50 views. Each one has a layout, a filter, the fields it
shows, a sort order and groups. Select **+** next to the views to add one, and **...**
to rename, move, duplicate or delete it.

* **Table**: one row for each item, with a column for each field.
* **Board**: one column for each option of a single select or iteration field,
  usually the status. Each column can have a limit, which turns its count red when
  more items are in it.
* **Roadmap**: one bar for each item, from its start date to its target date. Choose
  the date or iteration fields in **View options**.

Changes in **View options** or the filter only change what you see. Select **Save** to
keep them for everyone, or **Discard** to go back.

### Move items

In a view without a sort order, drag an item to another place. Dragging it to
another group or column also changes its value, such as its status.

You can also move an item without dragging, for example on a phone. Select the handle
of the row or card and use the buttons at the bottom of the page. With the keyboard,
press Space on the handle. Use the arrow keys to move the item, Space to drop it,
and Escape to cancel.

On a roadmap, drag a bar to move both dates, or its right edge to change the target
date. With the keyboard, the arrow keys move a bar by a day, and Shift with the arrow
keys changes the target date. You can also open the item and change its dates there.

## Filter items

Type words to find items by their title. Add `name:value` to filter by a field, and
put `-` in front to exclude items.

| Filter | Items |
| --- | --- |
| `status:"In progress"` | With this status |
| `assignee:@me` | Assigned to you |
| `-label:bug` | Without the label bug |
| `label:bug,security` | With one of the labels |
| `is:issue is:open` | Open issues |
| `is:pr is:merged` | Merged pull requests |
| `is:draft` | Drafts and draft pull requests |
| `reason:"not planned"` | Closed as not planned |
| `repo:acme/engine` | From one repository |
| `no:assignee` | Without an assignee |
| `has:estimate` | With a value in the field Estimate |
| `estimate:>3` | With an estimate larger than 3 |
| `estimate:1..5` | With an estimate from 1 to 5 |
| `target-date:<@today` | With a date before today |
| `updated:>@today-7d` | Changed in the last seven days |
| `last-updated:2w` | Changed in the last two weeks |
| `sprint:@current` | In the current iteration, or `@next` and `@previous` |

Field names are written in lowercase, with `-` for spaces. Put values with spaces in
quotes.

## Status updates

Post a status update on the **Status updates** page to report the progress of the
project: on track, at risk, off track, complete or inactive, with a start and target
date and a note. The latest status shows next to the title of the project.

Select **Subscribe** to get a [notification](notifications.md) for every new status
update. You subscribe when you create a project or post an update.

## Rules

Rules in **Settings > Rules** set values and add or archive items for you. Changes made
by rules show **Gitango** as the author.

| Rule | What it does |
| --- | --- |
| Item added to project | Sets a value for new issues and pull requests |
| Item reopened | Sets a value when an issue or pull request is reopened |
| Item closed | Sets a value when an issue or pull request is closed. On for new projects, with Done. |
| Pull request merged | Sets a value when a pull request is merged. On for new projects, with Done. |
| Code review approved | Sets a value when a review approves a pull request |
| Changes requested | Sets a value when a review asks for changes |
| Add issues and pull requests | Adds new and changed issues and pull requests of a repository that match a filter |
| Archive items | Archives items that match a filter, once a day |

A project can have up to five rules that add items. Each one watches one repository
of the owner of the project.

## Access

| Role | What people can do |
| --- | --- |
| Read | See the project and its items |
| Write | Also add items and change them, the fields and the views |
| Admin | Also change the settings, the access and the rules, and delete the project |

Only you can access projects of your account until you add people in **Settings >
Access**. In a project of an organization, owners are admins and members get the
base role, which is **Write** unless you change it. Give more access to people, and to
teams of the organization, in **Settings > Access**.

Everyone who can reach the server can see a public project, and only people with a role
can change it. Items from repositories that you can't see show as hidden, with only
the fields of the project.

## Show a project in a repository

Projects show on the **Projects** tab of the repositories that you choose, so
people can find them there. In **Settings**, add a repository of the same owner, or select
**Add** on the **Projects** tab of the repository.

## Templates

In **Settings** of a project of an organization, select **Template**. New projects of
the organization can then start with its fields, views, rules and text, and with its
drafts too if you choose.

## Close or delete a project

Closing a project keeps its items and views, and moves it to the closed projects.
Select **Close** in **Settings**, and **Reopen** to open it again.

Deleting a project removes its items, fields and views, but not the issues and pull
requests in it. Enter the title of the project to confirm.

## API and webhooks

The [REST API](api.md#add-an-issue-to-a-project) manages projects, items, fields,
views, rules and status updates, with the permissions `project:read` and
`project:write`. The [webhook](webhooks.md#events) events `projects_v2`,
`projects_v2_item` and `projects_v2_status_update` notify other services about changes.
