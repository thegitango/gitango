# Packages

Publish packages next to your code. Gitango has registries for npm, Python, Maven and Zuri
packages, for container images, and for any other files.

Every package belongs to a user or an organization, and is listed on the
**Packages** tab of its owner. A package has versions, and each version has its own
files. A version can't be changed once it's published, so everyone who installs it
gets the same files.

## Sign in

You can't sign in to a registry with your password. Create an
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
| Public | Everyone, including people who aren't signed in |
| Internal | Everyone who can sign in to this server |
| Private | Only the people and teams that you choose |

Under **Settings > Access** of a package, give people and teams one of these roles:

| Role | What it allows |
| --- | --- |
| Read | Download and install the package |
| Write | Also publish new versions, change tags and yank versions |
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
SHA-256 hash in the header `X-Checksum-Sha256`. If it doesn't match, the
upload is rejected.

A file can't be replaced. To change it, publish a new version, or delete the file
and upload it again.

Download a file with a `GET` request:

```sh
curl --user ada:$TOKEN --remote-name \
  https://git.example.com/packages/generic/ada/engine/1.4.0/engine-linux.tar.gz
```

The response has the hashes of the file in the headers `X-Checksum-Sha256`,
`X-Checksum-Sha1` and `X-Checksum-Md5`. A `DELETE` request deletes the file, and
the version too if it was its last file.

Names of packages and versions have letters, digits, `.`, `_` and `-`, and start
with a letter or a digit. Versions can also have `+` and `~`. Names of files can
have `@` and `=` as well.

## Zuri packages

The registry for Zuri is at `https://git.example.com/packages/zuri`, and all of Zuri's
commands for registries work with it. Names of Zuri packages are unique on the whole
server.

Sign in with an access token. Accounts and tokens are created on the website, so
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
`zuri owner add` gives a person the role Write, and `zuri owner remove` removes
it. For a package with the access of its
repository, give people write access to the repository instead. `zuri yank` needs the
role Write.

Dependencies of a package have to be published on this server too, or name the
registry they come from. An archive can be up to 64 MB, or less if your administrator
set a lower limit for files.

Every server has the package `tango`, for [writing actions](write-an-action.md). It
comes with Gitango and is updated with it, so it can't be published by anyone else.

## npm

The registry for npm is at `https://git.example.com/packages/npm/`. Every package has
the scope of the user or organization that owns it, such as `@ada/engine`, and npm
needs to know which registry each scope uses. Add the scope and a token to `.npmrc`,
in your project or in your home folder:

```ini
@ada:registry=https://git.example.com/packages/npm/
//git.example.com/packages/npm/:_authToken=${TANGO_TOKEN}
```

npm reads `TANGO_TOKEN` from the environment, so the token stays out of the file. You
can also sign in with `npm login --scope=@ada --registry=https://git.example.com/packages/npm/`.
Enter your username, and an access token as the
password. Then publish and install as usual:

```sh
npm publish
npm install @ada/engine
```

A new package is private, unless you publish it with `--access public` or it belongs
to a repository. When the `repository` of `package.json` is a repository on this
server that you can write to, and its owner is the owner of the scope, the package is
linked to it and has its access. Packages without a scope can't be published here, so
install those from their own registry.

These commands work with the registry too:

| Command | What it does |
| --- | --- |
| `npm dist-tag add`, `ls` and `rm` | Changes the tags of versions, which needs the role Write. `latest` always stays |
| `npm deprecate` | Shows a message to everyone who installs a version. It needs the role Write, and an empty message removes it |
| `npm unpublish` | Deletes a version, or the whole package with `--force`. It needs the role Admin |
| `npm owner ls`, `add` and `rm` | Lists the people who can publish, gives a person the role Write, or removes their role |
| `npm access get status` and `set status` | Shows or changes whether a package is public or private |
| `npm access grant` and `revoke` | Gives a team of the organization that owns the package read only or read and write access, or removes it |
| `npm access list packages` and `list collaborators` | Lists the packages of a user, an organization or a team, or the people who can work on a package |
| `npm search` | Finds packages by their names and descriptions. `scope:ada` only finds the packages of one owner |
| `npm whoami`, `npm ping` and `npm profile get` | Shows who the token belongs to, and your account |
| `npm token list`, `npm token revoke` and `npm logout` | Lists and deletes your tokens, which needs a token with `account:read`. `npm logout` deletes the token it signed in with |

For a package with the access of its repository, owners and visibility come from the
repository, so change them there. Tokens are created in your settings, so `npm token
create` and `npm profile set` don't work. A tarball can be up to 64 MB, or less if your
administrator set a lower limit for files. Provenance statements aren't supported, so
publish without `--provenance`.

