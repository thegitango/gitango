# Pages

Publish a website from the files of a repository, such as its documentation, a blog or
a project page. Pages serves HTML, CSS, JavaScript, images and other files. It doesn't
run programs on the server.

Your administrator has to [set up Pages](../admin/pages.md) first. Until then, **Pages** isn't
shown in the settings of repositories.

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
and folders that start with a dot, such as `.env` and `.tango`, aren't published, except
`.well-known`.

Files are published without changes, so Markdown files aren't converted to web pages. Use a
workflow with a site generator for that.

## Publish with a workflow

A workflow can build the site first, for example with Astro, Vite, Hugo or MkDocs. One
job builds the site and uploads the files, and another job publishes them:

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

To start from a template, go to **Actions > New workflow** and select **Static
site** or **Site built with npm**.

The job needs the permission `pages: write`. These actions are built into the runner:

| Action | What it does |
| --- | --- |
| `actions/configure-pages` | Provides the address of the site to the build |
| `actions/upload-pages-artifact` | Uploads the files in `path`. The default is `_site/`. |
| `actions/deploy-pages` | Publishes them, and waits until the site is live |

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

Browsers cache files for up to 10 minutes, so visitors may still see the previous version
shortly after a deployment.

## Use the address without the name of the repository

One site of each owner can be at `https://ada.example-pages.com/`. Select **Show this site
at** this address under **Settings > Pages > Address**. A repository that is named like the
address, such as `ada.example-pages.com`, gets it without this setting.

## Use your own domain

1. Under **Custom domains**, enter the domain, such as `docs.example.com`, and select
   **Add domain**.
2. Create the two DNS records on the page where you manage the domain. The TXT record
   verifies that you own the domain. The CNAME record points it to your site.
3. Wait until the domain is **Active**. Gitango checks the records regularly. Select
   **Check now** to check them immediately.

A domain without a subdomain, such as `example.com`, can't have a CNAME record. Use an
ALIAS or ANAME record if your provider has them, or A and AAAA records with the
addresses of the server.

A site can have up to 20 domains. The other addresses redirect to the one marked as
**Main**.

When you no longer need a domain, remove it from the site and delete its DNS
records.

## Private sites

The site of a private or internal repository is only for people who can see the
repository. They sign in with their account, and the site has a random address that
can't be guessed. Access ends as soon as they lose access to the repository or sign out.

Administrators of the repository can make the site public under **Settings > Pages >
Visibility**. The repository stays private, but **everyone can read every file of the
site**. With a branch as the source, these are all files in the folder you selected.

## Go back to an earlier version

The settings page lists the deployments. Select **Restore** next to one to show it
again. The next push or workflow publishes a new version as usual.

By default, the server keeps the files of the last 10 deployments. Your administrator can
change this limit.

## Take a site offline

Under **Settings > Pages > Danger zone**:

* **Take offline** hides the site until the next deployment.
* **Delete site** deletes it with its deployments and domains.

## Limits

* A site can have up to 100,000 files and 1 GB. Your administrator can change the maximum
  size.
* Symbolic links in a branch work if they point to files in the same folder. Artifacts of
  workflows can't contain any.
