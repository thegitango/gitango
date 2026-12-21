# Managing repositories

Go to **Administration > Repositories** to see every repository on your server,
with its owner, visibility and size.

## Private repositories

Administrators see the names of private repositories, but not their files. To
open one, ask its owner for access.

Everyone who can read the data folder or the database can read all
repositories, so limit access to the machine itself.

## Delete and restore repositories

When you delete a repository, everyone loses access to it immediately. You or
its owner can restore it within 30 days. Deleted repositories are in the
**Deleted** tab. They still use storage until they're permanently deleted.

When you delete a user or an organization, their repositories are permanently
deleted too.

## Storage

Repositories are stored in the `repositories` folder inside the data folder, and
files in Git LFS are in the `storage` folder. **Administration > Storage** shows
how much space each kind of file uses, and the largest repositories.

Gitango compresses repositories in the background after they've received many
pushes. You don't need to run `git gc`.

## Size limits

| Limit | Default | Setting |
| --- | --- | --- |
| Single file in a push | 100 MB | `git.max_file_size` |
| Push | 2 GB | `git.max_push_size` |
| File in Git LFS | 5 GB | `lfs.max_file_size` |

Change them in **Administration > Limits** or in the
[configuration](settings.md#git). If you use a reverse proxy, its own limit for
request bodies needs to be at least as high.
