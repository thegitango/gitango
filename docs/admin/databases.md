# Databases

Gitango supports SQLite, PostgreSQL, MySQL and MariaDB. All features work with
every database.

**SQLite** is the default and works well for small and medium teams. There's
nothing to install, and the database is a single file in your data folder.

**PostgreSQL, MySQL or MariaDB** are better for large teams, or if you already
run and back up a database server. SQLite can only process one write at a
time, and only works on one machine, so [several nodes](nodes.md) need one of
these.

| Database | Minimum version |
| --- | --- |
| PostgreSQL | 12 |
| MySQL | 8.0 |
| MariaDB | 10.5 |

If you can choose, use MySQL 8.4 instead of 8.0. MySQL 8.0 can crash on some
queries, and the setting that Gitango uses to avoid it makes long lists of
repositories slower.

## Set up a database server

Create an empty database and a user for Gitango:

```sql
-- PostgreSQL
create user gitango password 'your password';
create database gitango owner gitango;

-- MySQL and MariaDB
create database gitango;
create user gitango identified by 'your password';
grant all on gitango.* to gitango;
```

Then add the database URL to `gitango.toml`:

```toml
[database]
url = "postgresql://gitango:your%20password@localhost:5432/gitango"
```

Use `mysql://` or `mariadb://` for MySQL and MariaDB. Special characters in
the password need to be URL encoded. For example, a space becomes `%20` and
`@` becomes `%40`.

To keep the password out of the configuration file, set the URL in the
`GITANGO_DATABASE_URL` environment variable instead.

Gitango creates its tables the first time it starts. If the database server
isn't available, Gitango waits up to 60 seconds for it.

## Connections

Each worker opens up to 2 database connections. You can change this with
`database.pool`. On a server with 16 CPU cores, Gitango can use about 70
connections under full load. PostgreSQL allows 100 by default.

## Memory for MySQL

A new MySQL server uses only 128 MB of memory to keep data close at hand. Once your
repositories have more than a few thousand files, give it more. This makes the search and
everything else faster. For example, in `my.cnf` on a server with 8 GB of memory:

```ini
[mysqld]
innodb_buffer_pool_size = 2G
innodb_redo_log_capacity = 1G
```

For MySQL before 8.0.30 and for MariaDB, use `innodb_log_file_size` instead of
`innodb_redo_log_capacity`.

## Migrating between databases

A backup and a restore move Gitango from one database to another, such as from
SQLite to PostgreSQL. See [Move to another database](backup.md#move-to-another-database).
