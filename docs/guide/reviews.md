# Review changes

Everyone who can see a pull request can review it. Approvals only count for the
rules of a branch if the reviewer has write access.

## Review a pull request

1. Open the pull request and go to **Files changed**.
2. Select the button next to a line to comment on it. To comment on several
   lines, drag over them.
3. Select **Start a review** to collect your comments, or **Comment** to send a
   single one right away.
4. When you're done, select **Review changes**, choose a result and select
   **Submit review**.

| Result | Use |
| --- | --- |
| Comment | Give feedback without a decision |
| Approve | The changes can be merged |
| Request changes | Something has to be changed first |

Only you can see the comments of a review that you haven't submitted. People get
one notification for the whole review.

You can't approve your own pull request.

### Keep track of files

Select **Viewed** when you're done with a file. It's collapsed, and the bar at the
top shows your progress. If the file changes later, it isn't viewed anymore.

To see only what's new, open **Changes from** and select **Since your last
review**.

### Suggest a change

Select **Suggest a change** above the text box of a comment and edit the lines.
This adds a block like the following one:

````markdown
```suggestion
const retries = 3;
```
````

The author can commit it with **Apply suggestion**. To commit several at once,
select **Add to batch** on each of them and then **Apply suggestions**. You're
listed as a co-author of the commit.

### Conversations

Reply to a comment to continue the conversation. Select **Resolve conversation**
when it's done. The author of the pull request and people with write access can do
this.

## Ask for a review

Select the gear next to **Reviewers** in the sidebar and choose people or teams.
You need triage access. If you opened the pull request, you can always choose
reviewers.

Reviewers get a notification. To ask again after you made changes, select the
button next to their name.

### Code owners

Code owners are asked for a review when a pull request changes their files. List
them in the file `.tango/CODEOWNERS`:

```text
# The last matching line applies.
*                 @ada
/docs/            @acme/writers
*.sql             @ada dee@example.com
/src/generated/
```

The file can also be in the main folder or in `docs`.

Each line has a pattern and the owners of these files. The patterns work like in
`.gitignore`, but can't start with `!`. Files without an owner, such as the ones in
`/src/generated/` above, don't need a review.

Owners need write access to the repository. If a line has an error, people with
write access see it when they open the file.

> [!TIP]
> Moving from GitHub? Your `CODEOWNERS` file works without changes. See
> [Move from GitHub](move-from-github.md).

Code owners aren't asked while a pull request is a draft. To make their approval a
requirement, turn on **Require review from code owners** in a
[rule](rules.md).

#### Sections

Sections group owners, and can require more than one approval:

```text
*.ts              @ada

[Security][2] @acme/security @ben
/auth/
/billing/keys/    @acme/security @cy

[Docs]
*.md              @acme/writers

^[Design]
*.css             @dee
```

| Line | Effect |
| --- | --- |
| `[Docs]` | Starts a section. It needs one approval for each file. |
| `[Security][2]` | The section needs two approvals, or any number up to 10 |
| `[Security] @ada @ben` | These are the owners of all lines in the section that don't have any |
| `^[Design]` | The owners are asked for a review, but their approval isn't required |

The last matching line of every section applies. Above, `auth/login.ts` needs an approval
from `@ada` and two from the owners of the security section. One person can approve for
several sections.

Authors can't approve their own pull request, so add more owners than a section needs.
Sections with the same name are combined, and the highest number applies. To start a
pattern with a bracket, write a slash first, such as `/[Dd]ocs @ada`.

Sections only work in `.tango/CODEOWNERS`.

#### Approvals without owners

To require a number of approvals for some files, see
[Rules for files](rules.md#rules-for-files).

## Dismiss a review

People with write access can dismiss an approval or requested changes, for example
if the reviewer is away. Select **Dismiss review** next to the review and enter a
reason.

Rules can also dismiss approvals when someone pushes new commits.
