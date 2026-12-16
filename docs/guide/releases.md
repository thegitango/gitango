# Releases

A release is a version of your project that people can download, with notes and
files. It belongs to a tag.

## Create a release

You need write access to the repository.

1. Select **Releases** in the menu of the repository, and then **New release**.
2. Choose a tag, or enter a new one. A new tag is created from the branch or
   commit in **Target**.
3. Enter a title and describe what changed. **Generate release notes** adds a
   list of the commits since the last release.
4. Select **Publish release**.

To add files, such as installers, select **Save draft** first. Then add the files
and publish the release. Only people with write access can see drafts.

Every release also includes the source code as a ZIP and a tar.gz file.

## Latest release and prereleases

The main page of the repository shows the latest release. This address always
redirects to it:

```text
https://git.example.com/ada/engine/releases/latest
```

| Option | Use it for |
| --- | --- |
| **Set as the latest release** | Most releases. Clear it if you publish a fix for an older version. |
| **Set as a prerelease** | Versions that aren't ready for production. They're never shown as the latest release. |

## Download files with a script

Each file has an address with the tag and its name:

```sh
curl --location --remote-name \
  https://git.example.com/ada/engine/releases/download/v1.0/engine-linux.tar.gz
```

Use `latest` in place of the tag to always get the file of the latest release.

For a private repository, use the [API](api.md#send-requests) with an access token.

## Change or delete a release

Select **Edit** next to a release to change it, or to add and remove files.

Deleting a release also deletes its files. The tag stays.
