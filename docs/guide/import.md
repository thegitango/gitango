# Import a repository

The importer copies a repository from another server into a new one here, with
all its branches, tags and history. From GitHub, GitLab and Bitbucket it also
copies pull requests with their conversations, and from GitHub and GitLab issues,
releases and the wiki.

The copy is made in the background. You can close the page and come back later.

## Start an import

1. Click **+** at the top of any page, and then **Import a repository**.
2. Enter the address that you clone the repository with, such as
   `https://github.com/ada/engine.git`. Only HTTPS and HTTP addresses work.
3. Choose where it is:
   * **GitHub**, **GitLab** and **Bitbucket** also copy what you tick below them.
     They work with the public sites and with your own server.
   * **Any Git server** only copies branches and tags, from any other server.
4. Tick **Files in Git LFS** if the repository keeps large files in
   [Git LFS](large-files.md).
5. For a private repository, enter a username and a password or token that can
   read it.
6. Choose the owner, the name and the visibility, and click **Begin import**.

While it runs, the repository shows what's being copied and how much is done.
No one can push to it until the import has finished.

The password or token is kept encrypted, and deleted when the import has
finished. Only a [mirror](mirrors.md) keeps it, to sign in again each time.

## What's copied

| Part | GitHub | GitLab | Bitbucket | What you get |
| --- | --- | --- | --- | --- |
| Branches and tags | Yes | Yes | Yes | All of them, with their history |
| Files in Git LFS | Yes | Yes | Yes | The files that any branch or tag points to |
| Wiki | Yes | Yes | It has none | All pages with their history |
| Issues | Yes | Yes | It has none | With their numbers, comments, labels, milestones and assignees, and whether they're open or closed |
| Pull requests | Yes | Yes | Yes | With their commits, comments, reviews and approvals and comments on lines, and whether they're open, closed or merged |
| Releases | Yes | Yes | It has none | With their notes and files |

Imports don't send notifications or webhooks.

### Numbers

Issues and pull requests share their numbers here, so there's only one `#42`. On
GitHub and Bitbucket everything keeps its number, and `#42` in a comment or a
commit message still links to the same one.

GitLab counts issues and merge requests separately, so `#5` and `!5` can both
exist. Issues keep their numbers. A merge request keeps its number if it's higher
than the one of the last issue. Otherwise it gets a new one after the highest
number of the project, and its page says which number it had. For example, if the
last issue is `#120` and the last merge request is `!80`, then `!5` becomes `#125`.

This also applies when no issue has the number anymore, because the issue was deleted.
All merge requests up to the last issue follow the same rule, so you can always work
out the new number of an old link: add the highest number of the project to it.

The import changes `!5` to the new number in descriptions, comments, milestones and
release notes, so mentions still link to the right pull request. These stay as they
are:

* Commit messages, because changing them would change every commit after them.
* Code, and links with the full address of GitLab, which still open GitLab.

### What's left out

* Reactions, discussions, projects, boards, epics, the runs of workflows and
  pipelines, secrets and variables, webhooks and the rules of branches. Add them
  again here if you need them.
* Confidential issues and internal notes from GitLab. Everyone who can see the
  repository here could read them.
* Files in Git LFS that the other server doesn't have anymore.

After the import, the **Settings** of the repository show how much was copied and
how many confidential issues and files were left out.

### Authors

