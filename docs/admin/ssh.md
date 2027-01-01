# Git over SSH

Gitango has its own SSH server for Git. It doesn't use the SSH server of your
operating system, and it only runs Git commands. Users never get shell access.

Users connect with the username `git` and are identified by the SSH keys in their
account settings.

## Port

Gitango listens on port 2222 by default, so it doesn't conflict with the SSH
server you use to manage the machine. The port is part of every SSH address:

```text
ssh://git@git.example.com:2222/ada/engine.git
```

Make sure your firewall allows connections to this port.

To leave the port out of these addresses, [use port 22](#use-port-22).

## Use port 22

On port 22, addresses don't have a port:

```text
git@git.example.com:ada/engine.git
```

The SSH server of your operating system usually has this port already, and only one
program can use it. Move that server to another port first.

> [!WARNING]
> If you manage the machine over SSH, move its SSH server and sign in on the new port
> before you give port 22 to Gitango. Otherwise you can lose access to the machine. Keep
> your current session open until you're done, and make sure you have another way in, such
> as the console of your hosting provider.

It's best to do this before you install Gitango. If people have already cloned
repositories, see [Change the port later](#change-the-port-later).

### 1. Add a second port to the system's SSH server

These steps are for OpenSSH on Linux and move it to port 2022. Listen on both ports for now.
Create the file `/etc/ssh/sshd_config.d/port.conf`:

```text
Port 22
Port 2022
```

If `/etc/ssh/sshd_config` has a line that starts with `Port`, remove it. If it has no line
with `Include /etc/ssh/sshd_config.d/*.conf`, add the two lines to this file instead.

Allow connections to port 2022 in the firewall of the machine and in the one of your hosting
provider. If the machine uses SELinux, such as Fedora and Red Hat Enterprise Linux, allow the
port there too:

```sh
sudo semanage port -a -t ssh_port_t -p tcp 2022
```

Check the configuration and restart the SSH server:

| System | Command |
| --- | --- |
| Debian, Ubuntu 22.04 | `sudo sshd -t && sudo systemctl restart ssh` |
| Ubuntu 24.04 or newer | `sudo sshd -t && sudo systemctl daemon-reload && sudo systemctl restart ssh.socket` |
| Fedora, Red Hat Enterprise Linux | `sudo sshd -t && sudo systemctl restart sshd` |

Check that it listens on both ports:

```sh
sudo ss -ltn '( sport = :22 or sport = :2022 )'
```

If port 2022 is missing on Ubuntu, look for a file in `/etc/systemd/system/ssh.socket.d`.
Upgrades from older versions can leave one there that sets the ports.

### 2. Sign in on the new port

Open another terminal on your own computer and sign in:

```sh
ssh -p 2022 you@git.example.com
```

Only continue if this works. Also change the port in everything else that connects to the
machine over SSH, such as backups, deployments and monitoring.

### 3. Free port 22

Remove the line `Port 22` from the file, and restart the SSH server with the same command as
before. Then check that nothing uses the port anymore. This command should only show a header:

```sh
sudo ss -ltnp 'sport = :22'
```

### 4. Give port 22 to Gitango

Allow connections to port 22 from everyone who uses Gitango, and change the setting:

```toml
[ssh]
port = 22
```

On Linux, programs need the `CAP_NET_BIND_SERVICE` capability for ports below 1024. The
[service for systemd](install.md#4-start-the-service) has it. Restart Gitango:

```sh
sudo systemctl restart gitango
```

With Docker Compose, Gitango keeps port 2222 in the container. Publish it as port 22 and
change the port in the addresses:

```yaml
ports:
  - "443:3000"
  - "80:80"
  - "22:2222"
environment:
  GITANGO_SSH_PUBLIC_PORT: "22"
```

Computers that connected to the machine on port 22 before now show a warning that the host key
has changed, because Gitango has its own [host keys](#host-keys). Remove the old key on those
computers:

```sh
ssh-keygen -R git.example.com
```

### Forward port 22 instead

If a load balancer or a firewall forwards port 22 to port 2222 of Gitango, leave `ssh.port` as
it is. Only set the port that's shown in addresses:

```toml
[ssh]
public_port = 22
```

### Change the port later

Existing clones keep the old address, and can't connect once Gitango stops listening on port
2222. Everyone has to change the address in each clone:

```sh
git remote set-url origin git@git.example.com:ada/engine.git
```

Also change it in submodules, deployments and other software that connects over SSH.

## Host keys

Gitango creates its host keys when it starts for the first time, and stores them
in the `ssh` folder inside the data folder. [Backups](backup.md) include this
folder. If the keys change, SSH clients show a warning and don't connect.

Users can compare the fingerprint of the server with the one in
**Settings > SSH and GPG keys**.

## Limits

Gitango accepts 32 SSH connections at the same time, and 16 from the same IP
address. If many people share one address, such as an office network, increase
`ssh.max_per_address`. Each active connection uses about 10 MB of memory.

## Behind a load balancer

Behind a load balancer, all SSH connections appear to come from its address. This
affects the limit for each address and the audit log. Have it send the PROXY protocol and list its addresses:

```toml
[ssh]
proxy_protocol = ["10.0.0.0/8"]
```

See [Several nodes](nodes.md#load-balancers) for examples.

## Turn off SSH

```toml
[ssh]
enabled = false
```

Repositories are then only available over HTTPS.
