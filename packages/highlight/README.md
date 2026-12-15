# highlight

Syntax highlighting for over 130 languages and file formats, written in Zuri.
It also detects the language of a file and lists the functions and classes in
it.

```zuri
import highlight

var language = highlight.detect('hello.zu')

echo highlight.lines("echo 'Hello'", language)[0]
# <i class="k">echo</i> <i class="s">'Hello'</i>
```

`lines()` returns the HTML of each line. Elements never continue on the next
line, so every line can go into its own table row. Without a language, the text
is only escaped.

## Detecting languages

| Function | Returns |
| --- | --- |
| `detect(path, text)` | The `Language` of a file, or `nil`. The text is optional. It's used for scripts that start with `#!`, and for extensions that several languages share, such as `.h`. |
| `find(name)` | A language by name or alias, such as `js` after the fence of a code block in Markdown. |
| `needs_text(path)` | Whether `detect()` needs the content of a file to be sure. |
| `languages()` | All languages. |

A `Language` has a `name`, a `type` (`code`, `markup`, `data` or `prose`), a
`color` for charts, its `aliases`, and the name of its `grammar`.

## Symbols

`symbols(text, language)` lists the definitions in a file, or the headings of a
Markdown document. Each `Symbol` has a `kind`, such as `class` or `function`, a
`name`, a `line` and a `level` for nesting:

```zuri
var code = 'class Dog {\n  bark() {}\n}'

for symbol in highlight.symbols(code, highlight.find('zuri')) {
  echo '${symbol.line}: ${symbol.kind} ${symbol.name}'
}
# 1: class Dog
# 2: method bark
```

The rules are patterns, not parsers, so unusual formatting can hide a
definition.

## Files written by others

`is_vendored(path)`, `is_generated(path, text)` and `is_documentation(path)`
detect files that shouldn't count when measuring the languages of a project.

## Styles

The output has no colors of its own. Each class is a single letter, which keeps
large files small:

| Class | Used for |
| --- | --- |
| `c` | Comments |
| `s` | Strings |
| `e`, `x` | Escapes and embedded code in strings |
| `n` | Numbers and constants |
| `k` | Keywords |
| `t` | Types |
| `f` | Functions |
| `v` | Properties and variables |
| `p` | Annotations and preprocessor lines |
| `g`, `a` | Tags and attributes |
| `h`, `b`, `i` | Headings, bold and italic text |
| `y`, `d` | Added and deleted lines |

## Grammars

The grammars are in `app/grammars.zu`. They're plain data and only use patterns
that work in both PCRE and JavaScript, so a page can highlight code while
someone types. `rules_of(name)` returns a grammar ready to send to the browser,
and `data()` returns all of them, with the grammar for each language name, file
name and extension.
