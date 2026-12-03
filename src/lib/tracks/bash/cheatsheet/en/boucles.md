# Loops and reading

A loop in bash is not a lexical block, it is a compound command: anything that feeds it — a pipe, a
glob, a substitution — can make it run in another process, and that is where the variables get lost.

## `for` walks over words

```bash
for f in *.txt; do
    echo "$f"
done
```

The pattern is expanded **before** the loop. With no match, bash removes nothing: the loop runs once
with the literal pattern `*.txt`. `shopt -s nullglob` is what gives zero iterations.

| Form | Iterations |
|---|---|
| `for f in *.txt` | one per file, or one with the literal pattern when nothing matches |
| `for f in "$@"` | one per argument, blanks included |
| `for f in $@` | one per **word**: `"a b"` gives two |
| `for f in "$*"` | a single one, all arguments glued together |

`"$@"` is the only form that keeps arguments whole, and an empty argument still counts as one.

## The `for` list is frozen on entry

```bash
set -- a b
n=0
for x in "$@"; do
    n=$((n + 1))
    shift
done
echo "$n $#"     # 2 0
```

`$@` is expanded once, before the first iteration: the `shift` empties the argument list without
shortening the iterations already planned.

## Counting with `for`

```bash
for i in {1..3}; do echo "$i"; done          # 1 2 3
n=3
for i in {1..$n}; do echo "$i"; done         # one iteration: {1..3}
for i in $(seq 1 "$n"); do echo "$i"; done   # 1 2 3, one more process
for ((i = 0; i < 3; i++)); do echo "$i"; done   # 0 1 2
```

Braces expand on **literal bounds**, before parameter expansion: a variable bound goes through
`seq`. The C-style form takes no `$` inside the parentheses, it is already arithmetic.

## `while read`: the subshell that swallows the variables

```bash
n=0
printf 'a\nb\n' | while read -r l; do n=$((n + 1)); done
echo "$n"        # 0
```

Each side of the pipe runs in its own process: the incremented `n` is a subshell's, lost when it
exits. The counter stays at zero, with no error and no message.

The three forms that stay in the current shell:

```bash
while IFS= read -r l; do n=$((n + 1)); done < file
while IFS= read -r l; do n=$((n + 1)); done < <(cmd)
while IFS= read -r l; do n=$((n + 1)); done <<'EOF'
a
b
EOF
```

## `IFS=` and `-r`

| Form | Effect |
|---|---|
| `read l` | trims leading and trailing blanks, eats the `\` |
| `read -r l` | keeps the `\` |
| `IFS= read -r l` | also keeps the blanks: `" a "` stays `" a "` |

```bash
printf ' a\n' | while IFS= read -r line; do echo "[$line]"; done   # [ a]
```

## The last line with no final newline

```bash
printf 'a\nb' | while read -r l; do echo "<$l>"; done           # <a> only
printf 'a\nb' | while read -r l || [ -n "$l" ]; do echo "<$l>"; done   # <a> then <b>
```

The last `read` fails while still filling `l`: the body does not run and the line is lost. The
`|| [ -n "$l" ]` catches that iteration.

## `until`

```bash
until [ "$n" -le 0 ]; do
    echo "$n"
    n=$((n - 1))
done
```

`until` loops **as long as the condition is false**, the opposite of `while`. When it is true from
the start, the body does not run even once.

## `break` and `continue`

```bash
for i in 1 2; do
    for j in a b; do
        break 2       # leaves both loops, not just the inner one
    done
done
```

`break` and `continue` only talk to the loop they are written in. `break 2` and `continue 2` go up
one level: without the number the outer loop carries on as if nothing happened.

## `shift`: consuming the arguments

```bash
while [ "$#" -gt 0 ]; do
    echo "$1"
    shift
done
```

`shift` drops `$1` and moves the rest down; `shift 2` drops two. Always test `$#` before reading
`$1`, or `set -u` stops the script.

## Loading a file in one go

```bash
mapfile -t rows < file
echo "${#rows[@]} line(s), first: ${rows[0]}"
```

`mapfile -t` (or `readarray -t`) gives one array element per line, without the trailing `\n`.
Without `-t`, every element keeps its newline and `"${rows[0]}"` prints across two lines. Just like
`while read`, a `mapfile` sitting in a pipe fills an array that dies with the subshell.
