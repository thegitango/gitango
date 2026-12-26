# Package advisories

Gitango checks the [packages of repositories](../guide/dependencies.md) for known vulnerabilities.
It downloads the advisories from [OSV](https://osv.dev), a public database that collects them from
GitHub, PyPI, Go, RustSec and others.

You don't have to set anything up if your server can reach the internet. Once a day, Gitango
downloads new advisories for npm, PyPI, Go, Cargo, Composer, RubyGems, Maven and Actions, but only
for the ones that repositories on this server use. It doesn't send anything about your server or
its repositories.

**Administration > Security** shows when each of them was updated, and the error if a download
failed. Gitango tries again after three hours. Select **Update now** if you don't want to wait.

## Servers without internet access

Keep a copy of the files on a web server that Gitango can reach:

1. On a computer with internet access, run this script once a day:

   ```bash
   #!/bin/bash
   set -e
   for name in npm PyPI Go crates.io Packagist RubyGems Maven "GitHub Actions"; do
     mkdir -p "/srv/advisories/$name"
     curl --fail --silent --show-error \
       --output "/srv/advisories/$name/new.zip" \
       "https://osv-vulnerabilities.storage.googleapis.com/${name// /%20}/all.zip"
     mv "/srv/advisories/$name/new.zip" "/srv/advisories/$name/all.zip"
   done
   ```

   Remove the kinds of packages that you don't use.

2. Publish the folder `/srv/advisories` with your web server, for example at
   `https://mirror.example.com/advisories`.
3. Set the address in your configuration, and restart Gitango:

   ```toml
   [advisories]
   url = "https://mirror.example.com/advisories"
   ```

Gitango then reads the complete archives every day. If your copy also has the files
`modified_id.csv` and one JSON file for each advisory, as the original does, it only reads what
has changed.

## Turn it off

People can turn off the alerts for their own repositories. To turn them off for everyone, go to
**Administration > Security**, set **Check for vulnerable packages** to **Off** and select
**Use these settings everywhere**.

To only stop the download, set an empty address. Gitango keeps the existing advisories, but new
vulnerabilities don't raise alerts:

```toml
[advisories]
url = ""
```
