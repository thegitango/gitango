# Pages

Publish a website from the files of a repository, such as its documentation, a blog or
a project page. Pages serves HTML, CSS, JavaScript, images and other files. It doesn't
run programs on the server.

Pages has to be turned on by your administrator. If you don't see **Pages** in the
settings of a repository, [send them this link](../admin/pages.md).

## Create a site

You need maintain access to the repository.

1. Go to **Settings > Pages**.
2. Select **A branch** to publish files as they are, or **A workflow** if the site has
   to be built first.
3. For a branch, select it, and enter the folder with the site, such as `docs`. Leave
   the folder empty to use all files.
4. Select **Create site**.

The site of the repository `ada/engine`, for example, is at
`https://ada.example-pages.com/engine/`.

## Publish from a branch

Every push to the branch publishes its files, which usually takes a few seconds. Files
and folders that start with a dot are left out, except `.well-known`. So the contents of
`.env` or `.tango` don't end up on the site.

Gitango doesn't change the files. Markdown files aren't turned into web pages, for
example. Use a workflow with a site generator for that.

## Publish with a workflow

A workflow can build the site first, for example with Astro, Vite, Hugo or MkDocs. The
job uploads the finished files, and another job publishes them:

```yaml
name: Deploy site

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - id: pages
        uses: actions/configure-pages@v5
      - run: npm ci
      - run: npm run build
        env:
          BASE_PATH: ${{ steps.pages.outputs.base_path }}
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: tango-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

To start with a finished workflow, go to **Actions > New workflow** and select **Static
site** or **Site built with npm**.

The job needs the permission `pages: write`. These actions are a part of the runner:

| Action | What it does |
| --- | --- |
| `actions/configure-pages` | Tells the build where the site will be |
| `actions/upload-pages-artifact` | Uploads the files in `path`. The default is `_site/`. |
| `actions/deploy-pages` | Publishes them, and waits until visitors see them |

`actions/configure-pages` has these outputs:

| Output | Example |
| --- | --- |
| `base_url` | `https://ada.example-pages.com/engine` |
| `origin` | `https://ada.example-pages.com` |
| `host` | `ada.example-pages.com` |
| `base_path` | `/engine`, or nothing if the site is at the start of its address |

Most site generators need the `base_path`, or links to styles and images don't work. The
setting is called `base` in Vite and Astro, for example.

Only the default branch can deploy to the environment `tango-pages`. You can change that
under **Settings > Environments**.

## Choose the addresses of files

| File | Address |
| --- | --- |
| `index.html` | `/engine/` |
| `about.html` | `/engine/about` and `/engine/about.html` |
| `guide/index.html` | `/engine/guide/` |
| `404.html` | Shown for every address without a file |

Browsers keep files for up to 10 minutes. So visitors can see the earlier version for a
short time after a deployment.

## Use the address without the name of the repository

One site of each owner can be at `https://ada.example-pages.com/`. Select **Show this site
at** this address under **Settings > Pages > Address**. A repository that is named like the
address, such as `ada.example-pages.com`, gets it without this setting.

## Use your own domain

1. Under **Custom domains**, enter the domain, such as `docs.example.com`, and select
   **Add domain**.
2. Create the two DNS records on the page where you manage the domain. The TXT record
   shows that the domain is yours. The CNAME record leads visitors to your site.
3. Wait until the domain is **Active**. Gitango checks the records again and again, and
   more often in the first hours. Select **Check now** if you don't want to wait.

A domain without a subdomain, such as `example.com`, can't have a CNAME record. Use an
ALIAS or ANAME record if your provider has them, or A and AAAA records with the
addresses of the server.

A site can have up to 20 domains. The other addresses lead visitors to the one marked as
**Main**.

When you don't need a domain any more, remove it from the site and delete its DNS
records.

## Private sites

The site of a private or internal repository is only for people who can see the
repository. They sign in with their account, and the site has an address that nobody can
guess. Access ends as soon as they lose access to the repository or sign out.

Administrators of the repository can make the site public under **Settings > Pages >
Visibility**. The repository stays private, but **everyone can read every file of the
site**. With a branch as the source, these are all files in the folder you selected.

## Go back to an earlier version

The settings page lists the deployments. Select **Restore** next to one to show it
again. The next push or workflow publishes a new version as usual.

Your server keeps the files of the last deployments, 10 unless your administrator has
changed that.

## Take a site offline

Under **Settings > Pages > Danger zone**:

* **Take offline** hides the site until the next deployment.
* **Delete site** deletes it with its deployments and domains.

## Limits

* A site can have up to 100,000 files, and 1 GB unless your administrator has changed
  that.
* Symbolic links work in a branch if they lead to files in the same folder. Artifacts of
  workflows can't have any.
