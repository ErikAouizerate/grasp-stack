# Tests and conditions

`[` is not syntax: it is a command, the old `test`. `[[` is a shell keyword. Everything else follows —
word splitting, `&&` inside, `>` turning into a redirection. A badly written test raises no visible
error: it just takes the wrong branch.

## `[` is a command, `[[` is a keyword

| Form | What the shell makes of it | Trap |
|---|---|---|
| `[ -z "$x" ]` | a command with four arguments | unquoted, `$x` can add more |
| `[[ -z $x ]]` | a keyword, one single expression | quotes are optional |
| `[ -n $a && -n $b ]` | two commands | `&&` cuts the line, `[` is left without its `]` |
| `[[ -n $a && -n $b ]]` | a single test | `&&` is an operator there, not a separator |
| `[ "$a" = *.txt ]` | glob expanded before the call | it compares file names |
| `[[ $a = *.txt ]]` | pattern matching | that is what you want here |

```bash
x="a b c"
[ -z $x ]      # bash: [: too many arguments  → status 2, the else branch runs
[ -z "$x" ]    # false, status 1
[[ -z $x ]]    # false, status 1: no splitting
```

Status 2 is not "false": it is a usage error. Inside an `if` it takes the `else` branch without a
word of warning.

## An unquoted empty variable

```bash
x=""
[ -n $x ]      # true! the test only receives one word: -n
[ -n "$x" ]    # false
```

Unquoted, an empty expansion disappears. `[ -n ]` is a one-argument test: it is true because the
string `-n` is not empty. Same cause, another effect: `[ $x = yes ]` becomes `[ = yes ]`, which fails
with `unary operator expected`.

## Strings: `=`, `==` and patterns

`=` and `==` are equivalent; `==` is not POSIX, but bash accepts it in `[ ]` as well as in `[[ ]]`.
The real difference lies elsewhere: inside `[[ ]]`, the right-hand side is a **pattern** unless it is
quoted.

```bash
f=notes.txt
[[ $f = *.txt ]]      # true: pattern
[[ $f == "*.txt" ]]   # false: literal string
[[ $f != *.md ]]      # true: != matches patterns too
```

Inside `[ ]`, the shell expands the glob before the call: with no matching file, `*.txt` stays literal
and the comparison fails; with several matching files, `[` receives too many arguments. Hence the
rule: `[` for exact text, `[[ ]]` as soon as a pattern is involved.

## Numbers: `-eq`, `-gt`, and the `>` trap

| Intent | Right | Wrong |
|---|---|---|
| `a > b` | `[ "$a" -gt "$b" ]` | `[ "$a" > "$b" ]` creates a file named `$b` |
| `a < b` | `[ "$a" -lt "$b" ]` | `[ "$a" < "$b" ]` reads the file `$b` |
| `a >= b` | `-ge` | `=>` does not exist |
| numeric equality | `-eq` / `-ne` | `=` compares text |

```bash
[ 10 > 9 ]        # true, and a file named 9 appears in the directory
[ 10 -gt 9 ]      # true, numeric comparison
[[ 10 > 9 ]]      # false: string comparison, "1" sorts before "9"
```

`-eq`, `-lt`, `-gt` do not lie: on a non-numeric value they return 2 with `integer expected`, which
looks like an `else`. To validate an input, go through a regex:

```bash
[[ $1 =~ ^[0-9]+$ ]] || { echo "integer expected" >&2; exit 2; }
```

## Files: six operators, six different questions

| Operator | True when |
|---|---|
| `-e` | the path exists, whatever it is |
| `-f` | it is a regular file, **link followed** |
| `-d` | it is a directory |
| `-s` | it exists and is not empty |
| `-L` | it is a symbolic link, **target not followed** |
| `-r` `-w` `-x` | readable, writable, executable |

```bash
ln -s /etc/hostname f       # link to a regular file
ln -s /nope broken          # broken link
[ -f f ] && [ -L f ]        # both true: -f follows, -L looks at the link
[ -e broken ]               # false
[ -L broken ]               # true: the link exists, its target does not
```

So `[ -f "$p" ]` does not answer "does the path exist": for `/tmp` it is false, `-e` is true.

## Empty string: `-z` and `-n`

- `-z "$x"` is true when the string is empty;
- `-n "$x"` is true when it is not;
- `[ "$x" ]` is exactly `-n "$x"`, with no second argument.

Under `set -u`, testing a variable that was never assigned aborts the script: write
`[ -z "${x:-}" ]`.

## Arithmetic: `(( ))`

`(( ))` evaluates an expression and returns 0 when the result is non-zero, 1 when it is zero.

```bash
n=0
(( n++ ))          # status 1: the expression is the old value, 0
(( ++n ))          # status 0: the expression is the new value, 2
if (( n > 0 )); then echo positive; fi
```

Two consequences. Under `set -e`, `(( n++ ))` kills the script when `n` is 0; and since unknown names
are 0, `x=abc; (( x > 0 ))` is simply false, with no error: `(( ))` validates nothing.

## `!` and compound conditions

`!` reverses the status of a command, not of an expression: `[ ! -e "$f" ]` (the space is mandatory),
`if ! grep -q pattern file; then`. Inside `[ ]`, `-a` and `-o` combine tests but become ambiguous as
soon as an operand looks like `-a`; `[[ ]]` with `&&` has no such flaw. A negated command is "under
test": `set -e` ignores its failure.

## `if cmd` rather than `[ $? -eq 0 ]`

| Form | Verdict |
|---|---|
| `if cmd; then` | the status is tested directly |
| `cmd; if [ $? -eq 0 ]; then` | correct, as long as nothing comes in between |
| `cmd; echo done; if [ $? -eq 0 ]` | wrong: `$?` is `echo`'s |
| `if [ $? -eq 0 ]; then` alone | it tests the status from before the `if` |

`$?` is overwritten by the next command, `echo` and `[` included. Testing it means using it right
away, or storing it: `status=$?`.

## To remember

- `[[ ]]` in bash, `[` only for exact text and file operators; always quote expansions, or an empty
  string changes the argument count.
- `-gt`, `-lt`, `-eq` for numbers; `>` and `<` are not.
- `-f` follows links, `-L` does not, `-e` accepts directories.
- `(( ))` returns a status: under `set -e`, `(( n++ ))` on 0 stops the script.
- Check what `$?` holds before comparing it.
