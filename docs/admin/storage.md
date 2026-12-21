# File storage

Repositories are always kept on disk. Everything else that people upload or
that workflows make is kept in `storage/` in the data folder:

* Git LFS objects
* Packages and container images
* Attachments of issues and pull requests, and release files
* Logs, artifacts and caches of workflows
* Sites of Pages, profile pictures and data exports

You can keep these files in a bucket of Amazon S3 instead, or of another
service with the same API, such as MinIO, Ceph, SeaweedFS or Cloudflare R2.
The disk of the server then only holds repositories and the database, and
several servers can share the files.

## Set up a bucket

1. Create a bucket. Keep it private: Gitango checks who can see a file before
   it sends it or links to it.
2. Create an access key that can list the bucket and read, write and delete
   files in it. On Amazon S3, this policy is enough:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:ListBucket"],
         "Resource": "arn:aws:s3:::acme-git"
       },
       {
         "Effect": "Allow",
         "Action": [
           "s3:GetObject",
           "s3:PutObject",
           "s3:DeleteObject",
           "s3:AbortMultipartUpload"
         ],
         "Resource": "arn:aws:s3:::acme-git/*"
       }
     ]
   }
   ```

3. Add the bucket to the configuration file:

   ```toml
   [storage.s3]
   endpoint = "https://s3.eu-west-1.amazonaws.com"
   bucket = "acme-git"
   region = "eu-west-1"
   access_key = "AKIAIOSFODNN7EXAMPLE"
   ```

   Keep the secret of the key out of the file, in the
   `GITANGO_STORAGE_S3_SECRET_KEY` environment variable.

4. If the data folder already has files in `storage/`, copy them to the bucket
   first. See [Move files to the bucket](#move-files-to-the-bucket).
5. Restart Gitango and check that it can reach the bucket:

   ```console
   $ gitango admin health
   ok       database: PostgreSQL 17.2
   ok       data folder: /var/lib/gitango
   ok       file storage: s3://acme-git/
   ok       git: 2.54.0
   ```

Gitango won't start while a setting is missing or invalid, such as a bucket
without an access key. `/readyz` returns 503 while the bucket can't be reached.

Gitango signs each request with the access key. It doesn't use IAM roles or
other temporary credentials.

### Other services

| Service | `endpoint` | `region` | `path_style` |
| --- | --- | --- | --- |
| Amazon S3 | `https://s3.<region>.amazonaws.com` | Region of the bucket | `false` |
| Cloudflare R2 | `https://<account ID>.r2.cloudflarestorage.com` | `auto` | `true` |
| MinIO, Ceph and SeaweedFS | Address of the service, such as `https://minio.example.com` | `us-east-1`, unless you set another one in the service | `true` |

With `path_style = true`, the name of the bucket goes in the path of each
request, as in `https://minio.example.com/acme-git/`, so the service doesn't
need a DNS name for each bucket.

Use HTTPS unless the service runs on the same machine or a private network. If
its certificate is signed by your own certificate authority, put the
certificate in a PEM file and set `ca_cert` to its path:

```toml
[storage.s3]
ca_cert = "/etc/gitango/company-ca.pem"
```

### Share a bucket

To keep the files of several Gitango servers in one bucket, give each one a
`prefix`. Gitango puts its files under it, as in `staging/lfs/…`, and never
reads or deletes anything outside it.

```toml
[storage.s3]
prefix = "staging"
```

## Move files to the bucket

`gitango admin storage move` copies files between `storage/` in the data
folder and the bucket. It skips files that are already there with the same
size, so you can run it as often as you need, and it never deletes anything.

1. Add the settings of the bucket to the configuration file. Gitango keeps
   using the disk until it restarts.
2. Copy the files while Gitango is running. With many files, this can take a
   while.

   ```console
   $ gitango admin storage move --to bucket
   Looking at the files in the bucket...
   Copying files to the bucket...
   1,000 files copied so far.
   ...
   48,210 files copied (36.4 GB).
   ```

3. Stop Gitango and run the command again. It only copies the files added
   since, so it's quick.
4. Start Gitango.

If some files can't be copied, the command lists them and exits with status 1.
Run it again to retry them.

Once you're sure everything works, you can delete `storage/` from the data
folder.

To move back to the disk, follow the same steps with
`gitango admin storage move --to disk`, and remove the `[storage.s3]` section
before you start Gitango again. The command needs the settings of the bucket
to know where to copy from.

## Downloads

By default, downloads pass through Gitango. It checks that the person can see
the file, then streams it from the bucket. Ranges work, so interrupted
downloads can resume.

To keep large downloads off your server, set `serve_direct = true`. Gitango
still checks who can see each file, and then redirects to a link in the bucket
that is signed for 5 minutes. Browsers, Git LFS, package managers, container
clients and runners then need to reach the endpoint of the bucket themselves.
The bucket stays private.

Sites of Pages and profile pictures are always served by Gitango, from copies
in `cache/storage` in the data folder. Gitango downloads a file the first time
it's needed, and deletes copies after a week.

## Room on the disk

Even with a bucket, Gitango needs some room in the data folder:

* `tmp` holds uploads while they arrive, and files that Gitango has to read
  from a disk, such as artifacts that are deployed to Pages.
* `cache/storage` holds the copies of sites and profile pictures.

## Backups

`gitango admin backup` copies the files in the bucket into the backup, and
`gitango admin restore` puts them in the storage of the new server, on its disk
or in its bucket. If the bucket has backups of its own, such as versioning or
replication, leave the files out with `--without-files`. See
[Backups](backup.md).
