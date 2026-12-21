# s3

A client for keeping files in a bucket of Amazon S3, or of a service with the
same API, such as MinIO, Ceph, SeaweedFS, Cloudflare R2 or Google Cloud
Storage.

```zuri
import s3

var bucket = s3.connect({
  endpoint: 'https://s3.eu-west-1.amazonaws.com',
  region: 'eu-west-1',
  bucket: 'acme-files',
  access_key: access_key,
  secret_key: secret_key,
})

bucket.put('notes/today.txt', 'Hello', { content_type: 'text/plain' })
bucket.put_file('backups/today.tar', '/var/backups/today.tar')

echo bucket.get('notes/today.txt').to_string()

var reader = bucket.open('backups/today.tar', { start: 0, length: 512 })
var header = reader.read(512)

reader.close()

echo bucket.link('backups/today.tar', {
  expires: 600,
  disposition: 'attachment; filename="today.tar"',
})
```

## What it has

- `connect(options)`: the `endpoint`, `bucket`, `region` and access key, the
  bucket in the host name or with `path_style` in the path, extra certificate
  authorities with `ca_pem`, a `timeout`, and an `http_client` of your own
  for a proxy.
- Every request is signed with signature version 4, and the digest of every
  body is signed too, so the service refuses a body that changed on the way.
- `put()` for bytes or text, and `put_file()` for a file of any size. Files
  larger than `part_size`, 16 MiB by default, go up in parts, and an upload
  that fails is given up so its parts don't stay behind.
- `get()` for an object or part of it in memory, `open()` to read one as it
  arrives, and `download()` to write one to a file. A download that ends
  early is an error.
- `head()`, `delete()`, `list()` one page at a time and `each()` for all
  pages.
- `link()`: a signed link that works for up to a week, with the type,
  disposition and caching of the answer.
- `check()` and `create_bucket()`.
- `S3Error` with the code from the service, such as `NoSuchKey` or
  `AccessDenied`, and the status of the answer.
- Requests are sent again, up to three times in all, when the service is busy
  or the connection breaks.

## What it leaves out

- Credentials from the environment, instance profiles or roles. Pass the
  access key yourself.
- Copying objects, tags, versions, access lists and bucket settings.
- Uploads from a browser with signed forms.

## Tests

`zuri test` checks the signatures against the examples in the AWS
documentation, and the requests against a fake HTTP client. Gitango's own
tests use the package against SeaweedFS.
