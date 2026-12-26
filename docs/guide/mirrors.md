# Mirrors

A mirror keeps a copy of a repository from another server up to date. Gitango
gets the new commits on a schedule, so people can clone, browse and build from
the copy here.

A repository can also push its branches and tags to other servers after each
push. These are push mirrors.

## Mirror a repository from another server

1. [Import the repository](import.md) and choose **Any Git server**.
2. Tick **Keep it as a mirror**, and choose how often to get new commits.

A mirror shows **Mirror** next to its name, and the address that it copies.

The branches and tags of a mirror always match the other server. Branches that are
deleted there are deleted here too, and the default branch follows the one on the
other server.

No one can push to a mirror, edit its files in the browser or merge pull requests
into it. Issues and the wiki are off when a mirror is created, because they
usually belong to the other server. You can turn them on in its settings, and
workflows under **Settings > Actions**.

New commits count as pushes by the person who created the mirror. They show in the
activity of the repository, and start workflows if Actions is on.

### Change a mirror

Go to **Settings > Mirroring** of the repository. There you can:

* Change the address, the credentials and how often it gets new commits.
* Click **Sync now** to get new commits right away.
* See when it was last updated, and the error if the last update failed.
* Click **Stop mirroring** to turn it into a regular repository that people can
  push to. Its branches and tags stay as they are.

When you change the address, enter the password again. Gitango deletes the old one
so that it's never sent to another server.

The shortest time between updates is 10 minutes. Your administrator can set a
longer one.

## Push to other servers

Push mirrors send the branches and tags of a repository to other servers, after
each push and after each update of a mirror. Use them to keep a copy on another
Git server, such as one in another office.

1. Go to **Settings > Mirroring** of the repository.
2. Under **Push mirrors**, enter the address of the other repository, and a
   username and a token that can push to it.
3. Tick **Push files in Git LFS** if the repository uses [Git LFS](large-files.md).
4. Click **Add push mirror**.

The other repository gets the same branches and tags as this one. Branches and
tags that aren't here are deleted there, and commits pushed there are overwritten.
Don't push to it from anywhere else.

A repository can have up to 10 push mirrors. Each one shows the time of
the last push, and the error if it failed. Click **Push now** to push right away
instead of after the next push.

## Credentials

Passwords and tokens are kept encrypted, and are only sent to the server that you
entered them for.

Use a token that can only read the repository for a mirror, and one that can only
push to the repository for a push mirror.

Gitango only connects to servers on a private network if your administrator
allowed it, with the setting
[`outgoing.allowed_networks`](../admin/settings.md#outgoing-connections).

## With the API

| Request | What it does |
| --- | --- |
| `PUT /repos/:owner/:repo/import` with `"mirror": true` | Creates a mirror |
| `GET /repos/:owner/:repo/mirror` | Gets its settings and when it was last updated |
| `PATCH /repos/:owner/:repo/mirror` | Changes the settings |
| `POST /repos/:owner/:repo/mirror/sync` | Gets new commits now |
| `DELETE /repos/:owner/:repo/mirror` | Stops mirroring |
| `GET /repos/:owner/:repo/push-mirrors` | Lists the push mirrors |
| `POST /repos/:owner/:repo/push-mirrors` | Adds one |
| `POST /repos/:owner/:repo/push-mirrors/:id/push` | Pushes now |
| `DELETE /repos/:owner/:repo/push-mirrors/:id` | Deletes one |

The field `mirror_url` of a repository has the address that it copies.
