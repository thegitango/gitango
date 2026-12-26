# Search

Press `/` or Ctrl + K (⌘ K on a Mac) on any page and start typing. While you type,
Gitango suggests repositories, people, issues and pages. In a repository, it also suggests
files, and a number such as `#12` takes you straight to that issue or pull request. Choose a
suggestion with the arrow keys, or press Enter to search everywhere.

The results are on one page with all kinds in the sidebar: repositories, code, issues, pull
requests, discussions, people, commits, wikis, snippets, projects and packages. You only
find what you can see.

## Write a search

```text
parser topic:http language:zuri -user:ben
```

This finds repositories with the word "parser", the topic `http` and the language Zuri that
don't belong to ben.

* Several words have to appear together, in any order. Upper and lower case don't matter.
* Words are found inside of others too, so `pars` finds "parser".
* Use quotes to keep words together: `"read header"`.
* Put `-` before a word or a filter to exclude it.
* Use `@me` for yourself: `author:@me`.
* Numbers can be compared: `stars:5`, `stars:>=5`, `stars:5..20`.
* Dates can be compared too: `created:>2026-01-31`, `created:2026-01-01..2026-03-31`. `@today-7d` is a week
  ago.
* Add `sort:` to change the order, or use the **Sort** menu.

## Code

| Filter | Finds files |
| --- | --- |
| `parse header` | With both words, in the content or the path |
| `"parse header"` | With the words next to each other |
| `/parse_\w+\(/` | That match a regular expression |
| `symbol:Parser` | That define a class, function or something else with this name |
| `content:parser` | With a word in the content. The path doesn't count. |
| `path:src/` | In a folder. `path:*.toml` finds files by the end of their name. |
| `language:zuri` | In a language |
| `repo:ada/engine`, `org:acme`, `user:ada` | In a repository, or in all of an organization or user |
| `branch:next` | On another branch, tag or commit. Needs one `repo:`. |

Files that define what you search for come first.

Gitango searches the default branches, except for forks, files over 350 KB, and files that
are generated or copied from other projects. Your repository can
[define which files these are](code.md#languages). To search in a fork, name it with `repo:`.

After a push, it takes a moment until the new content is found in a search of all
repositories. A search with one `repo:` always uses the latest commit.

A word needs at least three characters. Shorter ones only work together with `repo:`,
`org:`, `user:`, `language:` or `path:`. The search stops after 1,000 files, so add a filter
if you don't find what you need.

## Repositories

| Filter | Finds repositories |
| --- | --- |
| `in:name`, `in:description`, `in:topics`, `in:readme` | With the words in this place. Without it, the first three are searched. |
| `user:ada`, `org:acme` | Of a user or an organization |
| `language:zuri` | Mostly written in a language |
| `topic:http`, `topics:>3` | With a topic, or with more than 3 |
| `license:mit` | With a license |
| `stars:>10`, `forks:>2` | With more than 10 stars or 2 forks |
| `size:>1000` | Larger than 1,000 KB |
| `created:`, `updated:`, `pushed:` | By date |
| `is:public`, `is:internal`, `is:private` | That some or all people can see |
| `archived:false`, `is:template` | That aren't archived, or that are templates |
| `fork:true`, `fork:only` | Including forks, or only forks. By default, forks aren't included. |

Sort by `stars`, `forks`, `updated`, `created` or `name`.

## Issues, pull requests and discussions

They have the same filters as the lists in a repository. See
[Find issues](issues.md#find-issues), [pull requests](pull-requests.md#find-pull-requests) and
[discussions](discussions.md#find-discussions).

## Commits

| Filter | Finds commits |
| --- | --- |
| `timeout` | With a word in the message |
| `1a410ef` or `hash:1a410ef` | By their hash, or the first characters of it |
| `author:ada` | By a user |
| `author-name:ada`, `author-email:ada@example.com` | By the name or address in the commit |
| `author-date:`, `committer-date:` | By date |
| `merge:false` | Without merge commits |
| `repo:`, `org:`, `user:`, `is:private` | In some repositories |

Only commits on default branches are found. Sort by `author-asc` to see the oldest ones
first.

## Everything else

| Kind | Filters | Sort by |
| --- | --- | --- |
| People | `type:user`, `type:org`, `in:username`, `in:bio`, `location:`, `repos:`, `followers:`, `language:`, `created:` | `followers`, `repositories`, `joined` |
| Wikis | `in:title`, `repo:`, `org:`, `user:`, `is:`, `updated:` | `updated`, `title-asc` |
| Snippets | `user:`, `is:public`, `is:hidden`, `stars:`, `created:`, `updated:` | `updated`, `created`, `stars` |
| Projects | `org:`, `user:`, `is:open`, `is:closed`, `is:template`, `created:`, `updated:`, `closed:` | `updated`, `created`, `title-asc` |
| Packages | `type:`, `repo:`, `org:`, `user:`, `downloads:`, `created:`, `updated:` | `updated`, `created`, `downloads`, `name-asc` |

You have to sign in to search for people.

## Search with the API

The [API](api.md) has the same searches for repositories, code, issues, commits,
users, topics and labels:

```console
$ curl "https://git.example.com/api/v1/search/code?q=retry_limit+language:zuri"
```

## Explore

**Explore** in the sidebar of the home page shows what others are working on: repositories
with the most new stars today, this week or this month, new repositories, and the topics and
languages that people use.
