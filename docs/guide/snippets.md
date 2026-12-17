# Snippets

Share a piece of code, a log or some notes with a link, without creating a
repository. A snippet has one or more files, the history of every change, comments
and stars.

## Create a snippet

1. Select **New > Snippet**, or **New snippet** on the **Snippets** page.
2. Enter a description if you like, and the name of the file with its ending, such
   as `deploy.sh`. The ending decides the colors of the code. A file without a name
   gets one, such as `file1.txt`.
3. Select **Add file** for more files. A snippet can have up to 100 files, and they
   can't be in folders.
4. Choose who can find it, and select **Create snippet**.

## Public and hidden snippets

| | Public | Hidden |
| --- | --- | --- |
| Listed under **Snippets > All public** and on your profile | Yes | No |
| Found by the search | Yes | No |
| Opened by everyone who has the link | Yes | Yes |

Hidden snippets aren't private. Everyone who has the link can open them, also people
without an account, so don't put passwords or keys in one. Search engines are asked
to leave them out.

## Change a snippet

Only the owner can change a snippet. Select **Edit**, change the files, and select
**Save changes**. To rename a file, change its name. To delete it, select the trash
can next to it.

Every time you save, Gitango keeps the earlier version. The **History** tab lists all
of them. Select **Changes** to see what changed, or the short hash to see the files as
they were.

If the snippet was changed while you were editing it, for example with Git, Gitango
doesn't save your version. Your text stays in the form, so you can copy it before
you open the snippet again.

Files that aren't text, and files larger than 1 MB, can't be changed in the form.
They stay as they are unless you remove them. To change them, use Git.

Line breaks stay as they were. A file with Windows line breaks keeps them after you
edit it in the browser.

## Clone and push

Every snippet is a Git repository with a single branch, `main`. Open **Code** to copy
its address:

```sh
git clone https://git.example.com/snippets/2d6c1f0e9b8a4c3d8e7f6a5b4c3d2e1f.git
```

Everyone who has the link can clone it. To push, use an
[access token](api.md#permissions) with the permission `snippet:write` as your
password, or your [SSH key](git.md#ssh). Gitango refuses pushes with folders, links,
submodules or other branches.

## Star and fork

Select **Star** to find a snippet again under **Snippets > Starred**.

Select **Fork** to copy a snippet with its history to your account. You can then
change your copy, and its page links to the original. If the original is hidden,
only you and its owner see that link. A snippet has one fork per person: if you
forked it before, **Your fork** opens it. Forks stay when the original is deleted.

## Comments

Everyone who is signed in can comment. Write `@` and a name to mention someone.

The owner gets notifications about new comments, and so does everyone who commented
or was mentioned. To get them for another snippet, open the **More** menu next to
**Code** and select **Subscribe**. To stop them, select **Unsubscribe**. You can also
[reply to the emails](notifications.md#reply-by-email).

People can change and delete their own comments, and the owner can delete all
comments on a snippet.

## Link to files and lines

Each file has its own address, such as `#file-deploy-sh`. Select a line number to
link to that line, and hold <kbd>Shift</kbd> to select several. Press <kbd>y</kbd> to
change the address to the version you're looking at, so the link keeps working after
the next change.

Select **Raw** to get a file as it is:

| Address | File |
| --- | --- |
| `/snippets/<id>/raw/deploy.sh` | The latest version |
| `/snippets/<id>/raw/<version>/deploy.sh` | An earlier version |

To download all files, open **Code** and select **Download ZIP**.

## Show a snippet on another website

Open **Code**, copy the line under **Embed**, and paste it into the HTML of the page:

```html
<script src="https://git.example.com/snippets/2d6c1f0e9b8a4c3d8e7f6a5b4c3d2e1f.js"></script>
```

The files are shown where the line is, and the styles of the website don't change
them. Add these to the address to change what's shown:

| Add | To |
| --- | --- |
| `?file=deploy.sh` | Show only this file |
| `?theme=dark` | Use dark colors |
| `?theme=system` | Use the colors of the visitor's device |

Use `&` to add both, such as `?file=deploy.sh&theme=dark`. Websites show changes
within five minutes.

## Delete a snippet

Open the **More** menu next to **Code** and select **Delete snippet**. The files, their history and
all comments are deleted. Forks stay.

Administrators of the server can delete the snippets of others. The
[audit log](../admin/users.md#audit-log) records it.

## Use the API

The [API](api.md) can create, change, star, fork and delete snippets, and add
comments. Tokens need the permission `snippet:read` to list your hidden snippets and
stars and to manage notifications about snippets, and `snippet:write` to change
snippets.
