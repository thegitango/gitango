# Webhooks for the server

[Webhooks](../guide/webhooks.md) that you create in **Administration > Webhooks** get
the events from all repositories and organizations, including private ones. Use
them for tools that work with everything on your server, such as a central
build server. They also get events about new and deleted users.

Repositories and organizations can have their own webhooks. You don't have to set
anything up for them.

## Servers on your own network

Gitango doesn't send requests to private IP addresses. Otherwise, anyone with a
repository could use a webhook to reach servers on your network. To send events to
a server on your network, allow its address or range:

```toml
[outgoing]
allowed_networks = ["10.0.5.20", "192.168.40.0/24"]
```

This applies to the webhooks of everyone. Only add servers that can handle requests
from all of your users.

## Busy servers

Background workers send the events. If you have at least two, one is reserved for other
work, such as email. If events arrive late because some webhooks are slow to respond,
increase `jobs.workers` in your
[configuration](settings.md#background-jobs).
