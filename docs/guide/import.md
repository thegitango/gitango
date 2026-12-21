# Import a repository

The importer copies a repository from another server into a new one here, with
all its branches, tags and history. From GitHub and GitHub Enterprise Server it
can also copy issues, pull requests, reviews, releases and the wiki.

The copy is made in the background. You can close the page and come back later.

## Start an import

1. Click **+** at the top of any page, and then **Import a repository**.
2. Enter the address that you clone the repository with, such as
   `https://github.com/ada/engine.git`. Only HTTPS and HTTP addresses work.
3. Choose where it is:
   * **Any Git server** copies branches and tags, from GitLab, Bitbucket, Gitea or
     any other server.
   * **GitHub** also copies what you tick below it.
4. Tick **Files in Git LFS** if the repository keeps large files in
   [Git LFS](large-files.md).
5. For a private repository, enter a username and a password or token that can
   read it.
6. Choose the owner, the name and the visibility, and click **Begin import**.

While it runs, the repository shows what's being copied and how much is done.
Nobody can push to it until the import has finished.

The password or token is kept encrypted, and deleted when the import has
finished. Only a [mirror](mirrors.md) keeps it, to sign in again each time.

## What's copied from GitHub

| Part | What you get |
| --- | --- |
| Branches and tags | All of them, with their history |
| Files in Git LFS | The files that any branch or tag points to |
| Wiki | All pages with their history |
| Issues | With their numbers, comments, labels, milestones and assignees, and whether they're open or closed |
| Pull requests | With their numbers, commits, comments, reviews and comments on lines, and whether they're open, closed or merged |
| Releases | With their notes and files |

Issues and pull requests share their numbers here as on GitHub, so `#42` in a
comment or a commit message still links to the same one.

These aren't copied: reactions, discussions, projects, the runs of workflows,
secrets and variables, webhooks and the rules of branches. Add them again here
if you need them. Nobody gets notifications about what was imported, and no
webhooks are sent for it.

### Who wrote what

Gitango looks for each person from GitHub here: first by the public email address
of their GitHub profile, and then by their username. Comments and issues from
people it finds are theirs here too. For everyone else, you are the author, and
the text starts with a line that links to them on GitHub, such as
*Written by [ada](https://github.com/ada) on GitHub.*

If your colleagues create their accounts before the import, more of their work
is linked to them.

### Pull requests from forks

The commits of every pull request are copied, also from forks. The fork itself
isn't, so a pull request from a fork works like one whose fork was deleted: you
can read and review it, but nobody can push to its branch here.

### Tokens

GitHub allows 60 requests an hour without a token, which is enough for little
more than the code. Enter a token even for a public repository:

* A [fine grained token](https://github.com/settings/personal-access-tokens) with
  read access to **Contents**, **Issues**, **Pull requests** and **Metadata** of the
  repository.
* Or a classic token with the scope `repo` for a private repository, or no scope
  for a public one.

Enter it as the password. The username can be anything.

When GitHub says that the token has made too many requests, the import waits
until GitHub allows more, and then goes on by itself.

### GitHub Enterprise Server

Enter the address of the repository on your server, such as
`https://github.example.com/ada/engine.git`, and choose **GitHub**. Gitango finds
the API at `/api/v3` on the same server. Make a token there in the same way.

## When an import stops

If the other server can't be reached, the password is wrong or something else
goes wrong, the repository shows what happened. Click **Try again** to go on from
where it stopped, with other credentials if needed. What was copied is kept.

Or delete the repository and start again.

Some servers are on a private network, such as `10.0.0.5` or a host name that
points there. Gitango only connects to them if your administrator allowed it,
with the setting [`outgoing.allowed_networks`](../admin/settings.md#outgoing-connections).

## Limits

* A file of a release or in Git LFS can be as large as your server allows for
  files in Git LFS. A larger one stops the import.
* The size limits of pushes don't apply to imports.

## With the API

```sh
curl -X PUT https://git.example.com/api/v1/repos/ada/engine/import \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"vcs": "github", "vcs_url": "https://github.com/ada/engine.git",
       "vcs_password": "github_pat_...", "parts": ["lfs", "issues", "pulls", "releases", "wiki"]}'
```

This creates the repository `ada/engine` and starts the import. Ask for its
progress with `GET /repos/ada/engine/import`, and try again after it stopped
with `PATCH /repos/ada/engine/import`. The [API reference](api.md#find-an-endpoint)
has all fields.
