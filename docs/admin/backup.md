# Backups

`gitango admin backup` writes the whole server into one file while Gitango keeps running:
the database, the repositories with their wikis, snippets, stored files, the encryption key
and the host keys of the SSH server. `gitango admin restore` puts it on a new server, with
any of the four [databases](databases.md).

## Make a backup

Run the command as the user that runs Gitango, with the same configuration:

```console
$ gitango admin backup --file /backups/gitango.tar
Reading the database...
Copying the repositories...
Copying the stored files...
Backup written to /backups/gitango.tar (12.4 GB), with 1,284,113 rows in 193 tables, 2,310 repositories and 48,210 stored files.
It has the key that decrypts the secrets in the database. Keep it as safe as the server.
```

Without `--file`, the backup goes into the current folder with the date and time in its
name, such as `gitango-backup-2026-12-21-0230.tar`. It's written as `gitango.tar.part`
first, and renamed when it's complete. Only its owner can read it.

People can keep working while the backup runs:

* The rows of the database are all from the moment the backup starts.
* Each repository is copied as it is when the backup reaches it. Its branches and tags
  always have their commits.
* Repositories created after the backup started aren't in it.
* Repositories and files that are deleted while the backup runs are left out, and the
  command says how many.

### Leave out the stored files

When your files are in [a bucket](storage.md) that has backups of its own, such as
versioning or replication, leave them out:

```console
$ gitango admin backup --without-files
```

Restore the bucket from the same time, or let the new server use the same bucket.

### What's in it

| Part | What it has |
| --- | --- |
| Database | The rows of every table. The search index is built again when the backup is restored. |
| Repositories | Repositories, wikis and snippets |
| Stored files | Git LFS objects, packages, attachments, release files, the logs and artifacts of workflows, and the other files in [storage](storage.md) |
| Keys | `secret.key`, the host keys of the SSH server and the HTTPS certificates |

The configuration file isn't in the backup, so back it up yourself. The `tmp`, `cache` and
`assets` folders aren't in it either, since Gitango makes them again.

A backup is a tar file. `backup.json` says which version of Gitango made it and when, the
rows of each table are in `database/`, and `end.json` comes last. A backup without
`end.json` is incomplete.

### Keep it safe

A backup has `secret.key`, which decrypts the secrets of two factor authentication,
webhooks and workflows. Anyone who has the backup can read them, and the code of every
private repository. Keep backups where only administrators can read them, or encrypt them,
for example with `age` or `gpg`. After you
[rotate the key](users.md#rotate-the-encryption-key), the backups from before still have
the old one.

### Make one every night

For example with cron, keeping the backups of the last two weeks:

```
30 2 * * * gitango admin backup --config /etc/gitango/gitango.toml --file /backups/gitango-$(date +\%F).tar
0 5 * * * find /backups -name 'gitango-*.tar' -mtime +14 -delete
```

## Restore a backup

The new server needs:

1. The same version of Gitango as the backup, or a newer one.
2. A configuration file. It can have another database, data folder or URL, and keep files
   on the disk or in a bucket, whatever the old server did.
3. A database without tables and a data folder without `secret.key`, repositories or stored
   files. With a bucket, the bucket or its prefix has to be empty.

```console
$ gitango admin restore /backups/gitango.tar
Restoring a backup of Gitango 0.1.0 from 21 December 2026, 02:30 UTC...
Loading the database...
Copying the repositories and stored files...
Restored 1,284,113 rows in 193 tables, 2,310 repositories and 48,210 stored files.
Start Gitango to use it.
```

Then start Gitango. People sign in as before, also with two factor authentication, their
tokens and SSH keys keep working, and Git clients see the same host key.

A backup from an older version of Gitango gets the database changes of the newer one after
its rows are loaded. Gitango refuses a backup from a newer version: upgrade first.

If the restore stops halfway, for example because the backup is incomplete, create the
database again and empty the data folder before you try again.

## Move to another database

A backup and a restore also move Gitango from one database to another, such as from SQLite
to PostgreSQL:

1. Stop Gitango, so nothing changes after the backup.
2. Make a backup with `gitango admin backup --file move.tar`.
3. Create the new database. See [Databases](databases.md).
4. In the configuration file, change `database.url`, and choose a new, empty `data` folder.
5. Run `gitango admin restore move.tar`, and start Gitango.

Once everything works, delete the old data folder and, with SQLite, `gitango.db` in it.
