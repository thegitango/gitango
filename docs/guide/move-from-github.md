# Move from GitHub

**Your repository works on Gitango without changes.** [Import it](#import-your-repository)
with its issues and pull requests, or push it, and its workflows, code owners,
templates and language settings apply right away. You don't have to change any
files first.

Gitango has its own names for these settings: the folder `.tango`, and attributes
that start with `tango-`. If your repository doesn't have them, Gitango uses the
folder `.github` and the attributes that start with `linguist-`.

## What works without changes

Files and repositories:

| From GitHub | On Gitango |
| --- | --- |
| `.github/workflows` | `.tango/workflows` |
| `.github/CODEOWNERS` | `.tango/CODEOWNERS` |
| `.github/ISSUE_TEMPLATE` | `.tango/ISSUE_TEMPLATE` |
| `.github/PULL_REQUEST_TEMPLATE.md` | `.tango/PULL_REQUEST_TEMPLATE.md` |
| `.github/PULL_REQUEST_TEMPLATE` | `.tango/PULL_REQUEST_TEMPLATE` |
| `.github/SECURITY.md` | `.tango/SECURITY.md` |
| `paths-ignore` in `.github/secret_scanning.yml` | `-tango-secrets` in [`.gitattributes`](secrets.md#exclude-files) |
| A repository named `.github` | A repository named `.tango` |

Attributes in `.gitattributes`:

| From GitHub | On Gitango |
| --- | --- |
| `linguist-language` | `tango-language` |
| `linguist-vendored` | `tango-vendored` |
| `linguist-generated` | `tango-generated` |
| `linguist-documentation` | `tango-documentation` |
| `linguist-detectable` | `tango-detectable` |

To learn what they do, see [workflows](actions.md),
[code owners](reviews.md#code-owners), [issue templates](issues.md#templates),
[pull request templates](pull-requests.md#templates),
[security policies](security-advisories.md#security-policy) and
[languages](code.md#languages).

## Workflows

Workflows need a machine that runs their jobs. Ask your administrator if there's a
shared [runner](runners.md), or add your own.

Then add your [secrets and variables](actions-secrets.md) again. GitHub doesn't show
secrets to anyone, so they can't be copied.

| In workflows from GitHub | On Gitango |
| --- | --- |
| `github.ref` and everything else in `github` | `tango.ref` and so on |
| `secrets.GITHUB_TOKEN` | `secrets.TANGO_TOKEN` |
| `$GITHUB_OUTPUT`, `$GITHUB_ENV` and the other variables | `$TANGO_OUTPUT`, `$TANGO_ENV` and so on |

Both names work in every workflow and action. Actions such as `actions/setup-node@v4` are
downloaded from github.com, unless your administrator has turned this off.

Some things are different:

* Runners support Linux and macOS, so `runs-on: windows-latest` doesn't find one.
* Actions that only work with github.com, such as the ones that publish to GitHub Packages,
  aren't supported.
* The command `gh` isn't installed in the images of the runner. Use the
  [API](api.md), or install it in a step.

## Security alerts

Gitango scans all repositories, including private ones, for [secrets](secrets.md) and
[vulnerable packages](dependencies.md). You don't have to turn this on. Programs that
use the API of secret scanning, Dependabot alerts or the dependency graph work here too, and so
do webhooks for `secret_scanning_alert` and `dependabot_alert`.

Some things are different:

* Pull requests that update packages are only for known vulnerabilities, and you
  [turn them on](dependencies.md#pull-requests-with-fixes) in the settings.
  `.github/dependabot.yml` has no effect. Add its passwords for registries again under **Settings >
  Security**.
* Instead of `actions/dependency-review-action`, you can require the check
  [Dependencies](dependencies.md#check-pull-requests).

Results of [code scanners](code-scanning.md) are sent with the same API as on GitHub. The action
`github/codeql-action/upload-sarif` is built into the runner and sends them to Gitango, so
workflows that run a scanner and upload its file work without changes. The check of a tool is
called `Code scanning / Semgrep` instead of `Semgrep`, so rulesets that require it need the new
name.

The steps `init` and `analyze` of `github/codeql-action` are made for GitHub and aren't supported.
To keep using CodeQL, run its command line in a step and send the file that
`codeql database analyze --format=sarif-latest` writes. Check its license first: CodeQL is only
free for open source code.

[Private reports and repository advisories](security-advisories.md) work like on GitHub, with
the same API and the webhook `repository_advisory`. Some things are different:

* Private reports are off until you turn them on, for each repository, organization or the whole
  server.
* Advisories get codes such as `TANGO-2fq7-9xmc-hv3w` instead of `GHSA-` ones. The API still
  calls the field `ghsa_id`.
* Gitango can't request a CVE ID for you. Ask a CVE Numbering Authority and add the ID to the
  advisory.
* There are no temporary private forks. Everyone who can read a repository sees its branches, so
  work on the fix in a private copy of the repository, or push it only when you publish.
* Published advisories raise alerts for the repositories on this server, unless their own
  repository is private. They aren't sent to GitHub's advisory database.

The [security overview](security-overview.md) of an organization and its lists of alerts are open
to all members, for the repositories that they can write to. There is no separate
security manager role. The API for the alerts of an organization is the same as on GitHub, and
`security_and_analysis` of a repository has `secret_scanning` and `secret_scanning_push_protection`.
Other tools in it, such as `advanced_security`, are ignored.

## Pages

[Pages](pages.md) works like on GitHub, if your administrator has turned it on. Create the
site under **Settings > Pages**. Workflows that use `actions/configure-pages`,
`actions/upload-pages-artifact` and `actions/deploy-pages` run without changes. The
environment `github-pages` works too.

Some things are different:

* The address of the site has another domain. `actions/configure-pages` tells the build
  about it.
* Gitango doesn't run Jekyll for the files of a branch. Build the site in a workflow.
* The file `CNAME` has no effect. Add your domain under **Settings > Pages**.

## Import your repository

The [importer](import.md) copies the repository from GitHub with its history, and
also its issues, pull requests, reviews, releases and wiki:

1. Click **+** at the top of any page, and then **Import a repository**.
2. Enter its address, such as `https://github.com/ada/engine.git`, and choose
   **GitHub**.
3. Enter a GitHub token as the password, so that GitHub allows enough requests.
   [Import a repository](import.md#tokens) shows which one.
4. Click **Begin import**.

Issues and pull requests keep their numbers. Comments from people who have an
account here with the same public email address or username are theirs, and
the others link to their GitHub profiles.

## Push your repository

If you only need the code, you can also push it yourself:

1. [Create a repository](repositories.md#create-a-repository) without a README and
   other files.
2. Copy all branches and tags:

   ```sh
   git clone --bare https://github.com/ada/engine.git
   cd engine.git
   git push --mirror https://git.example.com/ada/engine.git
   ```

3. Delete the folder `engine.git`, and clone your repository from Gitango.

If the repository uses [Git LFS](large-files.md), run these commands before
`git push`:

```sh
git lfs fetch --all
git lfs push --all https://git.example.com/ada/engine.git
```

### Push the wiki

The importer copies the wiki for you. To push it yourself, use its own address.
Its pages, links, sidebar and history keep working:

```sh
git clone --bare https://github.com/ada/engine.wiki.git
cd engine.wiki.git
git push --mirror https://git.example.com/ada/engine.wiki.git
```

### Move a gist

Gists are [snippets](snippets.md) on Gitango. A snippet needs a file to start with,
so create one with any file and copy its address from **Code**. Then replace that
file with the gist and its history:

```sh
git clone https://gist.github.com/ada/4b1f9d0c.git gist
cd gist
git push --force https://git.example.com/snippets/2d6c1f0e9b8a4c3d8e7f6a5b4c3d2e1f.git HEAD:main
```

Tools that use the API for gists keep working: `/api/v3/gists` and the other
addresses of gists point to the [API for snippets](api.md). Tokens with the permission
`gist` get `snippet:write`.

## Switch to Gitango's names

We recommend this once you work on Gitango. These features only work with its own names:

| Feature | Name |
| --- | --- |
| [Require several approvals from code owners](reviews.md#sections) | Sections in `.tango/CODEOWNERS` |
| [Require approvals for some files](rules.md#approvals) | `tango-approvals` |
| [Label pull requests by their files](rules.md#labels) | `tango-label` |
| [Write the messages of merges](pull-requests.md#commit-messages) | `.tango/merge-message.md`, `.tango/squash-message.md` |
| [Require workflows in all repositories of an organization](rules.md#required-workflows) | `.tango/workflows` in the repository `.tango` |
| [Limit the size of files](rules.md#sizes) | `tango-max-size` |
| [Keep the settings of a repository in a file](settings-file.md) | `.tango/settings.yml` |

```sh
git mv .github .tango
perl -pi -e 's/\blinguist-/tango-/g' .gitattributes
git commit -am "Switch to .tango"
git push
```

If a workflow uses another one or an action from your repository, change the path in
`uses` too. This command shows them:

```sh
git grep -n 'uses:.*\.github/' .tango
```

If you have a repository named `.github`, do the same there. Then go to **Settings >
General** and rename it to `.tango`.

## If you use both names

`.tango` always comes first. Gitango only looks in `.github` for what `.tango`
doesn't have, and doesn't combine the templates of both folders. If a file has the
same attribute with both names, the one with `tango-` applies.

So you can keep `.github` while you still push to GitHub, and add `.tango` next to
it for everything that should be different on Gitango.
