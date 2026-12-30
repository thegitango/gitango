# Audit log streams

A stream sends every new entry of the audit log to another system, such as the one
your security team uses to watch all of your software. Create streams in
**Administration > Audit log > Streams**.

A stream starts with the entry about its own creation. To copy older entries, export
them in **Administration > Audit log**. Exports in JSON have the same format.

## Targets

| Target | What it gets |
| --- | --- |
| [HTTPS](#https) | JSON lines in POST requests, signed like webhooks |
| [Splunk](#splunk) | Events for an HTTP Event Collector |
| [Syslog](#syslog) | RFC 5424 messages over TLS |
| [S3 bucket](#s3-bucket) | Compressed JSON files, sorted by date |

Targets can be on your own network. The setting `outgoing.allowed_networks` doesn't
apply to them, because only administrators can create streams.

If a target has a certificate from your own certificate authority, paste the
certificate of the authority into **Certificate authorities**.

### HTTPS

Gitango sends up to 500 entries in one POST request, with one JSON object on each
line. The content type is `application/x-ndjson`. Any status from 200 to 299 means
that your server has saved all of them.

If you enter a secret, the header `X-Gitango-Signature-256` has the signature of the
body. [Check it](../guide/webhooks.md) in the same way as the signature of a webhook.

### Splunk

Create a token for an HTTP Event Collector in Splunk, then enter the address of the
collector, such as `https://splunk.example.com:8088`, and the token. The events have
the source type `gitango:audit`.

### Syslog

Enter the host and port of a syslog server that supports TLS. The port is 6514 unless
you enter one. The facility is 13, *log audit*, and the text of each message is the
entry as JSON.

Syslog servers don't confirm messages. Gitango waits until the server closes the
connection, and sends the messages again if that fails. If the server stops in the
middle of reading, some messages can still get lost. Use another target if you need
every entry.

### S3 bucket

Works with Amazon S3 and servers with the same API, such as MinIO. The access key only
needs permission to write objects. Files are named after the date and the IDs of the
first and last entry in them, such as `2026/12/30/1042-1080.jsonl.gz`.

## Entries

```json
{
  "id": 1042,
  "time": "2026-12-30T14:03:11Z",
  "action": "account.admin",
  "actor": "ada",
  "account": "ben",
  "text": "Admin access granted",
  "address": "203.0.113.9",
  "details": {},
  "server": "https://git.example.com"
}
```

* `id` never changes. An entry can arrive twice, for example when Gitango restarts
  before it notes that the target has accepted it. Use the `id` to find duplicates.
* Entries can arrive in a different order than their IDs.
* `actor` made the change, and `account` is the user or organization it affects. Both
  can be `null`.
* `server` is the address of your Gitango server.

New entries are sent within about 30 seconds.

## If a target doesn't respond

Entries that weren't accepted are kept and sent later, however long that takes. The
page of the stream shows the last error and how many entries are waiting. Gitango
tries again after 30 seconds, and then less often, up to every 5 minutes.

After an hour of failures, all administrators get an email. For this, Gitango needs a
[mail server](mail.md).

## Changing a stream

Adding, changing, turning off and deleting a stream are entries in the audit log too.
If you change where a stream sends its entries, the old target gets the entry about
it first, so no one can redirect the log without a trace. The target of a deleted
stream gets its last entries for up to a day.

While a stream is off, new entries are kept. They're sent when you turn it on again.

## Use the API

The endpoints under `/admin/audit-streams` do the same as the pages. The token needs the
scope `server:admin`:

```bash
curl --request POST https://git.example.com/api/v1/admin/audit-streams \
  --header "Authorization: Bearer $TOKEN" \
  --json '{
    "kind": "splunk",
    "name": "Security team",
    "secret": "<token of the collector>",
    "settings": { "url": "https://splunk.example.com:8088", "index": "git" }
  }'
```

| Kind | Settings |
| --- | --- |
| `https` | `url` |
| `splunk` | `url`, `index` |
| `syslog` | `address` |
| `s3` | `endpoint`, `bucket`, `region`, `prefix`, `access_key`, `path_style` |

Each kind also has `ca_pem`, for the certificates of your own authority.
