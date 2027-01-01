# Installation

Gitango runs on Linux and macOS. [Try it on your computer](#try-it-on-your-computer)
first, or [set up a server](#set-up-a-server) for your team. You can also
[install it with Docker](#install-with-docker).

## Requirements

* Git 2.40 or newer
* 2 GB of memory for a small team
* Enough disk space for your repositories

Gitango uses SQLite by default, so you don't need a database server. See
[Databases](databases.md) to use PostgreSQL, MySQL or MariaDB instead.

> [!NOTE]
> Debian 12 and Ubuntu 22.04 have an older Git. On Debian 12, install it from
> [backports](https://backports.debian.org). On Ubuntu 22.04, use the
> [PPA of the Git maintainers](https://launchpad.net/~git-core/+archive/ubuntu/ppa).

## Download

Gitango is a single file. Download the one for your system:

| System | File |
| --- | --- |
| Linux, x86-64 | [gitango-0.1.0-x86_64-unknown-linux-gnu](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-x86_64-unknown-linux-gnu) |
| Linux, ARM64 | [gitango-0.1.0-aarch64-unknown-linux-gnu](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-aarch64-unknown-linux-gnu) |
| Alpine Linux, x86-64 | [gitango-0.1.0-x86_64-unknown-linux-musl](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-x86_64-unknown-linux-musl) |
| Alpine Linux, ARM64 | [gitango-0.1.0-aarch64-unknown-linux-musl](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-aarch64-unknown-linux-musl) |
| macOS, Apple silicon | [gitango-0.1.0-aarch64-apple-darwin](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-aarch64-apple-darwin) |
| macOS, Intel | [gitango-0.1.0-x86_64-apple-darwin](https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-x86_64-apple-darwin) |

To check a download, compare its SHA-256 checksum with the one in the file of the same
name that ends in `.sha256`.

The commands in this guide use the file for Linux. On Alpine Linux and macOS, use the name
from the table instead. You can also [build Gitango from source](#build-from-source).

## Try it on your computer

1. Download Gitango:

   ```sh
   curl -fLo gitango "https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango-0.1.0-$(uname -m)-unknown-linux-gnu"
   chmod +x gitango
   ```

2. Start it:

   ```sh
   ./gitango serve
   ```

3. Open <http://localhost:3000> and create your account. The first account is an
   administrator.

Everything is stored in the folder `data`. Press Ctrl+C to stop Gitango. To start
over, stop it and delete this folder.

### Push your first repository

1. Go to **Settings > SSH and GPG keys**, select **New SSH key** and paste your public
   key. It's usually in `~/.ssh/id_ed25519.pub`. If you don't have one, create it
   with `ssh-keygen -t ed25519`.
2. Select **New > Repository**, enter a name such as `engine`, and select **Create
   repository**.
3. Push a project from another terminal. Use your own username instead of `ada`:

   ```sh
   cd engine
   git remote add origin ssh://git@localhost:2222/ada/engine.git
   git push -u origin main
   ```

   The first time you connect, SSH asks you to confirm the fingerprint of the server.
   Compare it with the one in **Settings > SSH and GPG keys**.

To use HTTP instead of SSH, see [Clone and push](../guide/git.md#https). To copy a
project from GitHub, see [Move from GitHub](../guide/move-from-github.md).

## Set up a server

These steps are for a Linux server with systemd. You need a domain that points to the
server, such as `git.example.com`, and these ports open in your firewall:

| Port | Use |
| --- | --- |
| 443 | HTTPS |
| 80 | Let's Encrypt, and redirects to HTTPS |
| 2222 | Git over SSH |

With these ports, addresses for HTTPS don't have a port, and the ones for SSH do, such as
`ssh://git@git.example.com:2222/ada/engine.git`. If you don't want a port in them,
[use port 22 for Gitango](ssh.md#use-port-22).

> [!WARNING]
> If you manage this server over SSH, move its own SSH server to another port before you
> install Gitango on port 22. Otherwise you can lose access to the server.

### 1. Install Gitango

Download Gitango, compare it with its checksum, and install it:

```sh
file="gitango-0.1.0-$(uname -m)-unknown-linux-gnu"
curl -fLO "https://gitango.dev/gitango/gitango/releases/download/v0.1.0/$file"
curl -fLO "https://gitango.dev/gitango/gitango/releases/download/v0.1.0/$file.sha256"
sha256sum -c "$file.sha256"
sudo install "$file" /usr/local/bin/gitango
```

### 2. Create a user and a configuration

Create a user that runs Gitango, with a [data folder](running.md#data-folder) that only
this user can read:

```sh
sudo useradd --system --home-dir /var/lib/gitango --shell /usr/sbin/nologin gitango
sudo install -d -o gitango -g gitango -m 750 /var/lib/gitango
sudo install -d -o root -g gitango -m 750 /etc/gitango
```

Create the file `/etc/gitango/gitango.toml`:

```toml
name = "Acme Git"
url = "https://git.example.com"
data = "/var/lib/gitango"

[web]
host = "0.0.0.0"
port = 443
auto_certificate = true
acme_email = "you@example.com"
```

Gitango requests a certificate from Let's Encrypt. If your server isn't accessible from
the internet, or you have a certificate or a load balancer, see [HTTPS](https.md). All
other settings are in [Configuration](settings.md).

To keep passwords out of this file, such as the one of your database, set them as
environment variables in `/etc/gitango/environment`:

```sh
GITANGO_DATABASE_URL=postgresql://gitango:your%20password@localhost:5432/gitango
```

### 3. Create your account

The first account is an administrator. Create it before you start the server, because
otherwise anyone who opens the server first can create it:

```sh
sudo -u gitango gitango admin migrate --config /etc/gitango/gitango.toml
sudo -u gitango gitango admin user create ada --email ada@example.com --config /etc/gitango/gitango.toml
```

The second command shows a link to set your password. It works once the server is
running, and expires in 24 hours.

### 4. Start the service

Download the service for systemd and start it:

```sh
sudo curl -fLo /etc/systemd/system/gitango.service https://gitango.dev/gitango/gitango/releases/download/v0.1.0/gitango.service
sudo systemctl daemon-reload
sudo systemctl enable --now gitango
```

Open the link from the last step and set your password. If the website doesn't open,
look at the logs and check your setup:

```sh
sudo journalctl -u gitango
sudo -u gitango gitango admin health --config /etc/gitango/gitango.toml
```

The service sets `ZURI_JIT_THREADS=2`, which
[uses less memory](running.md#reduce-memory-usage). To change this or another line, run
`sudo systemctl edit gitango`.

### 5. Finish the setup

* Choose [who can sign up](users.md#who-can-sign-up). By default, everyone who can open
  the website can create an account.
* [Set up email](mail.md) for invitations, password resets and notifications.
* [Schedule backups](backup.md#schedule-backups).
* [Add a runner](actions.md#add-a-runner-for-everyone) to run workflows.

## Install with Docker

The image `ghcr.io/thegitango/gitango` has Gitango and Git, for x86-64 and ARM64.

### Try the image

```sh
docker run -d --name gitango -p 127.0.0.1:3000:3000 -p 127.0.0.1:2222:2222 -v gitango:/data ghcr.io/thegitango/gitango:0.1.0
```

Open <http://localhost:3000>, create your account and
[push your first repository](#push-your-first-repository). To start over, delete the
container and its volume:

```sh
docker rm -f gitango
docker volume rm gitango
```

### Set up a server with Docker Compose

You need Docker 25 or newer, and the domain and ports from
[Set up a server](#set-up-a-server).

1. Download the Compose file into a new folder:

   ```sh
   mkdir gitango
   cd gitango
   curl -fLO https://gitango.dev/gitango/gitango/releases/download/v0.1.0/compose.yaml
   ```

2. Change the name, the URL and the email address in it:

   ```yaml
   environment:
     GITANGO_NAME: Acme Git
     GITANGO_URL: https://git.example.com
     GITANGO_WEB_AUTO_CERTIFICATE: "true"
     GITANGO_WEB_ACME_EMAIL: you@example.com
   ```

   Every [setting](settings.md) has an environment variable like these.

3. Create your account, which is an administrator, before anyone else can open the server:

   ```sh
   docker compose run --rm gitango admin migrate
   docker compose run --rm gitango admin user create ada --email ada@example.com
   ```

4. Start Gitango, and open the link from the last step to set your password:

   ```sh
   docker compose up -d
   ```

If the website doesn't open, look at the logs and check your setup:

```sh
docker compose logs gitango
docker compose exec gitango gitango admin health
```

Then [finish the setup](#5-finish-the-setup). Run the `gitango admin` commands of the other
guides in the same way, after `docker compose exec gitango`.

### Ports and files

In the container, Gitango always uses port 3000 for the website and port 2222 for SSH. To
use another port, change the first number in `ports`. If people push over another port than
2222, also set `GITANGO_SSH_PUBLIC_PORT` to it. See [Use port 22](ssh.md#use-port-22).

Everything is in `/data`, the [data folder](running.md#data-folder). To use a folder of the
server instead of a volume, give it to the user of the image, whose ID is 1000:

```sh
sudo install -d -o 1000 -g 1000 -m 750 /srv/gitango
```

```yaml
volumes:
  - /srv/gitango:/data
```

If you prefer a configuration file, save it as `gitango.toml` in the data folder. The
environment variables come before it.

### Use PostgreSQL

Add a database to the Compose file:

```yaml
services:
  gitango:
    environment:
      GITANGO_DATABASE_URL: postgresql://gitango:${DATABASE_PASSWORD}@database:5432/gitango
    depends_on:
      database:
        condition: service_healthy

  database:
    image: postgres:18
    restart: unless-stopped
    environment:
      POSTGRES_USER: gitango
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
    volumes:
      - database:/var/lib/postgresql
    healthcheck:
      test: pg_isready -U gitango
      interval: 5s

volumes:
  database:
```

Save the password in the file `.env` next to it. Only use letters and numbers:

```sh
echo "DATABASE_PASSWORD=$(openssl rand -hex 24)" > .env
chmod 600 .env
```

### Upgrade the image

Make a [backup](backup.md) and copy it out of the container:

```sh
docker compose exec gitango gitango admin backup --file /data/backup.tar
docker compose cp gitango:/data/backup.tar .
docker compose exec gitango rm /data/backup.tar
```

Then change the version in the Compose file and start the new one:

```sh
docker compose up -d
```

### Runners

The image is for the server. To run workflows, install Gitango on another machine and
[add a runner](../guide/runners.md#add-a-runner). It runs each job in a container of its
own.

### Run each part in its own container

The [web server, SSH server and workers](running.md#run-the-servers-and-workers-separately)
can run in containers of their own, with the same volume and database. Set the command,
such as `command: worker`. The health check of the image asks the web server, so turn it
off for the other two:

```yaml
healthcheck:
  disable: true
```

## Upgrade

Read the [release notes](https://github.com/thegitango/gitango/blob/main/CHANGELOG.md) and make a
[backup](backup.md) first. Then download the new version, such as 0.2.0, and replace the
program:

```sh
file="gitango-0.2.0-$(uname -m)-unknown-linux-gnu"
curl -fLO "https://gitango.dev/gitango/gitango/releases/download/v0.2.0/$file"
curl -fLO "https://gitango.dev/gitango/gitango/releases/download/v0.2.0/$file.sha256"
sha256sum -c "$file.sha256"
sudo systemctl stop gitango
sudo install "$file" /usr/local/bin/gitango
sudo systemctl start gitango
```

Gitango updates the database when it starts. If you use Docker, see
[Upgrade the image](#upgrade-the-image).

## Build from source

You need [Zuri](https://zurilang.org) 0.1.2 or newer:

```sh
git clone --branch v0.1.0 https://github.com/thegitango/gitango.git
cd gitango
zuri restore
zuri bundle --format exe
```

The program is in the folder `dist`. Use it in the steps above instead of the download.
The service for systemd is `deploy/gitango.service`.

To build the image for Docker, create Gitango for Alpine Linux first:

```sh
zuri bundle --format dir --target x86_64-unknown-linux-musl --target aarch64-unknown-linux-musl
docker build -f deploy/Dockerfile -t gitango .
```
