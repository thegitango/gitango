# Home page and activity

The home page shows the work that needs you, and what happened in the repositories that
you watch.

## Work that needs you

The first list on the home page has open issues and pull requests from all repositories:

* Pull requests that wait for your review, or for the review of a team you belong to
* Issues assigned to you
* Your own pull requests, with the state of their reviews and checks
* Other pull requests assigned to you

Each part has up to five, with the one that changed last at the top. Select **See all**
to get the rest. A review disappears from the list as soon as you submit it.

## What happened

Below it, **Activity** shows what other people did in the last 90 days:

* Everything in the repositories that you [watch](notifications.md#watch-a-repository)
* From people you follow: repositories that they created, starred, forked or made public,
  releases that they published, and issues, pull requests and discussions that they opened.
  Their comments and pushes aren't listed, unless you watch the repository.

Select **See all** to see older activity, or only the part from watched repositories or
from people you follow.

Your own activity is on your profile. Bots, people you have
[blocked](issues.md#moderate-conversations) and repositories that you ignore aren't listed.

## Activity of a repository

Open **Insights > Activity** in a repository. Everyone who can see the repository can open
the page. It lists:

* Pushes, also the ones that replaced the history of a branch
* Branches and tags that were created, deleted or moved
* Issues, pull requests, reviews, discussions and comments
* Releases and changes to the wiki
* Stars and forks

Choose a kind above the list, for example only pushes. The list of pushes also has the
ones that merged a pull request. To see what happened to a single branch, open the
**Branches** page and select the activity button next to the branch. This is the place to
look if commits are missing after a force push: the entry shows who pushed, and when.

A profile has an **Activity** tab with what the person did, and an organization has a page
with what happened in its repositories.

## Who can see it

You only see activity in repositories that you have access to. If you lose access to a
repository, its activity disappears from your home page and from all other lists. When a
private repository becomes public, its earlier activity becomes public too.

These lists never show who got access to a repository or lost it. Administrators of the
server find that in the [audit log](../admin/users.md#audit-log).

Gitango keeps activity for a year. If someone deletes a comment, an issue or a release,
the entries about it disappear right away.

## Use it in your own tools

The [API](api.md) has the same information as events with the types that GitHub uses, for
example `PushEvent` and `IssuesEvent`:

```console
curl https://git.example.com/api/v1/repos/ada/engine/events
```

To hear about something as soon as it happens, use [webhooks](webhooks.md).
