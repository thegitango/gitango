# Security advisories

A security policy tells people how to report a vulnerability in your project. With private
reports, they can report it on Gitango, where only your administrators see it. You can then work
on a fix in a draft advisory, and publish it when the fix is ready.

Repositories on this server that use an affected version of your package get an alert when you
publish an advisory.

## Security policy

Put a file named `SECURITY.md` in the folder `.tango`, at the root of the repository, or in the
folder `docs`. Gitango shows the first one it finds under **Security > Policy**. Describe which
versions are supported and how people should report a vulnerability.

To start one, go to **Security > Policy** and select **Add a policy**. The editor opens with a
template that fits your settings: it points to private reports if they're on, and to an email
address otherwise.

A `SECURITY.md` in the repository `.tango` of a user or an organization applies to all of their
repositories that don't have their own.

## Private reports

Private reports are off until an administrator turns them on. Go to **Settings > Security** of
the repository and turn on **Allow private vulnerability reports**. Organizations and the server
have the same setting for all their repositories.

Then everyone who can read the repository can go to **Security > Advisories** or the policy and
select **Report a vulnerability**. The report has a summary and a description. The affected
packages, the severity and the [weaknesses](#weaknesses) are optional. Only the reporter and the
administrators of the repository can see it.

The administrators get a [notification](notifications.md) and an email. Each report is listed
under **Reported** in **Security > Advisories** until an administrator accepts or closes it:

* **Accept report** turns it into a draft of an advisory. The reporter keeps working on it with
  you.
* **Close** ends it without publishing. It stays private, and you can reopen it later.

A person can send up to 10 reports an hour. Archived repositories don't accept reports.

## Drafts

Administrators start an advisory with **Security > Advisories > New advisory**, or accept a
report. A draft is private, and you can work on it for as long as the fix takes.

Under **People**, add the users and teams who should help. They need read access to the
repository. They see the draft and can change it until it's published, but only administrators
decide about its state and its people. Comments on the advisory are for the same people, and stay
private after it's published.

### Packages

Add a row for each affected package and range of versions. Write the affected versions with one
or two conditions:

| Affected versions | Means |
| --- | --- |
| `< 1.4.2` | All versions before 1.4.2 |
| `>= 1.0.0, < 1.4.2` | From 1.0.0 to the version before 1.4.2 |
| `<= 1.4.1` | Up to and including 1.4.1 |
| `= 1.4.0` | Only 1.4.0 |

Start a range with the first affected version, so use `>=` instead of `>`. The fixed version is
optional. If you enter it, alerts show which version to update to. You can also list the affected
functions, separated by commas.

All kinds of packages that Gitango [knows](dependencies.md#supported-files) work, Zuri packages
included.

### Severity

Choose a severity, or calculate it from the metrics of CVSS 3.1 with **Calculate it from CVSS
3.1**. Gitango then shows the score and the vector, such as
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N`.

### Weaknesses

The Common Weakness Enumeration (CWE) lists types of weaknesses, such as `CWE-22` for path traversal.
Type a word or a number in **Weaknesses** to find one. Gitango uses version 5.1 of the list.

### CVE

If the vulnerability already has a CVE ID, add it. Gitango can't assign CVE IDs. To get one, ask a
CVE Numbering Authority such as [MITRE](https://cveform.mitre.org).

### Credits

Add the people who found the vulnerability or helped to fix it, and what they did. They need read
access to the repository. When the advisory is published, they get a notification and can accept
or decline. The advisory names them once they accept.

The reporter of a private report is credited automatically.

## Publish

When the fix is released, an administrator selects **Publish**. Then:

* Everyone who can read the repository sees the advisory under **Security > Advisories**. The
  comments and the people stay private.
* The advisory gets its code, such as `TANGO-2fq7-9xmc-hv3w`, in the
  [list of advisories](dependencies.md#browse-advisories) of the server.
* Repositories on this server that use an affected version get a
  [package alert](dependencies.md#alerts) with the version that fixes it.

This is true for public and internal repositories. Advisories of internal repositories are only
shown to people who are signed in. Advisories of a private repository stay in the repository and
don't raise alerts anywhere else. If a repository becomes private or is deleted, its advisories
are removed from the list of the server. They're added again if the repository becomes public or
internal again, or is restored.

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
