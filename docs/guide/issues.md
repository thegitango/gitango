# Issues

Use issues to report bugs and plan features. For questions and ideas, use
[discussions](discussions.md).

## Open an issue

1. Open the repository and go to **Issues**.
2. Select **New issue**. If the repository has templates, choose one.
3. Enter a title and a description.
4. Select **Create issue**.

Everyone who can see a repository can open issues in it. With triage access, you
can also choose labels, assignees, a milestone and a due date.

Descriptions and comments use Markdown. Select **Preview** to see the result. To
add files, drop them on the text box, paste them or select **Attach files**.

### Refer to people, issues and commits

| Text | Result |
| --- | --- |
| `@ada` | Notifies ada |
| `@acme/design` | Notifies a team. Only members of the organization can do this. |
| `#12` | Links to issue 12 of the same repository |
| `ada/engine#12` | Links to an issue of another repository |
| `a1b2c3d` | Links to a commit |

When you mention an issue, it also shows up in the timeline of that issue.
Type `@` or `#` to get suggestions.

### Task lists

Write `- [ ]` at the start of a line to add a task. You can check it off without
editing the text, and lists of issues show how many tasks are done.

```markdown
- [x] Find the cause
- [ ] Write a test
```

## Organize issues

The sidebar of an issue has everything that helps you plan. You need triage
access to change it.

| Field | Use |
| --- | --- |
| Assignees | Up to 10 people who work on the issue |
| Labels | Categories, such as `bug` |
| Milestone | A group of issues with a common due date |
| Due date | When the issue should be done |
| Linked issues | Other issues that block this one, are blocked by it or are duplicates |

To change several issues at once, select them in the list and use the menus
above it.

### Labels

New repositories start with nine labels. To change them, go to **Issues >
Labels**. You need write access.

Owners of an organization can choose the labels of its new repositories in
**Settings > Labels**.

