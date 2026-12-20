# Lists

## Common passwords

`common-passwords.txt` has the most common passwords with at least eight
characters, in lowercase, one per line. Gitango rejects them. They come from
the 100,000 most used passwords published by the UK's National Cyber Security
Centre, as collected in
[SecLists](https://github.com/danielmiessler/SecLists) under the MIT License.

## Licenses

`licenses` has the license texts you can add to a new repository. The file
names are SPDX identifiers. The texts come from
[choosealicense.com](https://github.com/github/choosealicense.com). `[year]`
and `[fullname]` are replaced when the file is added.

## Ignore files

`ignore` has the `.gitignore` files you can add to a new repository. They come
from [github/gitignore](https://github.com/github/gitignore), which is in the
public domain under CC0 1.0. The one for Zuri has the same rules as the file
that `zuri init` creates.

## Weaknesses

`weaknesses.txt` has the number and the name of each weakness in the
[Common Weakness Enumeration](https://cwe.mitre.org/) of MITRE, version 5.1,
separated by a tab. Advisories use them. The lines at the top have MITRE's
copyright and license, which every copy has to keep. `tools/weaknesses.zu`
writes the file again from a newer version.
