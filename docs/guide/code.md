# Browse and edit code

## Find files

The main page of a repository lists its files, the last commit of each one, and
the README. Use the branch menu to switch to another branch or tag.

To open a file by name, press <kbd>t</kbd> or select **Go to file**, and enter a
part of its path.

To find something in the files, enter it in the search field in the header and select the
entry **Code in this repository**. You can also [search in all repositories](search.md#code).

## View files

Code is highlighted in over 130 languages, including Zuri and its Wire
templates. For most languages, a list of the functions and classes in the file
is next to the code. Select one to go to its definition.

These files have a preview:

| Type | Extensions |
| --- | --- |
| Markdown | `.md`, `.markdown` |
| Tables | `.csv`, `.tsv` |
| Jupyter notebooks | `.ipynb` |
| Images | `.png`, `.jpg`, `.gif`, `.webp`, `.avif`, `.bmp`, `.ico`, `.svg` |
| Documents | `.pdf` |
| Video and audio | `.mp4`, `.webm`, `.mov`, `.mp3`, `.ogg`, `.wav`, `.flac`, `.m4a` |

Select **Code** to see the text of a Markdown file, a table or an SVG image.
Files larger than 5 MB can only be downloaded.

## Link to lines

Select a line number to link to that line. To select several lines, hold
<kbd>Shift</kbd> and select the last one. The address in your browser now
contains the lines.

A link to a branch shows the latest version of the file. Press <kbd>y</kbd>, or
select **Copy permalink**, to link to the version you're looking at.

## See who changed a line

Select **Blame** above a file to see the last commit of each line. To see the
lines as they were before that commit, select **Blame before this change**.

To skip commits that only changed the formatting, list their hashes in a file
named `.git-blame-ignore-revs` in the main folder:

```text
# Format all files
2e4f1a6c0d5b8e7f9a3c1d2b4e6f8a0c2d4e6f81
```

## Download files

Select **Code > Download ZIP** on the main page to download all files of a
branch. Each file also has buttons to copy it, download it or open it as plain
text.

Other files can be downloaded at these addresses:

| Address | Download |
| --- | --- |
| `/ada/engine/archive/main.zip` | All files of a branch, tag or commit as a ZIP file |
| `/ada/engine/archive/v1.0.tar.gz` | The same as a tar.gz file |
| `/ada/engine/raw/main/src/app.zu` | A single file |

## Change files in the browser

| To | Do this |
| --- | --- |
| Create a file | Select **Add file > Create new file**. Add folders with a `/` in the name. |
| Upload files | Select **Add file > Upload files** |
| Edit, rename or move a file | Open the file, select **Edit file** and change the text or the path |
| Delete a file | Open the file and select **Delete file** |

Each change is a commit. Enter a message and choose where to save it:

| Option | Result |
| --- | --- |
| Commit to the current branch | Your change is in the branch right away |
| Commit to a new branch and start a pull request | Others can [review](reviews.md) your change first |

Gitango signs these commits, so they show as **Verified**.

Without write access, your change is saved in your fork, and you can open a
[pull request](pull-requests.md#propose-changes-without-write-access).

If someone else changes the same file while you're editing it, Gitango doesn't
overwrite their changes. It keeps your text and asks you to open the latest
version.

The editor supports files up to 1 MB. <kbd>Tab</kbd> indents the selected lines
and <kbd>Shift</kbd> + <kbd>Tab</kbd> moves them back. To leave the editor with
the keyboard, press <kbd>Esc</kbd> and then <kbd>Tab</kbd>.

## Languages

The main page shows how much of your code is in each language. Gitango counts
the files of the default branch after each push. Documentation, data files,
generated files and folders such as `vendor` and `node_modules` aren't
included.

To change how files are counted or highlighted, add a `.gitattributes` file to
the main folder:

```gitattributes
*.inc                tango-language=PHP
lib/parser.js        tango-vendored
src/api/client.ts    tango-generated
examples/**          tango-documentation
config/*.json        tango-detectable
vendor/engine/**     -tango-vendored
```

| Attribute | Effect |
| --- | --- |
| `tango-language` | Sets the language of the files |
| `tango-vendored` | Leaves out files from other projects |
| `tango-generated` | Leaves out generated files |
| `tango-documentation` | Leaves out documentation |
| `tango-detectable` | Includes files that aren't counted by default, such as data |

A `-` in front of the name turns an attribute off.

> [!TIP]
> Moving from GitHub? The attributes in your repository work as they are. See
> [Move from GitHub](move-from-github.md).

## Keyboard shortcuts

Press <kbd>?</kbd> to see the shortcuts of the current page.

| Key | Action |
| --- | --- |
| <kbd>/</kbd> or <kbd>Ctrl</kbd> + <kbd>K</kbd> | Search |
| <kbd>t</kbd> | Go to file |
| <kbd>y</kbd> | Go to the permalink of a file |
| <kbd>g</kbd> then <kbd>c</kbd> | Go to the code |
| <kbd>g</kbd> then <kbd>i</kbd> | Go to the issues |
| <kbd>g</kbd> then <kbd>p</kbd> | Go to the pull requests |
| <kbd>g</kbd> then <kbd>n</kbd> | Go to your notifications |
| <kbd>j</kbd> and <kbd>k</kbd> | Go to the next or previous changed file |
| <kbd>v</kbd> | Mark the changed file as viewed |
| <kbd>n</kbd> and <kbd>p</kbd> | Go to the next or previous conversation |
| <kbd>Ctrl</kbd> + <kbd>Enter</kbd> | Submit a comment |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Go from the editor to the commit message |

On a Mac, use <kbd>Command</kbd> instead of <kbd>Ctrl</kbd>.

In a file, press <kbd>Tab</kbd> until the lines are outlined. The arrow keys choose a
line, and with <kbd>Shift</kbd> they select several. The arrow keys work the same way
in changed files, where <kbd>Enter</kbd> adds a comment to the line.

If you use speech input or press keys by accident, you can turn off the shortcuts
that use a single key. Select **Shortcuts** at the bottom of the menu on the left, or
at the bottom of the page.
