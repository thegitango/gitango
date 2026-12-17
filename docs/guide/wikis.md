# Wikis

Write guides and notes for your project in its wiki. Every repository has one, and
everyone who can see the repository can read it.

## Create a page

You need write access to the repository.

1. Select **Wiki** in the menu of the repository, and then **New page**.
2. Enter a title. To put the page in a folder, use a slash, such as
   `guides/First steps`.
3. Write the text in Markdown. You can drag images into it.
4. Select **Create page**.

The page named `Home` opens first when people select **Wiki**.

## Link to other pages

| Write | To link to |
| --- | --- |
| `[[First steps]]` | The page "First steps", in any folder |
| `[[the guide\|First steps]]` | The same page, with the text "the guide" |
| `[[First steps#install]]` | The section "Install" of that page |

A link to a page that doesn't exist yet has a dotted line. Select it to create the
page.

## Add a sidebar and a footer

Select **Add a sidebar** or **Add a footer** next to a page. They're shown on every
page of the wiki, so the sidebar is a good place for links to the most important ones.

## Find a page

Select **View all pages** and enter some words. Gitango looks for them in the titles
and the text. New text can be found a few seconds after you save it.

## See and undo changes

Select **History** on a page to see who changed it. You can then:

* select two versions and **Compare selected versions**
* select **Changes** to see a single change
* open an older version and select **Restore** to bring it back

The history of the whole wiki is under **View all pages > History**. To restore a page
that was deleted, select its name there and open one of its versions.

## Edit the wiki with Git

The wiki is a Git repository of its own. Its address ends with `.wiki.git`:

```sh
git clone https://git.example.com/ada/engine.wiki.git
```

Every Markdown file is a page, and hyphens in its name are spaces in the title. So
`guides/First-steps.md` is the page "First steps" in the folder `guides`. The sidebar
is `_Sidebar.md` and the footer `_Footer.md`. Images can be in the repository too.

Use the same [access token or SSH key](git.md) as for the code. The
[rules](rules.md) of the repository don't apply to its wiki.

## Get notified about changes

Open the **Watch** menu of the repository, select **Custom** and then **Wiki**. To tell
other programs, use the event `gollum` of [webhooks](webhooks.md#events) or
[workflows](workflow-syntax.md#other-events).

## Turn the wiki off

Go to **Settings > General** and clear **Wiki**. The pages are kept, and they're back
when you turn it on again.

In an archived repository, the wiki is read only. Forks start without the pages of the
original.
