# Move from GitHub

**Your repository works on Gitango as it is.** Push it, and its code owners,
templates and language settings apply right away. You don't have to change any
files first.

Gitango has its own names for these settings: the folder `.tango`, and attributes
that start with `tango-`. If your repository doesn't have them, Gitango uses the
folder `.github` and the attributes that start with `linguist-`.

## What works without changes

Files and repositories:

| From GitHub | On Gitango |
| --- | --- |
| `.github/CODEOWNERS` | `.tango/CODEOWNERS` |
| `.github/ISSUE_TEMPLATE` | `.tango/ISSUE_TEMPLATE` |
| `.github/PULL_REQUEST_TEMPLATE.md` | `.tango/PULL_REQUEST_TEMPLATE.md` |
| `.github/PULL_REQUEST_TEMPLATE` | `.tango/PULL_REQUEST_TEMPLATE` |
| A repository named `.github` | A repository named `.tango` |

Attributes in `.gitattributes`:

| From GitHub | On Gitango |
| --- | --- |
| `linguist-language` | `tango-language` |
| `linguist-vendored` | `tango-vendored` |
| `linguist-generated` | `tango-generated` |
| `linguist-documentation` | `tango-documentation` |
| `linguist-detectable` | `tango-detectable` |

To learn what they do, see [code owners](reviews.md#code-owners),
[issue templates](issues.md#templates),
[pull request templates](pull-requests.md#templates) and
[languages](code.md#languages).

## Push your repository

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

## Switch to Gitango's names

We recommend this once you work on Gitango. New features may only support
`.tango` and `tango-`.

```sh
git mv .github .tango
perl -pi -e 's/\blinguist-/tango-/g' .gitattributes
git commit -am "Switch to .tango"
git push
```

If you have a repository named `.github`, do the same there. Then go to **Settings >
General** and rename it to `.tango`.

## If you use both names

`.tango` always comes first. Gitango only looks in `.github` for what `.tango`
doesn't have, and doesn't combine the templates of both folders. If a file has the
same attribute with both names, the one with `tango-` counts.

So you can keep `.github` while you still push to GitHub, and add `.tango` next to
it for everything that should be different on Gitango.
