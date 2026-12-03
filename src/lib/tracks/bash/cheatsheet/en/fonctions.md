# Functions and scope

A bash function is not a function: it is a named command, with its own argument list, its own exit
status, and **no scope** except the one you declare.

## Define, call

```bash
greet() {                       # the form that works everywhere
    printf 'hello %s\n' "$1"
}
function greet { … }            # bash accepts it, never needed
```

The definition is itself a command: it must be **run** before the call. A script that calls
`greet` above the `greet() {` line fails with `greet: command not found`, even when the
definition sits further down the file.

| Written | Effect |
|---|---|
| `greet() { … }` | creates the command `greet` |
| `greet alice` | calls `greet` with `$1=alice` |
| `greet alice bob` | `$1=alice`, `$2=bob`, `$#=2` |
| `type greet` | says whether it is a function, an alias or a file |
| `declare -f greet` | prints the function body |

## $@, $*, $#

| Form | What you get with `set -- "a b" c` |
|---|---|
| `"$@"` | two words: `a b`, `c` — the only safe form |
| `$@` | split on blanks, then globbed: `a`, `b`, `c` |
| `"$*"` | one word: `a b c` (joined by the first character of `IFS`) |
| `$*` | same, then split again |
| `$#` | `2` |
| `shift` | drops `$1`, `$@` becomes `c`, `$#` becomes `1` |

`for x in "$@"` is the default relay: it passes each argument through intact, spaces included.
`for x in $@` is the classic bug that cuts a file name in two.

## return, exit, and the status

A function does not "return" a value: it returns a **status**, 0 to 255.

```bash
exists() {
    [ -e "$1" ]        # the status of the last command is the function's
}

if exists "$file"; then …   # tests the status, not a value
```

| Written | Effect |
|---|---|
| `return 1` | leaves the function, status 1, the script goes on |
| `exit 1` | leaves the **script**, status 1 |
| `printf '%s\n' "$v"` | to hand back a *value*, write it on stdout and let the caller capture it |
| `v=$(f)` | captures the output, not the status |
| `if v=$(f); then` | captures the output **and** tests the status |

```bash
upper() { printf '%s\n' "${1^^}"; }
name=$(upper alice)     # alice → ALICE
```

## Scope: everything is global, except local

Without `local`, an assignment inside a function changes the caller's variable — and a global one
when the caller has none.

```bash
count() {
    n=1                    # global: n now exists in the whole shell
}
n=0
count
printf '%s\n' "$n"         # 1
```

```bash
count() {
    local n=1              # local to this call, restored on exit
}
```

| Written | Scope |
|---|---|
| `n=1` | the whole shell |
| `local n=1` | the current function and the calls it makes |
| `local -r n=1` | same, read-only |
| `export n=1` | handed to child processes (`env` sees it) |

`local` is **the** difference between a correct recursion and one that overwrites the caller's
values:

```bash
depth() {
    local d=$1
    [ "$d" -le 0 ] && { printf '0\n'; return; }
    printf '%s\n' "$((d + $(depth $((d - 1)))))"
}
```

Without `local d`, every call overwrites the parent's `d` and the result is wrong.

## source versus ./script

| Written | What happens |
|---|---|
| `source ./lib.sh` or `. ./lib.sh` | the file runs **in the current shell**: variables and functions survive |
| `./lib.sh` | a new process: nothing comes back, not even a `cd` or an `export` |
| `export -f f` | exports the function to child bashes |
| `sh ./lib.sh` | a new shell, often without bash: `[[ ]]` may break |

That is why a "configure me" script is sourced (`. .env`) and a task script is executed.

## Remember

- `"$@"` everywhere, unless you explicitly want joining.
- `local` from the first assignment inside a function.
- `return` for a status, `printf` + `$(...)` for a value.
- `exit` only when the whole script must stop.
- The definition must be read before the call, not necessarily written before it.
