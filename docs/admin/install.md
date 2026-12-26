# Installation

Gitango runs on Linux and macOS. [Try it on your computer](#try-it-on-your-computer)
first, or [set up a server](#set-up-a-server) for your team.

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
| Linux, x86-64 | [gitango-0.1.0-x86_64-unknown-linux-gnu](https://gitango.example/download/gitango-0.1.0-x86_64-unknown-linux-gnu) |
| Linux, ARM64 | [gitango-0.1.0-aarch64-unknown-linux-gnu](https://gitango.example/download/gitango-0.1.0-aarch64-unknown-linux-gnu) |
| Alpine Linux, x86-64 | [gitango-0.1.0-x86_64-unknown-linux-musl](https://gitango.example/download/gitango-0.1.0-x86_64-unknown-linux-musl) |
| Alpine Linux, ARM64 | [gitango-0.1.0-aarch64-unknown-linux-musl](https://gitango.example/download/gitango-0.1.0-aarch64-unknown-linux-musl) |
| macOS, Apple silicon | [gitango-0.1.0-aarch64-apple-darwin](https://gitango.example/download/gitango-0.1.0-aarch64-apple-darwin) |
| macOS, Intel | [gitango-0.1.0-x86_64-apple-darwin](https://gitango.example/download/gitango-0.1.0-x86_64-apple-darwin) |

To check a download, compare its SHA-256 checksum with the one in the file of the same
name that ends in `.sha256`.

The commands in this guide use the file for Linux. On Alpine Linux and macOS, use the name
from the table instead. You can also [build Gitango from source](#build-from-source).

## Try it on your computer

1. Download Gitango:

   ```sh
   curl -fLo gitango "https://gitango.example/download/gitango-0.1.0-$(uname -m)-unknown-linux-gnu"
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

### 1. Install Gitango

Download Gitango, compare it with its checksum, and install it:

```sh
file="gitango-0.1.0-$(uname -m)-unknown-linux-gnu"
curl -fLO "https://gitango.example/download/$file"
curl -fLO "https://gitango.example/download/$file.sha256"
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
sudo curl -fLo /etc/systemd/system/gitango.service https://gitango.example/download/gitango.service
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

## Upgrade

Make a [backup](backup.md) first. Then download the new version, such as 0.2.0, and
replace the program:

```sh
file="gitango-0.2.0-$(uname -m)-unknown-linux-gnu"
curl -fLO "https://gitango.example/download/$file"
curl -fLO "https://gitango.example/download/$file.sha256"
sha256sum -c "$file.sha256"
sudo systemctl stop gitango
sudo install "$file" /usr/local/bin/gitango
sudo systemctl start gitango
```

Gitango updates the database when it starts.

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
