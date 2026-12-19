# Packages

Keep the things you build next to your code. Gitango has a registry for files, so
you can publish builds of your programs and install them from scripts, workflows and
other servers.

Every package belongs to a user or an organization, and you find it on the
**Packages** tab of its owner. A package has versions, and each version has its own
files. A version can't be changed once it's published, so everyone who installs it
gets the same files.

## Sign in

Registries don't take your password. Create an
[access token](api.md#create-an-access-token) with these permissions and use it as
the password, with your username:

| Permission | What it allows |
| --- | --- |
| `package:read` | Download and install packages that you can see |
| `package:write` | Publish packages, and change their tags |
| `package:admin` | Delete packages and versions, and change their settings and access |

Everyone can download public packages without signing in.

## Who can use a package

The user who owns a package can always do everything with it, and so can the owners
of an organization that owns one. For everyone else, it depends on whether the
package is linked to a repository.

A linked package has the same access as its repository: people who can read the
repository can install the package, people who can write to it can publish new
versions, and its admins can change the settings. Packages that a workflow publishes
are linked to the repository of the workflow.

A package without a repository has a visibility of its own:

| Visibility | Who can install it |
| --- | --- |
| Public | Everyone, also people who aren't signed in |
| Internal | Everyone who can sign in to this server |
| Private | Only the people and teams that you choose |

Under **Settings > Access** of a package, give people and teams one of these roles:

| Role | What it allows |
| --- | --- |
| Read | Download and install the package |
| Write | Also publish new versions and change tags |
| Admin | Also delete versions, and change the settings and the access |

To give a linked package its own access, turn off **Same access as** the repository
in its settings. The visibility and the roles apply from then on.

## Files

The registry for files takes anything, such as archives of a release, installers or
firmware. Each file has an address of its own:

```text
https://git.example.com/packages/generic/<owner>/<package>/<version>/<file>
```

Upload a file with a `PUT` request. The first upload creates the package and the
version:

```sh
curl --user ada:$TOKEN --upload-file engine-linux.tar.gz \
  https://git.example.com/packages/generic/ada/engine/1.4.0/engine-linux.tar.gz
```

A version can have up to 1,000 files, each up to 5 GB. Your administrator can change
the size limit. To make sure that the file arrived without changes, send its
SHA-256 hash in the header `X-Checksum-Sha256`. Gitango doesn't keep the file if it
doesn't match.

A file can't be replaced. To change it, publish a new version, or delete the file
and upload it again.

Download a file with a `GET` request:

```sh
curl --user ada:$TOKEN --remote-name \
  https://git.example.com/packages/generic/ada/engine/1.4.0/engine-linux.tar.gz
```

The answer has the hashes of the file in the headers `X-Checksum-Sha256`,
`X-Checksum-Sha1` and `X-Checksum-Md5`. A `DELETE` request deletes the file, and
the version too if it was its last file.

Names of packages and versions have letters, digits, `.`, `_` and `-`, and start
with a letter or a digit. Versions can also have `+` and `~`. Names of files can
have `@` and `=` as well.

## Zuri packages

The registry for Zuri is at `https://git.example.com/packages/zuri`, and all of Zuri's
commands for registries work with it. Names of Zuri packages are the same for the whole
server, so a name belongs to the first package that takes it.

Sign in with an access token. Accounts and tokens are made on the website, so
`zuri account create` and signing in with a password don't work:

```sh
echo "$TOKEN" | zuri account login --token-stdin --registry https://git.example.com/packages/zuri
zuri publish --registry https://git.example.com/packages/zuri
```

`zuri account logout` deletes the token, and `zuri account tokens` lists your tokens if
the token has the permission `account:read`. In scripts, set `ZURI_TOKEN` instead of
signing in.

A new package belongs to the owner of the repository in the `repository` of its
`project.toml`, if that repository is on this server, you can write to it, and you can
create packages for its owner. The package is then linked to it. Otherwise the package
is yours, and private until you change its visibility. Installing a private package
needs a token with `package:read`.

`zuri owner list` shows the people who can publish a package. Teams aren't listed.
`zuri owner add` gives a person the role Write, and `zuri owner remove` takes their role
away. For a package with the access of its
repository, give people write access to the repository instead. `zuri yank` needs the
role Write.

Dependencies of a package have to be published on this server too, or name the
registry they come from. An archive can be up to 64 MB, or less if your administrator
set a lower limit for files.

Every server has the package `tango`, for [writing actions](write-an-action.md). It
comes with Gitango, so nobody can publish it, and each update of Gitango adds its new
version.

## Publish from a workflow

Jobs publish with their own token, `${{ secrets.TANGO_TOKEN }}`. Give the job the
permission `packages: write`:

```yaml
name: Release
on:
  push:
    tags: ["v*"]

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - run: make dist
      - name: Upload the build
        run: |
          curl --fail --user "$TANGO_ACTOR:${{ secrets.TANGO_TOKEN }}" \
            --upload-file dist/engine.tar.gz \
            "$TANGO_SERVER_URL/packages/generic/$TANGO_REPOSITORY_OWNER/engine/$TANGO_REF_NAME/engine.tar.gz"
```

A job can publish packages for the owner of its repository, and the packages it
creates are linked to that repository. With `packages: write`, it can also delete
versions of the packages that are linked to its repository, which tools that clean up
old versions need.

A job publishes a Zuri package the same way, with the token in `ZURI_TOKEN`:

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: gitango/setup-zuri@v1
      - run: zuri publish --registry "$TANGO_SERVER_URL/packages/zuri"
        env:
          ZURI_TOKEN: ${{ secrets.TANGO_TOKEN }}
```

What a job publishes starts no other workflows.

## Link a package to a repository

Linked packages are listed on the **Packages** page of the repository and next to its
code. To link a package, open **Settings** of the package, enter the name of a
repository of the same owner, and select **Link repository**. You need admin access
to the package and to the repository.

When you unlink a package, it keeps the visibility that the repository had, so
nobody loses access by surprise.

## Delete old versions

Under **Settings > Delete old versions**, choose how many of the newest versions to
keep, how old a version has to be to go, or both. Once a day, Gitango deletes the
versions that match. A version that a tag points to is never deleted.

## Delete versions and packages

Open a version and select **Delete version**. The last version can't be deleted on
its own: delete the package instead, under **Settings > Danger zone**. When a package
is deleted, its name is free again.

## Webhooks and workflows

When a version is published or gets new files or tags, Gitango sends the
`registry_package` [event](webhooks.md#events) to the webhooks of the linked
repository, and to those of the organization that owns the package. Workflows of the
linked repository can start on it:

```yaml
name: Deploy
on:
  registry_package:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Version ${{ tango.event.registry_package.package_version.version }} is out"
```

## Use the API

The [API](api.md) lists packages and versions, and deletes them, at
`/users/<name>/packages` and `/orgs/<name>/packages`, the same as on GitHub.

Gitango adds what GitHub's API leaves out. A `PATCH` on a package changes its
visibility, the repository it's linked to and its cleanup rules. Its
`collaborators` and `teams` give people and teams a role. Server administrators
can list and delete any package at `/admin/packages`.
