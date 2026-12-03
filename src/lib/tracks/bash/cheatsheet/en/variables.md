# Variables and expansion

A bash variable is a string, always. No type, no conversion: what changes from one line to
the next is where you cut its name and how you quote it.

## Assigning: no spaces around =

| Written | Effect |
|---|---|
| `v=1` | assigns `1` to `v` |
| `v = 1` | runs the command `v` with the arguments `=` and `1` |
| `v= 1` | assigns the empty string to `v`, then runs `1` |
| `v="a b"` | assigns `a b`, the quotes are gone after the assignment |

An assignment is not an expression: the shell recognises `name=value` as a word of another
kind. One space around the `=` is enough to turn it into an ordinary command, hence
`bash: v: command not found`.

In a test it is the other way round: the space is mandatory.

```bash
[ "$v" = x ]   # compares $v to x
[ "$v"=x ]     # a single argument, "abc=x", non-empty: always true
```

## $v and ${v}: where the name stops

`$v` stops at the first character that cannot appear in a name. To glue a suffix on, you
need the braces:

| Written, with `v=app` | What is read | Result |
|---|---|---|
| `echo "$v-2024"` | `$v` then `-2024` | `app-2024` |
| `echo "$vsuffix"` | the variable `vsuffix`, empty | an empty line |
| `echo "${v}suffix"` | `$v` then `suffix` | `appsuffix` |
| `echo "${v}_x"` | `$v` then `_x` | `app_x` |

The braces also delimit the name when the next character is a letter, a digit or `_`, and
they place an expansion in the middle of a word without ambiguity.

## Empty is not unset

`unset v`: the variable does not exist. `v=""`: it exists and holds the empty string. Both
print the same, and default values do not treat them the same:

| Written | `v` unset | `v` empty | `v=abc` |
|---|---|---|---|
| `${v-x}` | `x` | *(empty)* | `abc` |
| `${v:-x}` | `x` | `x` | `abc` |
| `${v:=x}` | `x`, and `v` becomes `x` | `x`, and `v` becomes `x` | `abc` |
| `${v:+x}` | *(empty)* | *(empty)* | `x` |

Two characters to remember: `:` means "or empty". `-` substitutes without assigning, `:=`
assigns the fallback on the way out, `:+` substitutes when the variable is set.

```bash
unset v
echo "${v:-d} [$v]"   # d []
echo "${v:=d} [$v]"   # d [d] : := wrote into v
```

## Length, and cutting from the ends

`${#v}` gives a character count, not bytes and not words.

| Written, with `v=app-2024-03` | What it cuts | Result |
|---|---|---|
| `${#v}` | — | `11` |
| `${v#*-}` | shortest prefix, up to the first `-` | `2024-03` |
| `${v##*-}` | longest prefix, up to the last `-` | `03` |
| `${v%-*}` | shortest suffix, after the last `-` | `app-2024` |
| `${v%%-*}` | longest suffix, after the first `-` | `app` |

The pattern is a glob pattern (`*`, `?`, `[...]`), not a regular expression. The trap is
symmetry: `#` cuts in front, `%` cuts behind, and the doubled form takes the greediest
match. On a path, `"${path##*/}"` is the file name, `"${path%/*}"` the directory.

## Replacing and changing case

| Written | On `v=banana` | Result |
|---|---|---|
| `${v/a/X}` | the first `a` only | `bXnana` |
| `${v//a/X}` | every `a` | `bXnXnX` |
| `${v/#b/X}` | only at the start | `Xanana` |
| `${v/%a/X}` | only at the end | `bananX` |
| `${v^^}` | all uppercase | `BANANA` |
| `${v,,}` | all lowercase | `banana` |
| `${v^}` | first letter only | `Banana` |

The patterns of `${v/a/X}` are globs too: `"${v//[0-9]/}"` drops digits without reaching
for `tr`, and `"${v/#/-}"` prefixes the value because the empty pattern matches the start
of the word.

## Arrays

```bash
a=(x y "z z")     # 3 elements, no commas
echo "${a[0]}"    # x
echo "${#a[@]}"   # 3 : number of elements
echo "${#a[2]}"   # 3 : length of "z z"
```

Bare `${a[@]}` goes through word splitting: it yields two words here and three for
`a=("un deux" trois)`. `"${a[@]}"` keeps every element whole, and it is the only form to
use when an element may contain a space. `${a[*]}` joins the elements with the first
character of `IFS`, and `"${a[*]}"` makes one word out of them.

## A variable crosses three boundaries

```bash
v=1
(v=2; echo $v)    # 2, then the parenthesis closes
echo $v           # 1

f() { v=2; }      # without local, v is changed for good
f; echo $v        # 2

x=1
bash -c 'echo $x' # an empty line: x is not exported
```

A subshell `( ... )` and a substitution `$( ... )` inherit everything and return nothing. A
function shares the shell's variables, except those declared `local`. A child process only
receives the environment: `export x`, or `x=1 cmd` for a single command.

`readonly v=1` freezes the variable: the next assignment prints an error and **does not
change the value**, the script carries on with `v=1`. A `for v in ...` loop variable is an
ordinary assignment.

## Keep in mind

- `v=1`, never `v = 1`;
- `[ "$v" = x ]`, the spaces around `=` are mandatory in a test;
- `${v}suffix` as soon as the name must end;
- `-` substitutes, `:-` substitutes when empty too, `:=` also assigns;
- `#` and `##` cut in front, `%` and `%%` cut behind, `//` replaces everywhere;
- `"${a[@]}"` for arrays, always quoted;
- `export` to cross a process boundary.
