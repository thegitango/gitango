# Repositories

## Create a repository

1. Select **New > Repository**.
2. Choose the owner: you, or one of your organizations.
3. Enter a name and choose who can see it.
4. Optionally, add a README, a `.gitignore` file and a license.
5. Select **Create repository**.

To push an existing project, leave the files out. The page of an empty
repository shows the commands to run. See [Clone and push](git.md), or
[Move from GitHub](move-from-github.md).

## Visibility

| Visibility | Who can view and clone it |
| --- | --- |
| Private | Only people and teams you give access |
| Internal | Everyone with an account on your server |
| Public | Anyone who can reach your server, also without an account |

You can change this in **Settings > General** under **Danger zone**.

## Access levels

Go to **Settings > Access** to give people access. You can add them by username
or email address. They get an email with a link to the repository. If an email
address has no account yet, it gets an invitation.

In an organization, you can also add teams, and members may already have access.
See [Organizations](organizations.md#access-to-repositories).

| Level | Allows |
| --- | --- |
| Read | View and clone the repository, and comment |
| Triage | Manage issues and pull requests |
| Write | Push to the repository and merge pull requests |
| Maintain | Change the description, website and other general settings |
| Admin | Everything, including access, deploy keys, renaming and deletion |

Each level includes the ones above it. The owner of a repository and the owners
of its organization always have admin access.

To leave a repository that was shared with you, go to **Settings >
Repositories** in your account.

## Topics

Topics describe what a repository is about, such as `zuri` or `web-server`. Select a topic
to see all repositories that have it, or open `/topics` on your server for the whole
list.

Add them in **Settings > General**, with commas or spaces between them. A repository can
have up to 20 topics with up to 50 lowercase letters, numbers and hyphens. You need
maintain access. The topics of a private repository are only shown to people who have
access to it.

## Stars

Select **Star** on the main page of a repository to show that you like it, or to find it
again later. **Stars** in the sidebar has all repositories that you starred. Your profile
shows them too, but others only see the ones they have access to.

A star doesn't turn on notifications. To get them, [watch](notifications.md) the
repository.

[Explore](search.md#explore) lists the repositories with the most new stars.

## Forks

A fork is your own copy of a repository. Use one to propose changes to a
repository that you can't push to: push to your fork and open a
[pull request](pull-requests.md).

Open the repository and select **Fork**. You and each of your organizations can
have one fork of a repository. A fork starts with the same visibility as the
original and can't be more visible than it.

### Update a fork

The main page of a fork shows how many commits the branch is ahead of and behind
the original. To add the new commits of the original, select **Sync fork >
Update branch**. If your branch has commits of its own, this creates a merge
commit.

If both changed the same lines, the branch can't be updated automatically. Merge
it on the command line:

```sh
git remote add upstream ssh://git@git.example.com:2222/ada/engine.git
git fetch upstream
git merge upstream/main
git push
```

**Discard commits** removes the commits that only your branch has, so that it
matches the original again.

## Templates

A template lets you start new repositories with the same files. Turn on
**Template repository** in **Settings > General**, and others can select **Use
this template** on its main page. The new repository doesn't include the
history.

## The .tango folder

Gitango reads these files from the default branch, and workflows also from other
branches:

| File or folder | Used for |
| --- | --- |
| `.tango/workflows` | [Test, build and deploy with Actions](actions.md) |
| `.tango/CODEOWNERS` | [Request reviews from code owners](reviews.md#code-owners) |
| `.tango/ISSUE_TEMPLATE` | [Templates and forms for issues](issues.md#templates) |
| `.tango/PULL_REQUEST_TEMPLATE.md` | [The description of new pull requests](pull-requests.md#templates) |
| `.tango/merge-message.md`, `.tango/squash-message.md` | [The messages of merges](pull-requests.md#commit-messages) |

To share templates between all your repositories, add them to the folder `.tango`
of a repository that is also named `.tango`.

The attributes in `.gitattributes` change how files
[are counted and highlighted](code.md#languages), and set
[rules for them](rules.md#rules-for-files).

> [!TIP]
> Moving from GitHub? Your repository works without changes. See
> [Move from GitHub](move-from-github.md).

## Deploy keys

A deploy key gives a server or build tool access to one repository, without a
user account.

1. Create an SSH key on the server.
2. In the repository, go to **Settings > Deploy keys** and select **New deploy
   key**.
3. Paste the public key. Select **Allow write access** if the server needs to
   push.

A deploy key only works for one repository. Create a separate key for each one.

## Rename a repository

Change the name in **Settings > General**. Links and Git addresses with the old
name redirect to the new one until another repository uses that name. When you
push to the old address, Git shows the command to update your remote.

## Transfer a repository

Select **Transfer** in **Settings > General** to move a repository to another
user or organization. See
[Transfer a repository](organizations.md#transfer-a-repository).

## Default branch

The default branch is the one people see first and get when they clone. It's
`main`, or the first branch that you push if your project uses another name. You
can choose a different one in **Settings > General**. The default branch can't
be deleted.

## Protect branches

Add [rules](rules.md) to require reviews and status checks, or to block force
pushes. In **Settings > General > Pull requests**, you can choose
[how pull requests are merged](pull-requests.md#settings).

## Connect other tools

Add a [webhook](webhooks.md) in **Settings > Webhooks** to start builds or post
messages in a chat app when something happens in the repository.

## Archive a repository

Archive a repository that you no longer work on. It becomes read only for
everyone, and people can still view, clone and fork it. You can unarchive it at
any time.

## Delete and restore a repository

Select **Delete** in **Settings > General** to delete a repository. Everyone
loses access to it immediately.

You can restore it within 30 days in the **Repositories** section of your
account settings. After that, it's permanently deleted. To free up the storage
sooner, select **Delete permanently** there.
