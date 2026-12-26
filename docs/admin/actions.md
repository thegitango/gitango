# Actions

This page describes how to set up Actions for the whole server. To learn how to write
workflows, see [Actions](../guide/actions.md). Workflows need at least one runner.

## Add a runner for everyone

Go to **Administration > Runners** and select **New runner**. All repositories can use
the runners of the server. To limit them to some organizations and users, create a
[group](../guide/runners.md#groups).

Don't run jobs on the machine of the Gitango server. Workflows that need a lot of CPU
or memory would slow down the website.

## Limit what workflows can do

Go to **Administration > Actions**. Organizations and repositories have the same
settings, but they can't override the restrictions you set here.

| Setting | Default |
| --- | --- |
| Which repositories can use Actions | All |
| Which actions and reusable workflows can be used | All |
| Whose pull requests from forks need an approval | First time contributors |
| Workflows for pull requests from forks of private repositories | Off |
| What jobs can do if a workflow has no `permissions` | Read |
| How long logs and artifacts are kept | 90 days |

## Actions from github.com

If an action such as `docker/login-action@v3` isn't on this server, runners download it
from github.com. To turn this off:

```toml
[actions]
github_url = ""
```

Workflows can then only use actions on your server and the ones that are
[built into the runner](../guide/actions.md#use-actions), such as `actions/checkout`.

### Reserved names

After a workflow has used `docker/login-action` from github.com, all workflows keep using
it from there, even if someone creates a repository with this name on your server.
Otherwise, that person could change what the workflows of others do.

If you want to use your own copy, create the repository, and then remove the name in
**Administration > Actions > Reserved names**.

## Storage

Logs, artifacts and caches are in the folder `storage` of the
[data folder](running.md#data-folder). You can change
[how large they can get](settings.md#actions).

| Kind | Deleted |
| --- | --- |
| Logs and artifacts | After the number of days in the settings |
| Caches | If no workflow uses them for 7 days, or if the repository reaches its limit |
