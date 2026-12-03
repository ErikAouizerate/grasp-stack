# Exit codes and errors

Every command returns an integer from 0 to 255: 0 for success, anything else for a failure. The shell
itself stops nothing. A script whose line 3 fails can very well end with status 0 — that is in fact
the most common case in production.

## `$?`: the status of one command, the last one

| After | `$?` is |
|---|---|
| `false` | 1 |
| `false; echo $?` | 1 |
| `false; echo done; if [ $? -eq 0 ]` | 0: that of `echo` |
| `if false; then :; fi; echo $?` | 0: an `if` with no branch succeeds |
| `grep -q pattern file` with no match | 1 |

`$?` is overwritten by the next command, `echo` and `[` included. Testing it means using it right
away:

```bash
if ! grep -q pattern file; then
    echo "pattern missing" >&2
    exit 1
fi
```

or storing it: `grep -q pattern file; status=$?`.

## `set -e`: narrower than you think

`set -e` stops the script when a command fails, except where the failure is *expected*:

```bash
set -e
false                  # stops
false || true          # continues: the list succeeds
if false; then :; fi    # continues: the condition is under test
! false                 # continues: the command is negated
x=$(false)              # stops: the assignment fails
```

Two cases really surprise people:

- `cd /nope && cmd` **continues**: `cd` is not the last command of the list, `set -e` ignores it, and
  the rest runs in the wrong directory;
- a function whose body contains `false`, called in an `if` or behind an `&&`, never stops: the
  exemption covers the whole body, not just the calling line.

```bash
cd /nope && tar xf app.tar
rm -rf build        # runs anyway, from the current directory
```

```bash
set -e
f() { local x=$(false); echo encore; }
f                   # prints encore: local returns its own status, 0
```

## `set -o pipefail`

```bash
false | true              # status 0: only the last command counts
set -o pipefail
false | true              # status 1
true | false | true       # status 1: the last one that failed
```

Without `pipefail`, a `grep` with no match at the head of a pipeline disappears when the rest succeeds.
With it, `set -e` stops at the first faulty link — and a producer killed by a consumer closing the pipe
exits with 141: `yes | head -1` succeeds with 0, then with 141 under `pipefail`.

## `set -u`

```bash
set -u
printf '%s\n' "$1"           # script: 1: unbound variable  → stops
printf '%s\n' "${1:-}"       # fine, prints an empty line
printf '%s\n' "${1:-none}"   # fine, prints none
```

`${1-}` only replaces an absent value; `${1:-}` also replaces an empty one. Under `set -u`, always test
`${x:-}` rather than `$x` when the variable may be missing.

## `trap`: clean up, and report

```bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
```

Single quotes are mandatory: with double quotes, `$tmp` is expanded **when the trap is set**, often
before the assignment, and `rm -rf` receives an empty string. `ERR` fires on a command that fails,
with the same exemptions as `set -e`:

```bash
trap 'echo "failed at line $LINENO" >&2' ERR
```

`$LINENO` is read when the trap fires (single quotes); with double quotes it is the trap's own line.
`trap - EXIT` removes the trap.

## `exit`, `return`, and the subshell

`exit 1` closes the current shell, hence the whole script; `return 1` only leaves the function (outside
a function, bash refuses and the script continues). A subshell, however, dies alone:

```bash
( exit 1 ); echo $?        # 1, and the script continues
x=$(exit 3); echo $?       # 3, and the script continues
```

## Hiding a message is not fixing it

```bash
grep -q pattern /nope 2>/dev/null; echo $?   # 2: message hidden, failure intact
grep -q pattern /nope || true; echo $?       # 0: the failure is lost
```

`2>/dev/null` hides the diagnostic, not the status. `|| true` resets the status to 0: the next command
will see nothing, and the bug turns into silence.

## The failures that slip through

- a pipeline without `pipefail` whose first link fails;
- `local x=$(cmd)`, which swallows `cmd`'s status;
- an unchecked `cd`, which leaves the rest in the wrong directory;
- `cmd || true`, which erases the status instead of handling it;
- a `trap` in double quotes that cleans up something else than intended;
- `[ $? -eq 0 ]` with an `echo` in between.

A script that ends with 0 must earn it: check the commands that matter, not only the ones that talk.
