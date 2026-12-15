# Choosing a database

Gitango works with SQLite, PostgreSQL, MySQL and MariaDB. Everything it does
works on all four.

**Start with SQLite** unless you have a reason not to. There's nothing to
install, and the whole database is one file in the data folder.

**Use PostgreSQL, MySQL or MariaDB** if your company already runs one and
backs it up, or if many people will be busy at the same time. SQLite lets
one change through at a time, while the others handle many at once.

| Database | Oldest version that works |
| --- | --- |
| PostgreSQL | 12 |
| MySQL | 8.0 |
| MariaDB | 10.5 |

Gitango checks the version when it starts and tells you if it's too old.

## Setting one up

Make an empty database, and a user that owns it:

```sql
-- PostgreSQL
create user gitango password 'something long';
create database gitango owner gitango;

-- MySQL and MariaDB
create database gitango;
create user gitango identified by 'something long';
grant all on gitango.* to gitango;
```

Then tell Gitango where it is, in `gitango.toml`:

```toml
[database]
url = "postgresql://gitango:something%20long@localhost:5432/gitango"
```

Start the address with `mysql://` or `mariadb://` for those. Characters such
as spaces, `@`, `/` and `:` in a password have to be written the way they
are in web addresses, so a space becomes `%20`.

If you don't want the password in a file, leave it out of there and set
`GITANGO_DATABASE_URL` in the environment.

Gitango makes its tables the first time it starts. If the database server
isn't up yet, it waits a minute for it.

## Connections

Each part of Gitango opens up to two connections, which is the
`database.pool` setting. On a machine with 16 cores that can add up to about
70 when everything is busy. PostgreSQL allows 100 unless you've changed it.

## Moving to another one later

There's no tool for moving an install from one database to another yet, so
choose with the next year or two in mind.
