# Files and paths

`find`, `xargs` and `mktemp` decide whether your script survives a space in a file name. And the
applets are BusyBox ones: a few GNU options simply do not exist.

## `find`: the pattern gets quoted

```bash
find . -name '*.log'           # bash hands the pattern over as is
find . -name *.log             # bash expands first: find gets one or two names
find . -type f -name '*.log'   # files, not directories
```

Unquoted, bash decides: the pattern is replaced by the names of the current directory before `find`
starts. With a single `.log` it looks like it works; with two, `find` gets two words and the command
line is not the same any more.

## Type and depth

```bash
find . -type f -name '*.log'    # files only
find . -type d -name '*.log'    # directories only
find . -maxdepth 1 -type f      # this directory, no descent
find . -mindepth 2 -type f      # subdirectories only
```

`-name` ignores the type: a directory called `vieux.log` comes out of `find . -name '*.log'`, and
`-type f` is what removes it. `-maxdepth` stops the descent, `-mindepth` skips the first levels:
both are given as options, before the tests.

## Acting on what you find

```bash
find . -name '*.tmp' -exec rm {} \;     # one rm per file
find . -name '*.tmp' -exec rm {} +      # a single rm, all the names
```

| Terminator | What `find` does |
|---|---|
| `\;` | runs the command once per file |
| `+` | groups the names into a single command |

The `;` is escaped, otherwise bash ends the command there and `find` receives an incomplete
expression. `{}` is replaced by the path found, one file at a time.

## `-print0` and `xargs -0`

```bash
find . -print0 | xargs -0 rm      # "a b.log" stays a single argument
find . | xargs rm                 # "a b.log" becomes a then b.log
```

`-print0` separates on the null byte and `xargs -0` splits there: a name with a space survives.
Without `-0`, `xargs` splits on blanks and strips the quotes it recognises. GNU has `xargs -d` to
pick another separator; BusyBox does not.

## Temporary files

```bash
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
printf 'x\n' > "$d/work"
```

`mktemp` returns a unique name and creates it; `mktemp -d` creates a directory. The `trap ... EXIT`
cleans up on the way out, success or failure — the mechanism itself is in the `erreurs` theme.
Without the trap, an `exit 1` halfway through leaves the directory behind.

## Names and paths

```bash
basename "/a/b.txt"        # b.txt
basename "/a/b.txt" .txt   # b
dirname "/a/b.txt"         # /a
dirname "b.txt"            # .
readlink -f lien           # absolute path, links and .. resolved
```

| Expression | Result |
|---|---|
| `basename path suffix` | base name, suffix stripped when present |
| `dirname path` | parent directory, `.` when there is no slash |
| `readlink link` | the target as written in the link |
| `readlink -f path` | absolute path, links resolved |

`readlink` without `-f` resolves nothing: it copies the contents of the link. `-f` also accepts an
ordinary path and returns its absolute form.

## Copy, move, delete

```bash
cp fichier cible        # a file
cp -r dossier cible     # a directory, otherwise "omitting directory"
rm -- ./-r              # a name that starts with a dash
```

`cp` without `-r` refuses a directory and exits in error: the copy did not happen. An argument that
starts with `-` is read as an option, even quoted: `rm -- ./-r` and `rm ./-r` name the file, while
`rm "$f"` with `f=-r` fails.

## Sizes

```bash
stat -c '%s' f     # size in bytes
stat -c '%n' f     # file name
du -sh dossier     # space taken on disk
```

`du` counts blocks, not bytes: a file of a few bytes often takes 4 K in its eyes. `stat -c '%s'`
gives the real size, file by file; it is also what replaces GNU's `find -printf`, which does not
exist here.

## BusyBox: what does not exist

| GNU option | Replacement |
|---|---|
| `find -printf` | `-exec stat -c '%s %n' {} \;` |
| `xargs -d` | `-print0` then `xargs -0` |
| `grep -P` | `grep -E` |
| `sort --parallel` | nothing, `sort` stays single-process |

These options are not recent, they are absent: the script fails with `unrecognized option` instead of
going quietly wrong, which is already better.
