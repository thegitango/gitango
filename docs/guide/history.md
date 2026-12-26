# Commits, branches and tags

## Commits

**Commits** in the menu of a repository lists the history of a branch. Filter it
by message, author or date. To see the history of a single file, open the file
and select **History**.

Select a commit to see its message and the changed files. You can:

* Switch between **Unified** and **Split** to see both versions below or next
  to each other.
* Select **Hide whitespace** to ignore changes in spaces and tabs.
* Select the button between two sections to show the lines that are hidden
  there.
* Select **Patch** or **Diff** to get the changes as text.

Generated files and files with more than 800 changed lines aren't shown until
you select **Load diff**.

## Comments

Everyone who can see a repository can comment on its commits. To comment on a
line, select the **+** button next to it. Comments support Markdown.

You can edit and delete your own comments. People with maintain access can also
delete the comments of others.

## Verified commits

A commit is **Verified** if it was signed with a key that belongs to the
committer. Add your [SSH](account.md#ssh-keys) or
[GPG](account.md#gpg-keys) key to your account, and set up Git to sign your
commits.

With an SSH key:

```sh
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

With a GPG key:

```sh
git config --global user.signingkey 3AA5C34371567BD2
git config --global commit.gpgsign true
```

The email address of the committer has to be one of the confirmed addresses in
your account. Select **Unverified** on a commit to see why its signature couldn't
be verified.

## Branches

**Branches** lists all branches, and how many commits each one is ahead of and
behind the default branch. With write access, you can create, rename and delete
them. After you delete a branch, you can select **Restore** on the same page.

The default branch can only be renamed by administrators of the repository, and
it can't be deleted. To choose a different one, go to **Settings > General**.

## Tags

**Tags** lists all tags with their messages. With write access, you can create
and delete them. Tags that you create here don't have a message. To add one, use
Git:

```sh
git tag -a v1.0 -m "First version"
git push origin v1.0
```

A tag that belongs to a [release](releases.md) can't be deleted before the
release.

## Compare

Select **Compare** to see what changed between two branches, tags or commits. If
the repository has forks, you can also choose a branch of a fork.

The comparison shows the changes since the last commit that both sides have in
common. You can also enter the address yourself:

| Address | Shows |
| --- | --- |
| `/ada/engine/compare/main...fix/login` | The changes that were made in `fix/login` |
| `/ada/engine/compare/v1.0..v1.1` | All differences between both versions |
| `/ada/engine/compare/main...grace:main` | The changes in the fork of `grace` |

Add `.diff` or `.patch` to an address to get the changes as text.
