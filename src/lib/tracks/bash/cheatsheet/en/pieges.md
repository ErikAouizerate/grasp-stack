# The traps

The shell reports almost nothing: a badly quoted word becomes two arguments, a failed `cd` lets the
script carry on, and a misplaced redirection empties the file it was supposed to read. These are
the mistakes that pass silently.

## The unquoted word

An unquoted `$var` is split on blanks **and then** globbed.

```bash
f() { printf '[%s]\n' "$@"; }

v="a b"
f $v        # [a] then [b]
f "$v"      # [a b]
f "*"       # [*]: the glob is quoted
f *         # one word per file in the directory
```

The worst case is an empty variable: `rm $dir/file` becomes `rm /file` when `$dir` is empty.

| Written | What the command receives |
|---|---|
| `$v` | the words after splitting and globbing |
| `"$v"` | one word, untouched |
| `"${v}"` | same (braces do not quote, they delimit) |
| `$@` | each argument split again |
| `"$@"` | each argument intact |

## Testing an empty variable

```bash
x=""
[ $x = y ]     # "[: =: unary operator expected": two words instead of three
[ "$x" = y ]   # false, cleanly
[[ $x = y ]]   # false, cleanly: [[ ]] does not split
```

`[` is a **command**: it receives words that are already split. `[[` is a shell keyword, it sees
the unquoted variable without splitting it. Two rules follow:

| Written | Result | Why |
|---|---|---|
| `[ "$v" = x ]` | a comparison | three words for `[` |
| `[ "$v"=x ]` | always true | one word `abc=x`, non-empty |
| `[ "$v" -eq 0 ]` | an error when `v` is not a number | `-eq` is numeric |
| `[[ $v == x* ]]` | a pattern | `==` does pattern matching inside `[[ ]]` |

## Redirections that bite their own tail

```bash
sort f > f      # f is truncated BEFORE sort reads it: empty file
sort f > g      # correct
```

The redirection is opened before the command starts: the same line on both sides of a `>` cannot
work.

```bash
cmd > out 2>&1    # stdout into out, then stderr where stdout goes: out
cmd 2>&1 > out    # stderr to the terminal, stdout into out: the order is read left to right
```

`2>&1` **duplicates** the current descriptor of `1`; it does not mean "stderr goes to stdout" in the
abstract.

## Loops and subshells

Each side of a pipe runs in its own process: whatever is changed on the right is lost.

```bash
n=0
printf 'a\nb\n' | while read -r l; do n=$((n + 1)); done
printf '%s\n' "$n"        # 0: the loop ran in a subshell
```

| Written | Where the loop runs |
|---|---|
| `cmd \| while …` | a subshell: the variables die with it |
| `while … ; done < file` | the current shell: the variables survive |
| `while … ; done < <(cmd)` | the current shell, with a command |
| `for f in $(cmd)` | splitting on blanks + globbing: prefer `for f in "$dir"/*` or `while read` |

## cd and silent failures

```bash
cd /nowhere        # a message, status 1, and the script carries on
cd /nowhere && …   # the rest does not run
set -e             # stops the script… except inside if, &&, ||, !
```

A failed `cd` is the most expensive bug: everything after it runs in the previous directory. Same
for `read` failing on a last line with no trailing newline: the line is lost, not reported.

## echo and printf

```bash
echo "-n"           # nothing: -n is taken for an option
printf '%s\n' "-n"  # -n
v=-e
echo "$v"           # nothing at all
```

`echo` reads its first arguments as options. As soon as a value can come from a variable,
`printf '%s\n' "$v"` is the only safe form — and the only one that does not change behaviour
between two `echo`s (bash's and BusyBox's).

## What creeps in unannounced

| Mistake | What you think | What happens |
|---|---|---|
| `rm -rf "$dir"/*` with an empty `dir` | empties the directory | empties the root directory |
| `cmd \| head -1` | stops `cmd` | `cmd` dies on SIGPIPE, its status disappears |
| `$(cmd)` | returns the output | strips the trailing newlines |
| `[ $? -eq 0 ]` after another command | tests `cmd` | tests the last `echo` |
| `for f in *.txt` with no match | zero iterations | one iteration with the text `*.txt` |
| `read` without `-r` | reads the line | eats the backslashes |

## The checklist

1. Is every `$var` quoted?
2. Is every `local` where it belongs?
3. Does a loop read from a file rather than a pipe?
4. Does a redirection write into the file it reads?
5. Is the `cd` inside an `&&` chain, or checked?
6. Does a value starting with `-` go through `printf`, not `echo`?
