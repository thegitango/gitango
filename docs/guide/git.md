# Clone and push

The main page of each repository shows its addresses for HTTPS and SSH. SSH is
easier for daily work because you don't need to enter a password.

## SSH

1. [Add your public key](account.md#ssh-keys) to your account.
2. Copy the SSH address and clone the repository:

   ```sh
   git clone ssh://git@git.example.com:2222/ada/engine.git
   ```

The first time you connect, SSH shows the fingerprint of the server. Compare it
with the one in **Settings > SSH and GPG keys** before you continue.

To check your key, connect without a command:

```console
$ ssh -T -p 2222 git@git.example.com
Hi ada! Your key works, but Gitango doesn't provide shell access.
```

## HTTPS

Use your username and an [access token](api.md#create-an-access-token) as the
password. Your account password doesn't work with Git.

```console
$ git clone https://git.example.com/ada/engine.git
Username for 'https://git.example.com': ada
Password for 'https://ada@git.example.com':
```

The token needs the `repo:read` permission to clone and `repo:write` to push.

Git can save the token, so you only need to enter it once:

| System | Command |
| --- | --- |
| macOS | `git config --global credential.helper osxkeychain` |
| Windows | `git config --global credential.helper manager` |
| Linux | `git config --global credential.helper libsecret` |

Public repositories can be cloned without a token.

## Large repositories

To download less, clone only the latest commit, or all commits without the content of old files:

```sh
git clone --depth 1 ssh://git@git.example.com:2222/ada/engine.git
git clone --filter=blob:none ssh://git@git.example.com:2222/ada/engine.git
```

With the second command, `git log` works as usual, and Git downloads the content of an old file when
you need it. It suits daily work better than `--depth 1`.

## Push an existing project

Create an empty repository in Gitango, and then run:

```sh
git remote add origin ssh://git@git.example.com:2222/ada/engine.git
git push -u origin main
```

> [!TIP]
> Moving from GitHub? Your code owners, templates and language settings work
> without changes. See [Move from GitHub](move-from-github.md).

To move a repository from another server with all its branches and tags:

```sh
git clone --mirror https://old.example.com/engine.git
cd engine.git
git push --mirror ssh://git@git.example.com:2222/ada/engine.git
```

## If a push is rejected

| Message | What to do |
| --- | --- |
| Files can't be larger than 100 MB | Remove the files from your commits, or use [Git LFS](large-files.md). Deleting them in a new commit isn't enough, because they stay in the history. |
| The content of these files wasn't uploaded to Git LFS | Install Git LFS, run `git lfs push --all origin` and push again. |
| main is the default branch and can't be deleted | Choose a different default branch in the repository settings first. |
| You don't have write access to ada/engine | [Fork the repository](pull-requests.md#propose-changes-without-write-access) and open a pull request, or ask an administrator of the repository for write access. |
| The rules of this repository block changes to main | The message lists the [rules](rules.md) that your push doesn't follow. If changes must be made with a pull request, push to a new branch and open one. |
| This access token doesn't have permission to do this | Create a token with the `repo:write` permission. If the token only works for some repositories, check that this one is included. |
| ada/engine is archived and read only | Unarchive it in the repository settings first. |