## Python packages

Every user and organization has their own registry for Python packages. The one of
`ada` is at `https://git.example.com/packages/pypi/ada/`. Upload the files in `dist`
with uv or twine, with your username and an access token as the password:

```sh
uv publish --publish-url https://git.example.com/packages/pypi/ada/ --username ada --password "$TOKEN"
twine upload --repository-url https://git.example.com/packages/pypi/ada/ --username ada --password "$TOKEN" dist/*
```

Install from the address with `simple/` at the end. Public packages don't need the
username and the token:

```sh
pip install --index-url "https://ada:$TOKEN@git.example.com/packages/pypi/ada/simple/" engine
uv add --index "https://ada:$TOKEN@git.example.com/packages/pypi/ada/simple/" engine
```

Names are the same for all spellings that PyPI treats as one, so `My.Engine` and
`my-engine` are one package. A version can have a source archive and a wheel for each
platform. Published files can't be changed. Uploading the same file again has no effect, and
a different file with the same name is rejected.

A new package is private until you change its visibility. When one of the project's
URLs in `pyproject.toml` is a repository on this server that you can write to, and the
registry belongs to the owner of that repository, the package is linked to it and has
its access:

```toml
[project.urls]
Repository = "https://git.example.com/ada/engine"
```

### Packages with dependencies on PyPI

With `--index-url`, pip only looks in the registry you name. If your package needs
others from PyPI, add PyPI with `--extra-index-url https://pypi.org/simple/`. pip then
takes the highest version it finds in either place, so if PyPI has a package with
the same name from someone else, pip could install that one. uv doesn't have this problem,
because it uses the first registry that has the package.

## Maven

Every user and organization has their own registry for Maven packages. The one of `ada`
is at `https://git.example.com/packages/maven/ada`. Gradle, sbt and other tools for Java
use the same address.

Add your username and an access token to `~/.m2/settings.xml`:

```xml
<settings>
  <servers>
    <server>
      <id>gitango</id>
      <username>ada</username>
      <password>YOUR_TOKEN</password>
    </server>
  </servers>
</settings>
```

Then add the registry to your `pom.xml`, with the same `id`, and run `mvn deploy`:

```xml
<distributionManagement>
  <repository>
    <id>gitango</id>
    <url>https://git.example.com/packages/maven/ada</url>
  </repository>
</distributionManagement>
```

Projects that use your packages need the address too. Plugins for Maven go under
`<pluginRepositories>` instead:

```xml
<repositories>
  <repository>
    <id>gitango</id>
    <url>https://git.example.com/packages/maven/ada</url>
  </repository>
</repositories>
```

With Gradle, add the registry to `build.gradle.kts`, and your username and token as
`gitangoUsername` and `gitangoPassword` to `~/.gradle/gradle.properties`:

```kotlin
publishing {
    repositories {
        maven {
            name = "gitango"
            url = uri("https://git.example.com/packages/maven/ada")
            credentials(PasswordCredentials::class)
        }
    }
}
```

The same `maven` block under the project's own `repositories` lets it install your
packages.

Packages are named by their group and artifact, such as `com.example:engine`. The files
of a release can't be changed. Uploading the same file again has no effect, and a different
file with the same name is rejected. A version that ends with `-SNAPSHOT` can be published as
often as you like. Gitango keeps its 20 newest builds, and Maven installs the newest.

A new package is private until you change its visibility. When the `<scm>` of the POM is
a repository on this server that you can write to, and the registry belongs to the owner
of that repository, the package is linked to it and has its access:

```xml
<scm>
  <url>https://git.example.com/ada/engine</url>
</scm>
```

## Container images

Push Docker and OCI images to the registry of this server. The name of an image starts
with the address of the server and the owner, such as `git.example.com/ada/engine`.
Podman, Buildah and Helm use the same addresses.

Sign in with your username, and an access token as the password:

```shell
docker login git.example.com
```

Then tag an image and push it:

```shell
docker build --tag git.example.com/ada/engine:v1.4.0 .
docker push git.example.com/ada/engine:v1.4.0
```

Others pull it by its tag, or by its digest to always get the same image:

```shell
docker pull git.example.com/ada/engine:v1.4.0
```

Names of images are lowercase, also when the name of the owner isn't. A new image is
private until you change its visibility.

