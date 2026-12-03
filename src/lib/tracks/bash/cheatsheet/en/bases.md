# Commands and quoting

A command is read in two passes: the shell splits, substitutes and expands patterns,
then the program receives words that are already cooked. Almost every quoting bug comes
from the gap between what you typed and what the command receives.

## The shell splits before it executes

An unquoted word is split on spaces, tabs and newlines, then every piece containing `*`,
`?` or `[` is replaced by the files that match.

| Written | What the command receives | Why |
|---|---|---|
| `v="a b"; printf '[%s]' $v` | `[a][b]` | two words, `printf` loops over its arguments |
| `v="a b"; printf '[%s]' "$v"` | `[a b]` | double quotes keep the word whole |
| `echo a b   c` | `a b c` | `echo` joins its arguments with a space |
| `echo *.log` | `*.log` | no file matches: the pattern stays literal |
| `echo *.log` with one file | `app.log` | the shell replaced the pattern before the call |

One rule covers almost everything: quote `"$v"`. A pattern that matches nothing is not
an error, it passes through literally — that is how people delete files while thinking
they listed an empty directory.

## Three kinds of quotes

| Form | Substitutes | Keep in mind |
|---|---|---|
| `'...'` | nothing | everything is literal, even `$` and `\` |
| `"..."` | `$v`, `$(...)`, backticks | `\$`, `\"`, `\\` and backslash-backtick stay escapable |
| `$'...'` | the escapes `\n`, `\t`, `\x41` | it is a quote, so no word splitting |
| `\x` | nothing | protects a single character: `a\ b` is one word |

```bash
echo 'a\nb'      # a\nb : a single line, the backslash is literal
echo $'a\nb'     # two lines
echo "a$'\n'b"   # a$'\n'b : $'...' is not recognised inside "..."
```

`$'...'` is not an expansion, it is another way to quote. Inside `"..."`, a `$` followed
by a single quote triggers nothing: the text comes out as written.

## echo versus printf

`echo` treats its leading arguments as options. An argument that is `-n` or `-e`
disappears, even when it comes from a variable:

```bash
echo "$1"          # if $1 is -n: nothing at all
printf '%s\n' "$1" # -n, whatever the content
```

`printf` never does that, and its format is repeated as many times as there are
arguments:

| Written | Output | Why |
|---|---|---|
| `printf '%s\n' a b` | `a` then `b` | the format is reused for each argument |
| `printf '%s ' a b` | `a b ` | no automatic trailing newline |
| `printf 'a\tb'` | `a`, tab, `b` | the format interprets `\t`, `%s` does not |
| `printf '%s' 'a\tb'` | `a\tb` | `%s` copies the text, escapes included |

Practical rule: `printf '%s\n' "$x"` as soon as the content may start with `-`, `echo`
only for a message you write yourself.

## Separating or chaining

| Written | Effect |
|---|---|
| `a ; b` | `b` always runs |
| `a && b` | `b` only if `a` succeeds |
| `a \|\| b` | `b` only if `a` fails |
| `a &` | `a` in the background, its PID lands in `$!` |

`&&` and `||` have the same precedence and associate to the left, not in logical groups:

```bash
false && echo a || echo b   # b
true || echo a && echo b    # b, because (true || echo a) succeeds
```

`;` clears nothing: what stays in `$?` is the status of the **last** command that ran,
not of the important one.

```bash
false && echo never
echo $?    # 1 : the status of the && list, not of an echo
```

## $(...) rather than backticks

Command substitution replaces the text with the command's output, minus its final
newline. It runs in a subshell: whatever it changes dies with it.

```bash
x=1
echo $(x=2; echo $x) $x    # 2 1
```

`$(...)` quotes like anything else: `"$(...)"` keeps spaces and lines, the bare form
splits them. Backticks do the same job but do not nest without escaping, and they eat
backslashes.

## Arguments that look like options

Two reflexes worth an hour each:

```bash
rm -- -n              # deletes the file named -n
cp -- "$src" "$dst"   # a $src starting with - is an option without --
mkdir -- -x           # same fight
```

`--` ends the option list: everything after it is an operand. And an assignment placed
in front of a command only lives as long as that command:

```bash
x=1
x=2 true
echo $x    # 1 : the assignment was true's environment, not the shell's
```

## Keep in mind

- quote `"$v"` by default, bare `$v` only when you want the splitting;
- `'...'` literal, `"..."` substituting, `$'...'` for escapes;
- `printf '%s\n'` as soon as the content may start with `-`;
- `;` always, `&&` when the rest depends on it, `||` for the fallback;
- `$?` is the status of the last command, not of the important one;
- `--` before any argument that could pass for an option.
