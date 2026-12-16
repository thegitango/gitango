# Large files

Git keeps every version of a file, so large files make a repository slow to
clone. [Git LFS](https://git-lfs.com) stores their content separately and only
downloads the versions you need.

Gitango supports Git LFS for every repository. A single file can be up to 5 GB.
Your administrator can change this limit.

## Set up Git LFS

1. Install Git LFS from [git-lfs.com](https://git-lfs.com).
2. Turn it on for your user account. You only need to do this once:

   ```sh
   git lfs install
   ```

3. Choose which files to store in your repository:

   ```sh
   git lfs track "*.psd" "*.mp4"
   git add .gitattributes
   git commit -m "Store designs and videos in Git LFS"
   ```

After that, use `git add`, `git commit` and `git push` as usual. Everyone who
clones the repository needs Git LFS too.

You don't have to sign in separately. Git LFS uses your SSH key or access token.

## Move existing files to Git LFS

`git lfs track` only affects new commits. To also move files that are already
in the history:

```sh
git lfs migrate import --include="*.psd" --everything
git push --force-with-lease --all
```

This rewrites the history, so everyone needs to clone the repository again.

## Limit the size of files

To keep large files out of your repository, set the attribute `tango-max-size` in
`.gitattributes`:

```gitattributes
*.psd    tango-max-size=10m
```

Larger files are rejected when someone pushes them, unless they're in Git LFS. See
[Rules for files](rules.md#rules-for-files).

## Lock files

Changes to images, videos and similar files can't be merged. Lock a file to
tell others that you're working on it:

```sh
git lfs lock designs/logo.psd
git lfs locks
git lfs unlock designs/logo.psd
```

You need write access to lock a file. Administrators of the repository can
remove the lock of someone else with `--force`.
