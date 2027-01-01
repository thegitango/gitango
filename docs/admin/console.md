# Server settings on the website

Most settings are in the [configuration](settings.md). These can also be changed in
**Administration**, and take effect within a few seconds on every server without a restart.

## Name and logo

**Administration > Name and logo** changes the name in the top bar, page titles and emails,
and the logo in the top bar. Leave the name empty to use `name` from the configuration.

The logo can be a PNG, JPEG, GIF or WebP file up to 1 MB. Gitango shows it 28 pixels high
and keeps a copy that's at most 480 by 96 pixels. A wide logo with your company name works
best. Remove it to go back to the Gitango logo.

## Public pages

Turn on **Show pages about Gitango to visitors** in **Administration > Name and logo** if your
server is a public website for Gitango. It's off by default, and most company servers don't need it.

| Address | Page |
| --- | --- |
| `/` | A landing page for visitors. People who are signed in still get their home page. |
| `/downloads` | The files of the version that the server runs |
| `/compare` | Prices and features of Gitango, GitHub, GitLab and Bitbucket |

When it's off, visitors who open `/` are sent to the sign in page.

## Terms of service

Write the terms in Markdown in **Administration > Terms of service**. They're at `/terms`,
and every page links to them at the bottom.

Turn on **People have to accept the terms** to ask for them:

* People who sign up tick a box to accept them.
* Everyone else sees the terms before any other page until they accept them, or sign out.
  Git, the API and Actions keep working in the meantime, so builds and scripts don't stop.

When you change the terms, people don't have to accept them again unless you tick **Ask
everyone to accept them again**. Leave it off to fix a typo. The audit log shows who
accepted which version, and when.

## Banner

**Administration > Banner** shows one line at the top of every page, for example before
maintenance. It can have links and other Markdown.

| Option | Description |
| --- | --- |
| Kind | **Notice**, **Warning** or **Critical**. The last two stand out more. |
| Shown to | Everyone, or only people who are signed in. |
| Shown for | Until you remove it, or for a few hours or days. |
| People can hide the banner | People can close it with **×**. When you change the banner, it comes back for them. |

## Limits

**Administration > Limits** changes the largest file, push, Git LFS object, attachment,
package and Actions log, artifact and cache, the hourly limits for the API and search, and
the shortest time between two syncs of a mirror. Leave a field empty to use the
configuration. Enter `0` for no limit where the page allows it.

If you use a reverse proxy, its own limit for request bodies needs to be at least as high
as the largest push and file.

## Storage

**Administration > Storage** shows whether files are in the data folder or a
[bucket](storage.md), whether the bucket is available, the space used by each kind of file, and
the 10 largest repositories.

## Background jobs

Gitango sends emails and webhooks, compresses repositories and does other work in the
background. **Administration > Background jobs** shows failed, waiting and running jobs,
with the error of each failed one. You can retry or delete failed jobs, one by one or all
of a kind. Gitango retries a job up to 8 times with increasing delays, and deletes failed
jobs after 30 days.

**Scheduled** lists the tasks that run automatically, such as cleaning up old sessions,
with their last and next run. **Run now** starts one immediately.

Each of these actions is in the audit log.

## Nodes

**Administration > Nodes** lists the processes of Gitango that use this database,
on this machine and others, and marks the ones that stopped responding. See
[Several nodes](nodes.md#see-the-nodes).

## Export the audit log

**Export CSV** and **Export JSON** on the audit log download every entry that matches the
filters, newest first. JSON has one entry on each line. Organizations can export their own
audit log in the same way. The export itself is recorded in the audit log.

In CSV files, Gitango adds a `'` before text that starts with `=`, `+`, `-` or `@`, so that
spreadsheets don't run it as a formula.

## In the API

Tokens with `server:admin` can change all of this in the [API](../guide/api.md) too:
`/admin/limits`, `/admin/pages`, `/admin/appearance`, `/admin/terms`, `/admin/banner`,
`/admin/jobs`, `/admin/failed-jobs`, `/admin/scheduled-tasks`, `/admin/nodes` and
`/admin/storage`. Send `null` for a limit to use the configuration again. To announce
maintenance until 19:00 UTC, for example:

```sh
curl --request PATCH https://git.example.com/api/v1/admin/banner \
  --header "Authorization: Bearer gtp_..." \
  --json '{"text": "Git is read only from 18:00 to 19:00 UTC.", "kind": "warning", "ends_at": "2026-01-31T19:00:00Z"}'
```

Send the logo as the request body:

```sh
curl --request PUT https://git.example.com/api/v1/admin/appearance/logo \
  --header "Authorization: Bearer gtp_..." \
  --header "Content-Type: image/png" \
  --data-binary @logo.png
```

[Signing in as someone](users.md#sign-in-as-someone) only works on the website, since it
needs a reason that the person gets by email.
