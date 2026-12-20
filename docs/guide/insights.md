# Insights

Open **Insights** in the sidebar of a repository to see what happened in it and who
worked on it. Everyone who can see the repository can open these pages. Only **Traffic**
needs write access.

| Page | Shows |
| --- | --- |
| Summary | Commits, releases, pull requests and issues of the last 24 hours, 7 days or 30 days |
| Contributors | Who made the commits, and when |
| Commits | Commits of the last 12 months by week and by day, and the time of day |
| Changed lines | Lines that were added and deleted |
| Forks | The forks that you can see |
| Dependencies | The [packages](dependencies.md#list-all-packages) that the repository uses |
| Traffic | Visits, clones, popular pages and the sites that people came from |
| Activity | Pushes, issues, pull requests and everything else that [people did](activity.md) |

Point at a column to see its number. With a keyboard, move to the chart and use the arrow
keys. Select **Show as a table** below a chart to get the numbers as text, for example to
copy them to a spreadsheet.

## What counts

Except for pull requests and issues, the numbers come from the commits on the default
branch:

* Merge commits don't count. Their changes already count in the commits that they merge.
* Commits have the date and the time zone of their author. A commit that you made last
  week counts for last week, also if you push it today.
* Weeks start on Sunday.

New commits are counted in the background after each push, so it can take a moment until
they appear. If someone rewrites the history or changes the default branch, commits that
are no longer on it disappear from the numbers.

If a repository has more than 50,000 commits when it's pushed for the first time, the
lines of these commits aren't counted. The lines of later ones are.

## Who a commit belongs to

Gitango finds the account by the email address in the commit. All confirmed addresses of
an account count for the same person, also the one for people who
[hide their address](account.md#email-addresses). Commits with any other address appear
under the name in the commit.

If your commits are missing, add the address that you use in Git in **Settings >
Emails** and confirm it. You don't need to push them again.

Co-authors count too. Name them at the end of the commit message:

```text
Make the brakes react faster

Co-authored-by: Ben <ben@example.com>
```

## Traffic

The page has the numbers of the last 14 days, with days in UTC. New visits appear after a
few seconds.

A visit counts if someone opens a page of the repository in a browser. Visits to its
settings and insights don't count, and neither do search engines and other programs. A
clone counts if someone gets the repository for the first time over HTTP or SSH. Later
fetches don't count, and neither do the jobs of [Gitango Actions](actions.md).

Everyone counts once a day, even if they come back several times. Someone who comes back
on another day counts again, because Gitango doesn't keep who they were. To recognize
visitors during the day, it stores a hash that can't be traced back to them, and deletes
it when the day is over.

**Referring sites** are the websites with a link that someone followed. Only the name of
the site is kept.

## In the API

The API has the same numbers, at the addresses that GitHub uses for them:

```sh
curl https://git.example.com/api/v1/repos/ada/engine/stats/contributors \
  --header "Authorization: Bearer gtp_..."
```

While the history of a repository is read for the first time, the answer has the status
`202` and no content. Send the request again after a few seconds.