Gitango looks for each person from the other server here: first by email address,
and then by username. Comments and issues from people it finds are theirs here
too. For everyone else, you are the author, and the text starts with a line that
links to them, such as *Written by [ada](https://github.com/ada) on GitHub.*

* GitHub and GitLab only tell the public email address of a profile.
* Bitbucket Cloud doesn't tell addresses or unique usernames. Gitango finds the
  address of people in the latest 5,000 commits of the repository.
* Bitbucket Data Center tells the address of everyone.

If your colleagues create their accounts before the import, more of their work
is linked to them.

### Pull requests from forks

The commits of every pull request are copied, also from forks. The fork itself
isn't, so a pull request from a fork works like one whose fork was deleted: you
can read and review it, but no one can push to its branch here.

### Old pull requests without commits

GitLab deletes the commits of a merge request 14 days after it's merged or closed,
and Bitbucket deletes them with the branch. Gitango finds the changes in the
branches or in the merge commit if they're still there. Otherwise the conversation
is copied, and the pull request says that its changes are no longer available.

The same goes for comments on lines. If the commit was deleted, for example after a force
push, the comment is copied without the lines around it.

## GitHub

### Tokens

GitHub allows 60 requests an hour without a token, which is only enough
for the code and a few issues. Enter a token even for a public repository:

* A [fine grained token](https://github.com/settings/personal-access-tokens) with
  read access to **Contents**, **Issues**, **Pull requests** and **Metadata** of the
  repository.
* Or a classic token with the scope `repo` for a private repository, or no scope
  for a public one.

Enter it as the password. The username can be anything.

When the token reaches GitHub's rate limit, the import waits until it resets and
then continues automatically.

### GitHub Enterprise Server

Enter the address of the repository on your server, such as
`https://github.example.com/ada/engine.git`, and choose **GitHub**. Gitango finds
the API at `/api/v3` on the same server. Make a token there in the same way.

## GitLab

Enter the address of the project, such as `https://gitlab.com/acme/tools/engine`,
and choose **GitLab**. Projects on your own GitLab work in the same way.

Make a project, group or personal
[access token](https://docs.gitlab.com/user/profile/personal_access_tokens/) with the
scopes `read_api` and `read_repository`, and enter it as the password. A project or
group token needs the role Reporter or higher. You can leave the username empty.

Links in a release to files in the package registry of GitLab are downloaded as
files of the release. Other links are listed in its notes.

## Bitbucket Cloud

Enter the address of the repository, such as `https://bitbucket.org/acme/engine`,
and choose **Bitbucket**. Use one of these:

* An [access token](https://support.atlassian.com/bitbucket-cloud/docs/access-tokens/)
  of the repository, project or workspace, with permission to read repositories and
  pull requests. Enter it as the password and leave the username empty.
* An [API token](https://support.atlassian.com/bitbucket-cloud/docs/api-tokens/) of
  your account with the scopes `read:repository:bitbucket` and
  `read:pullrequest:bitbucket`. Enter it as the password, and the email address of
  your Atlassian account as the username.

Tasks become items that you can tick, at the end of the comment they belong to.

## Bitbucket Data Center

Enter the address that you clone the repository with, such as
`https://git.example.com/scm/eng/engine.git`, or the address of its page, and choose
**Bitbucket**.

Make an
[HTTP access token](https://confluence.atlassian.com/bitbucketserver/http-access-tokens-939515499.html)
with permission to read the repository, and enter it as the password. You can leave
the username empty.

Images and files in comments stay on your Bitbucket server, and the text links to
them.

## When an import fails

If the other server can't be reached, the password is wrong or something else
goes wrong, the repository shows the error. Click **Try again** to continue from
where it stopped, with new credentials if needed. You can also delete the
repository and start again.

Some servers are on a private network, such as `10.0.0.5` or a host name that
points there. Gitango only connects to them if your administrator allowed it,
with the setting [`outgoing.allowed_networks`](../admin/settings.md#outgoing-connections).

## Limits

* A file of a release or in Git LFS can be as large as your server allows for
  files in Git LFS. The import fails if a file is larger.
* The size limits of pushes don't apply to imports.

## With the API

```sh
curl -X PUT https://git.example.com/api/v1/repos/ada/engine/import \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"vcs": "github", "vcs_url": "https://github.com/ada/engine.git",
       "vcs_password": "github_pat_...", "parts": ["lfs", "issues", "pulls", "releases", "wiki"]}'
```

This creates the repository `ada/engine` and starts the import. Get its
progress with `GET /repos/ada/engine/import`, and retry a failed import with
 `PATCH /repos/ada/engine/import`. The [API reference](api.md#find-an-endpoint)
has all fields.