Pull requests can get labels automatically, [based on the files they
change](rules.md#labels).

### Milestones

1. Go to **Issues > Milestones** and select **New milestone**.
2. Enter a title and, if you want, a due date and a description.
3. Select **Create milestone**.

The milestone shows its progress as issues are closed. You need write access to
create or change milestones.

### Child issues

Split a large issue into smaller ones with **Child issues** below its
description. You can create a new child issue or add an existing one, also from
another repository. An issue has only one parent, and up to 100 child issues.

## Close an issue

Select **Close issue**. The menu next to the button has other reasons:

| Reason | Use |
| --- | --- |
| Completed | Done, fixed or resolved |
| Not planned | It won't be fixed or can't be reproduced |
| Duplicate | Another issue is about the same thing |

You can close your own issues. To close the issues of others, you need triage
access.

### Close an issue with a commit

Write `fixes #12` in a commit message. Gitango closes the issue when the commit
reaches the default branch. These words work, in uppercase or lowercase:

* `close`, `closes`, `closed`
* `fix`, `fixes`, `fixed`
* `resolve`, `resolves`, `resolved`

To close an issue of another repository, write `fixes ada/engine#12`. You need
triage access to that repository, or it has to be your own issue.

You can also write this in the description of a
[pull request](pull-requests.md#close-issues). The sidebar of the issue shows the
pull request, and the issue is closed after the merge.

## Find issues

The search box above the list accepts words and filters:

```text
is:open label:bug author:ada sort:updated-desc crash
```

| Filter | Finds issues |
| --- | --- |
| `is:open`, `is:closed` | That are open or closed |
| `is:locked`, `is:pinned` | That are locked or pinned |
| `is:blocked`, `is:blocking` | That wait for an open issue, or that others wait for |
| `author:ada` | That ada opened |
| `assignee:ada` | That are assigned to ada |
| `mentions:ada` | That mention ada |
| `commenter:ada` | That ada commented on |
| `involves:ada` | With any of the above |
| `label:bug` | With a label. Use `label:bug,crash` for either of them. |
| `milestone:"Version 2"` | In a milestone |
| `no:label`, `no:assignee`, `no:milestone`, `no:due` | Without a label, assignee, milestone or due date |
| `reason:completed` | That were closed for this reason. Others are `"not planned"` and `duplicate`. |
| `created:>2026-01-31` | Opened after a date. Also works with `updated`, `closed` and `due`. |
| `created:2026-01-01..2026-03-31` | Opened between two dates |
| `due:<@today` | That are overdue. `@today+7d` is a week from now. |
| `comments:>10` | With more than 10 comments. Also works with `reactions`. |
| `parent-issue:12` | That are child issues of issue 12 |
| `in:title crash` | With a word in the title. Also works with `body` and `comments`. |
| `repo:ada/engine`, `org:acme` | In a repository or organization. For searches in all repositories. |

Use `@me` for yourself, put `-` before a filter to exclude issues, and use quotes
for names with spaces. To sort the results, add `sort:` with `created`,
`updated`, `comments`, `reactions` or `due`, followed by `-asc` or `-desc`.

To keep a search, open **Saved searches** next to the search box, enter a name and
select **Save**. Only you can see your saved searches.

To see your issues in all repositories, open the menu on your picture and select
**Your issues**.

## Templates

Templates ask people for the information you need in an issue. Add them to the folder
`.tango/ISSUE_TEMPLATE` in the default branch.

> [!TIP]
> Moving from GitHub? Your templates and forms work without changes. See
> [Move from GitHub](move-from-github.md).

A Markdown template starts with its settings:

```markdown
---
name: Bug report
about: Something doesn't work
title: "Bug: "
labels: [bug]
assignees: [ada]
---

**Steps to reproduce**

**Version**
```

A form is a YAML file with fields to fill in:

```yaml
name: Bug report
description: Something doesn't work
labels: [bug]
body:
  - type: input
    id: version
    attributes:
      label: Version
      placeholder: "2.1"
    validations:
      required: true
  - type: dropdown
    id: system
    attributes:
      label: Operating system
      options: [Linux, macOS, Windows]
  - type: textarea
    id: steps
    attributes:
      label: Steps to reproduce
  - type: checkboxes
    attributes:
      label: Before you send this
      options:
        - label: I searched for similar issues
          required: true
```

The field types are `markdown`, `input`, `textarea`, `dropdown` and
`checkboxes`. If a template has an error, people with write access see it on the
page where they choose one.

Add `config.yml` to the same folder to require a template or to add links:

```yaml
blank_issues_enabled: false
contact_links:
  - name: Security problems
    url: https://example.com/security
    about: Please don't open an issue for these.
```

To use the same templates in all your repositories, add them to a repository
named `.tango`. Repositories with their own templates don't use these.

## Moderate conversations

| Action | Effect | Access |
| --- | --- | --- |
| Hide a comment | The comment is collapsed with a reason, such as spam | Triage |
| Lock a conversation | Only people with write access can comment | Write |
| Edit a comment | The comment shows that it was edited, with its earlier versions | Write |
| Delete a comment | The timeline shows who deleted it | Write |
| Delete an issue | The issue and its comments are permanently deleted | Admin |
| Block a user | They can't open issues or comment in your repositories, mention you or follow you | Your own account, or owner of the organization |

To block someone, go to **Settings > Blocked users**. For an organization, open
its settings.

## Pin or transfer an issue

Pin up to 3 issues to show them above the list. Select **Pin issue** in the
sidebar.

To move an issue to another repository of the same owner, select **Transfer
issue**. You need write access to both repositories. The old address redirects
to the new one. Labels and the milestone stay if the other repository has ones
with the same name.

## Saved replies

Save text that you write often in **Settings > Saved replies**. To use it, open
the saved replies menu above the text box.

## Turn off issues

Go to the repository's **Settings** and clear **Issues**. You need admin access.
Existing issues are kept and available again when you turn issues back on.
