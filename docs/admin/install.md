# Installation

Gitango runs on Linux and macOS. [Try it on your computer](#try-it-on-your-computer)
first, or [set up a server](#set-up-a-server) for your team.

## Requirements

* [Zuri](https://zurilang.org) 0.1.2 or newer
* Git 2.40 or newer
* 2 GB of memory for a small team
* Enough disk space for your repositories

Gitango uses SQLite by default, so you don't need a database server. See
[Databases](databases.md) to use PostgreSQL, MySQL or MariaDB instead.

> [!NOTE]
> Debian 12 and Ubuntu 22.04 have an older Git. On Debian 12, install it from
> [backports](https://backports.debian.org). On Ubuntu 22.04, use the
> [PPA of the Git maintainers](https://launchpad.net/~git-core/+archive/ubuntu/ppa).

## Try it on your computer

1. Install Zuri, and then open a new terminal:

   ```sh
   curl -fsSL https://zurilang.org/install.sh | sh
   ```

2. Download Gitango and start it:

   ```sh
   git clone --branch v0.1.0 https://github.com/thegitango/gitango.git
   cd gitango
   zuri restore
   bin/gitango serve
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

### 1. Install Zuri and Gitango

Install Zuri for all users of the machine:

```sh
curl -fsSL https://zurilang.org/install.sh | sudo ZURI_HOME=/opt/zuri sh -s -- --no-modify-path
sudo ln -s /opt/zuri/bin/zuri /usr/local/bin/zuri
```

Then install Gitango and the command `gitango`:

```sh
sudo git clone --branch v0.1.0 https://github.com/thegitango/gitango.git /opt/gitango
cd /opt/gitango
sudo zuri restore
sudo ln -s /opt/gitango/bin/gitango /usr/local/bin/gitango
```

On Red Hat Enterprise Linux and similar systems, `sudo` doesn't look for commands in
`/usr/local/bin`. Write the full path there, such as `sudo /usr/local/bin/zuri restore`.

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

Gitango comes with a service for systemd:

```sh
sudo cp /opt/gitango/deploy/gitango.service /etc/systemd/system/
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

Make a [backup](backup.md) first. Then replace `v0.2.0` with the new version:

```sh
sudo systemctl stop gitango
cd /opt/gitango
sudo git fetch --tags
sudo git checkout v0.2.0
sudo zuri restore
sudo systemctl start gitango
```

Gitango updates the database when it starts. If the new version needs a newer version of
Zuri, it shows an error. Upgrade Zuri with
`sudo ZURI_HOME=/opt/zuri zuri upgrade`.
