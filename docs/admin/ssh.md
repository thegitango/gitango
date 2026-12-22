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

If you use port 22, addresses are shorter:

```text
git@git.example.com:ada/engine.git
```

To do this, move the SSH server of your operating system to a different port
and change the setting:

```toml
[ssh]
port = 22
```

On Linux, only root can use ports below 1024. Give Gitango permission with the
`CAP_NET_BIND_SERVICE` capability, or forward port 22 to port 2222 and set the
public port:

```toml
[ssh]
public_port = 22
```

## Host keys

Gitango creates its host keys when it starts for the first time, and stores them
in the `ssh` folder inside the data folder. [Backups](backup.md) include this
folder. If the keys change, every SSH client shows a warning and refuses to
connect.

Users can compare the fingerprint of the server with the one in
**Settings > SSH and GPG keys**.

## Limits

Gitango accepts 32 SSH connections at the same time, and 16 from the same IP
address. If many people share one address, such as an office network, increase
`ssh.max_per_address`. Each active connection uses about 10 MB of memory.

## Behind a load balancer

A load balancer that forwards SSH connections hides the addresses of the people
who connect, so the limit for each address and the audit log see only the load
balancer. Have it send the PROXY protocol and list its addresses:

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