Every image you push is a version of the package, named by its digest. A tag moves to
the image that was pushed with it last. Images that lose their only tag stay, and you can
[delete them automatically](#delete-old-versions).

### Images for several platforms

Build and push an image for several platforms at once:

```shell
docker buildx build --platform linux/amd64,linux/arm64 \
  --tag git.example.com/ada/engine:v1.4.0 --push .
```

The package lists it as one version, and its page shows the image for each platform.
They are deleted together.

### Signatures

Signatures and other files that belong to an image, such as the ones of `cosign` and
`oras attach`, are listed on the page of the image and are deleted with it.

### Link an image to its repository

Add this label to your `Dockerfile` to link the image to a repository on this server:

```dockerfile
LABEL org.opencontainers.image.source="https://git.example.com/ada/engine"
```

The repository needs the same owner as the image, and you need write access to it. The
image then has the access of the repository, and its page shows the README. The labels
`org.opencontainers.image.description` and `org.opencontainers.image.licenses` are
shown too.

### Servers without HTTPS

Docker only uses registries with HTTPS, except on `localhost`. For a server without it, add
its address to `/etc/docker/daemon.json` on every machine that pulls images, and restart
Docker:

```json
{
  "insecure-registries": ["git.example.com:3000"]
}
```

## Yank a version

If a version of a Python or Zuri package is broken, yank it: open the version and select
**Yank**. New installs choose another version then, and projects that ask for exactly
the yanked one still work. You can give a reason, which pip shows when it installs the
version anyway. Yanking needs the role Write, and **Restore** makes the version available again. For npm,
use `npm deprecate` instead.

## Let workflows read a package

The workflows of the linked repository can always install a package. For other repositories of the
same owner, open the package, go to **Settings > Access > Workflows** and add them. Their jobs can
then read the package with their own token if they have the permission `packages: read`. They can't
publish or delete versions.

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

A job publishes an npm package with `actions/setup-node`, which writes `.npmrc` for the
scope. Give it the token in `NODE_AUTH_TOKEN`:

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: ${{ tango.server_url }}/packages/npm/
          scope: "@${{ tango.repository_owner }}"
      - run: npm ci
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.TANGO_TOKEN }}
```

A job publishes a Python package with uv:

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
      - run: uv build
      - run: uv publish --publish-url "$TANGO_SERVER_URL/packages/pypi/$TANGO_REPOSITORY_OWNER/"
        env:
          UV_PUBLISH_USERNAME: ${{ tango.actor }}
          UV_PUBLISH_PASSWORD: ${{ secrets.TANGO_TOKEN }}
```

A job publishes a Maven package with `actions/setup-java`, which writes `settings.xml`.
The `server-id` is the `id` of the registry in your `pom.xml`:

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          server-id: gitango
          server-username: MAVEN_USERNAME
          server-password: MAVEN_PASSWORD
      - run: mvn --batch-mode deploy
        env:
          MAVEN_USERNAME: ${{ tango.actor }}
          MAVEN_PASSWORD: ${{ secrets.TANGO_TOKEN }}
```

A job pushes a container image with the actions of Docker. The runner has to
[let jobs use Docker](runners.md#use-docker-in-jobs):

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: git.example.com
          username: ${{ tango.actor }}
          password: ${{ secrets.TANGO_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: git.example.com/ada/engine:${{ tango.ref_name }}
```

Packages published by a job don't start other workflows.

## Link a package to a repository

Linked packages are listed on the **Packages** page of the repository and next to its
code. To link a package, open **Settings** of the package, enter the name of a
repository of the same owner, and select **Link repository**. You need admin access
to the package and to the repository.

When you unlink a package, it keeps the visibility of the repository.

## Delete old versions

Under **Settings > Delete old versions**, choose how many of the newest versions to
keep, how old versions have to be before they're deleted, or both. Once a day, Gitango deletes the
versions that match. A version that a tag points to is never deleted.

## Delete versions and packages

Open a version and select **Delete version**. The last version can't be deleted on
its own: delete the package instead, under **Settings > Danger zone**. When a package
is deleted, its name can be used again.

Container images share their layers. Gitango frees the space of a layer a day after the
last image that uses it is deleted.

## Webhooks and workflows

When a version is published or gets new files or tags, Gitango sends the
`registry_package` [event](webhooks.md#events) to the webhooks of the linked
repository, and to those of the organization that owns the package. For container
images, the event is only sent when they have a tag. Workflows of the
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

Gitango also has endpoints that GitHub doesn't. A `PATCH` on a package changes its
visibility, the repository it's linked to and its cleanup rules, and a `PATCH` on a
version yanks or restores it. Its
`collaborators` and `teams` give people and teams a role. Server administrators
can list and delete any package at `/admin/packages`.
