# Security advisories

When someone finds a security problem in your project, you want to hear about it before everyone
else does. A security policy tells people how to reach you. Private reports let them describe the
problem on Gitango where only your administrators see it, and an advisory is how you work on a fix
and tell your users once it's ready.

A published advisory also warns the other repositories on this server that use an affected
version of your package.

## Security policy

Put a file named `SECURITY.md` in the folder `.tango`, at the root of the repository, or in the
folder `docs`. Gitango shows it under **Security > Policy**, and the first one it finds counts.
Write which versions get fixes and how people should report a problem.

To start one, go to **Security > Policy** and select **Add a policy**. The editor opens with a
template that fits your settings: it points to private reports if they're on, and to an email
address otherwise.

A `SECURITY.md` in the repository `.tango` of a user or an organization counts for all of their
repositories that don't have their own.

## Private reports

Private reports are off until an administrator turns them on. Go to **Settings > Security** of
the repository and turn on **Take private reports**. Organizations and the server have the same
setting for all their repositories.

Then everyone who can read the repository can go to **Security > Advisories** or the policy and
select **Report a problem**. The report has a summary, a description and, if the reporter knows
them, the affected packages, the severity and the [kind of mistake](#weaknesses). Only the
reporter and the administrators of the repository see it.

The administrators get a [notification](notifications.md) and an email. Each report is listed
under **Reported** in **Security > Advisories** until an administrator decides about it:

* **Accept report** turns it into a draft of an advisory. The reporter keeps working on it with
  you.
* **Close** ends it without publishing. It stays private, and you can reopen it later.

A person can send up to 10 reports an hour. Archived repositories don't take reports.

## Drafts

Administrators start an advisory with **Security > Advisories > New advisory**, or accept a
report. A draft is private, and you can work on it for as long as the fix takes.

Under **People**, add the users and teams who should help. They need read access to the
repository. They see the draft and can change it until it's published, but only administrators
decide about its state and its people. Comments on the advisory are for the same people, and stay
private after it's published.

### Packages

Add a row for each package and range of versions that have the problem. Write the affected
versions with one or two conditions:

| Affected versions | Means |
| --- | --- |
| `< 1.4.2` | All versions before 1.4.2 |
| `>= 1.0.0, < 1.4.2` | From 1.0.0 to the version before 1.4.2 |
| `<= 1.4.1` | Up to and with 1.4.1 |
| `= 1.4.0` | Only 1.4.0 |

Start a range with the first version that has the problem, so use `>=` instead of `>`. The
version with the fix is optional, and Gitango uses it to tell people what to update to. Name the
functions that have the problem if you know them, separated by commas.

All kinds of packages that Gitango [knows](dependencies.md#supported-files) work, Zuri packages
included.

### Severity

Choose a severity, or calculate it from the metrics of CVSS 3.1 with **Calculate it from CVSS
3.1**. Gitango then shows the score and the vector, such as
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N`.

### Weaknesses

The Common Weakness Enumeration names the kind of mistake, such as `CWE-22` for path traversal.
Type a word or a number in **Weaknesses** to find one. Gitango has the list of version 5.1 from
MITRE.

### CVE

If the problem has a number in the CVE list, add it. Gitango can't assign numbers itself. To get
one, ask a CVE Numbering Authority such as [MITRE](https://cveform.mitre.org) and add the number
when you have it.

### Credits

Name the people who found the problem or helped to fix it, and what they did. They need read
access to the repository. When the advisory is published, they get a notification and can accept
or decline. The advisory names them once they accept.

The reporter of a private report is credited as soon as they send it.

## Publish

When the fix is released, an administrator selects **Publish**. Then:

* Everyone who can read the repository sees the advisory under **Security > Advisories**. The
  comments and the people stay private.
* The advisory gets its code, such as `TANGO-2fq7-9xmc-hv3w`, in the
  [list of advisories](dependencies.md#look-up-a-problem) of the server.
* Repositories on this server that use an affected version get a
  [package alert](dependencies.md#alerts) with the version that fixes it.

This is true for public and internal repositories. Advisories of internal repositories are only
shown to people who are signed in. Advisories of a private repository stay in the repository and
don't raise alerts anywhere else. If a repository becomes private or is deleted, its advisories
leave the list of the server, and they come back if it becomes public or internal again, or is
restored.

Administrators can still change a published advisory, and the alerts follow the new versions.
If it turns out to be wrong, select **Withdraw**. It stays visible with a note, but doesn't raise
alerts anymore. This can't be undone.

## Notifications and webhooks

These people get a [notification](notifications.md) and an email, with the reason **Security
alerts**:

| What happens | Who |
| --- | --- |
| A private report arrives | The administrators of the repository |
| Someone comments | The administrators and the people on the advisory |
| The advisory is published | The same, and the people who are credited for it |

[Webhooks](webhooks.md#events) get the event `repository_advisory` when a report arrives and when
an advisory is published.

## Use the API

List, report, create and change advisories, publish them and add people with the
[API](api.md). The endpoints are the same as GitHub's, so tools made for GitHub's repository
advisories work here too. Gitango also has endpoints for the comments and for answering a credit.
Owners of an organization can list the advisories of all its repositories.
