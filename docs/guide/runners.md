# Runners

A runner is a machine that runs the jobs of your [workflows](actions.md). You start the
program `gitango runner` on it. It asks the server for jobs, so the server doesn't have
to reach the machine, and you don't have to open a port.

Runners support Linux and macOS. By default, they run each job in a new Docker
container.

## Add a runner

| Place | Who can add runners | Who can use them |
| --- | --- | --- |
| **Settings > Runners** of a repository | People with admin access | This repository |
| **Settings > Runners** of an organization | Owners | Its repositories, see [groups](#groups) |
| **Administration > Runners** | Administrators | All repositories on the server |

1. Install [Gitango](../admin/install.md#1-install-gitango) and Docker on the machine.
2. Select **New runner** to get a token. It expires after one hour.
3. Register the machine:

   ```sh
   gitango runner register --url https://git.example.com --token gtx_...
   ```

4. Start the runner in the same folder:

   ```sh
   gitango runner run
   ```

The runner keeps its files in the folder `runner`. Use `--folder` to choose another
one.

| Option for `register` | What it does |
| --- | --- |
| `--name` | Name of the runner. Default: the hostname |
| `--label` | A label for `runs-on`. You can repeat it. |
| `--group` | The [group](#groups) of the runner |
| `--jobs` | How many jobs run at the same time. Default: 1 |
| `--host` | [Runs jobs directly on the machine](#without-docker) |
| `--docker-socket` | Gives jobs access to Docker |
| `--single` | Runs one job and stops. Use it for machines that you create for each job. |
| `--replace` | Replaces a runner with the same name |

## Labels and images

A job runs on a runner that has all labels in its `runs-on`. A new runner with Docker has
these labels:

| Label | Image |
| --- | --- |
| `ubuntu-latest`, `ubuntu-24.04` | `gitango/ubuntu:24.04` |
| `ubuntu-22.04` | `gitango/ubuntu:22.04` |

The runner builds these images itself when it needs them for the first time, which takes
a few minutes. They contain Git, Zuri, Node.js, Python, the Docker client and common
build tools.

Add your own labels with an image:

```sh
gitango runner register --url https://git.example.com --token gtx_... \
  --label ubuntu-latest --label go=golang:1.25
```

Every runner also has the labels `self-hosted`, its system, such as `Linux`, and its
processor, such as `X64` or `ARM64`.

Jobs with a `container` use that image instead.

### Use your own image

You can use any Linux image, such as Debian or Alpine. Zuri doesn't have to be installed:
the runner provides it for actions and for steps with `shell: zuri`. To also have the
command `zuri` in other steps, add a link to your image:

```dockerfile
FROM debian:12
RUN ln -s "/opt/gitango/zuri/usual-$(uname -m)-unknown-linux-gnu/zuri" /usr/local/bin/zuri
```

For Alpine, use `musl` in place of `gnu`.

## Settings

The file `runner/runner.toml` has the settings of the runner. Restart the runner after you
change them.

```toml
# How many jobs can run at the same time.
jobs = 2

[images]
"ubuntu-latest" = "gitango/ubuntu:24.04"
"go" = "golang:1.25"

[docker]
pull = "daily"
volumes = ["/srv/cache"]
memory = "4g"
cpus = "2"

[env]
HTTPS_PROXY = "http://proxy.example.com:3128"
```

| Setting | Description |
| --- | --- |
| `jobs` | How many jobs can run at the same time. Default: 1 |
| `images` | The Docker image for each label |
| `docker.pull` | `daily` checks for new versions of the images above once a day, and of the ones in workflows for each job. `missing` only downloads images that the machine doesn't have. |
| `docker.volumes` | Folders and volumes of the machine that jobs can mount. Default: none |
| `docker.socket` | Whether jobs can use Docker. They can control the whole machine then. Default: `false` |
| `docker.all_options` | Whether workflows can use all options for containers, such as `--privileged`. Default: `false` |
| `docker.memory`, `docker.cpus` | The maximum memory and processors for a job. Default: no limit |
| `env` | Variables for all jobs, such as a proxy |

A new label in `images` also has to be added to the runner in the settings on the website.

### The user of a job

In the images `gitango/ubuntu:24.04` and `gitango/ubuntu:22.04`, steps run as the user
`runner`, who can use `sudo` without a password. In any other image, they run as the user
of the image.

### Use Docker in jobs

Steps can only use `docker build` and `docker run` if `docker.socket` is `true`. They then use
the Docker of the machine, which can't find the folders of the job by their path. Add the
volumes of the job instead:

```yaml
- run: docker run --rm --volumes-from "${{ job.container.id }}" -w "$PWD" alpine ls
```

If you can't change a workflow that mounts `$PWD`, run it on a runner with `--host`.

### Download Zuri from a mirror

The runner downloads Zuri from github.com when a job needs it for the first time. Set
`ZURI_RELEASES_URL` to get it from another server:

```sh
ZURI_RELEASES_URL=https://mirror.example.com/zuri/releases gitango runner run
```

It has to return the same data as
`https://api.github.com/repos/zuri-lang/zuri/releases`.

### Limits of github.com

Actions such as `actions/setup-node` ask github.com for the versions of a program. Without
an access token, it only allows 60 requests an hour for each IP address, and the step then
fails with `API rate limit exceeded`. Add a token from github.com as a
[secret](actions-secrets.md) and pass it to the action:

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 24
    token: ${{ secrets.DOWNLOAD_TOKEN }}
```

## Without Docker

With `--host`, jobs run directly on the machine, with the same access as the user who
starts the runner. Use it for jobs that need macOS or special hardware:

```sh
gitango runner register --url https://git.example.com --token gtx_... \
  --host --label gpu
```

These runners don't run jobs of public repositories, because everyone can open a pull
request with commands for your machine. If you want that, add `--allow-public`, and use a
machine without other data.

## Groups

Runners of an organization or the server belong to a group. A group decides who can use
its runners: everyone, or only the repositories or accounts that you select. It also
decides whether public repositories can use them.

Select **Groups** on the page with the runners to manage them. To choose a group in a
workflow:

```yaml
runs-on:
  group: Fast
  labels: [ubuntu-latest]
```

## Run it as a service

On Linux, create the file `/etc/systemd/system/gitango-runner.service`:

```ini
[Unit]
Description=Gitango runner
After=network-online.target docker.service
Wants=network-online.target

[Service]
User=runner
WorkingDirectory=/var/lib/gitango-runner
ExecStart=/usr/local/bin/gitango runner run
Restart=always
KillMode=mixed
TimeoutStopSec=6h

[Install]
WantedBy=multi-user.target
```

Register the runner as the user `runner` in `/var/lib/gitango-runner`, and then start the
service:

```sh
sudo systemctl enable --now gitango-runner
```

## Stop, turn off and remove

| Action | What happens |
| --- | --- |
| Send `TERM`, for example with `systemctl stop` | The runner finishes its jobs and then stops |
| Press Ctrl+C | The runner cancels its jobs and then stops |
| Turn off **Accept new jobs** in its settings | The runner stays connected but gets no jobs |
| `gitango runner remove` | Removes the runner from the server |

If a runner loses its connection to the server for two minutes, the job it was running fails.

## Security

* Jobs in Docker containers can't change the machine, as long as `docker.socket` and
  `docker.all_options` are off and `docker.volumes` has no important folders.
* Jobs can reach everything in the network of the machine. Put runners for public
  repositories in a network of their own.
* Jobs that [update vulnerable packages](dependencies.md#pull-requests-with-fixes) never get access
  to Docker, even if `docker.socket` is on.
* Jobs of different repositories on the same runner can't see each other's files. With
  `--host`, they can.
