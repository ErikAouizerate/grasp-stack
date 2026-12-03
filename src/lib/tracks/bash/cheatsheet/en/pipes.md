# Pipes and redirections

`|` feeds one command's output into the next command's input, `>` does the same into a file. Both
read left to right, and that is exactly where scripts go wrong.

## `|` runs both sides at the same time

```bash
cmd1 | cmd2          # stdout of cmd1 -> stdin of cmd2
cmd1 | cmd2 | cmd3
printf 'a\nb\n' | wc -l
```

A pipe is not a queue: both processes start together and the consumer reads as data arrives. The
moment it stops, the producer dies of SIGPIPE:

```bash
yes | head -1        # returns at once: yes is killed
```

That death is not an error for `$?`: `pipefail` is what makes the failure visible, and that is the
subject of the `erreurs` theme.

## Redirecting the three streams

| Form | Effect |
|---|---|
| `> f` | stdout into `f`, truncated at once |
| `>> f` | stdout appended to `f`, creates the file |
| `2> f` | stderr into `f` |
| `2>> f` | stderr appended to `f` |
| `< f` | stdin from `f` |
| `2>&1` | stderr onto stdout **as it is now** |
| `\|&` | shorthand for `2>&1 \|` |

`>` and `>>` create the file when it is missing: an upstream `touch` is useless.

## The order of the redirections matters

`2>&1` does not mean "stderr goes to stdout", it means "stderr becomes a copy of descriptor 1 as it
stands right now". Everything therefore plays out from left to right:

```bash
cmd > f 2>&1            # both into f
cmd 2>&1 > f            # stderr on the terminal, stdout into f
cmd 2>&1 | grep x       # both into the grep
cmd | grep x 2>&1       # stderr on the terminal
cmd 2>&1 > /dev/null    # stderr visible, stdout dropped
```

The second one is the surprise, because it looks like the first: `2>&1` copied the terminal, and the
`> f` that follows only moves stdout.

## `>` truncates straight away

`>` opens the file before the command runs:

```bash
sort f > f              # f is empty: sort reads a file already emptied
sort f > f.new && mv f.new f

for i in 1 2; do echo "$i" > f; done    # f holds 2, not two lines
for i in 1 2; do echo "$i" >> f; done   # two lines
```

## `tee`: the output served twice

```bash
cmd | tee f | grep x        # f keeps everything, the grep filters afterwards
cmd | tee -a f > /dev/null  # appends to f and shows nothing
```

`tee` writes to `f` then copies to its own stdout: the final `>` cuts the display, not the file.

## Here-doc

```bash
cat <<EOF
user: $USER
EOF

cat <<'EOF'
user: $USER
pattern: ^a.*b$
EOF
```

| Delimiter | Effect |
|---|---|
| `<<EOF` | variables, `$(...)`, line continuations expanded |
| `<<'EOF'` or `<<"EOF"` | content taken literally |
| `<<-EOF` | leading tabs stripped, indentation allowed |

A quoted delimiter is the only way to pass a `$` or an `awk` pattern without double escaping.

## Here-string

```bash
wc -c <<< ab        # 3: the string plus a newline
read -r x <<< "$line"
```

`<<<` saves the `echo "$x" |` and its extra process; it always appends a final newline, which counts
as soon as you count bytes.

## Process substitution

```bash
diff <(sort a) <(sort b)
wc -l < <(cmd)
```

`<(cmd)` is replaced by a file name such as `/dev/fd/63`: the output of `cmd` is read like a file.
That is what gives two inputs to a command that only reads one.

| Need | Tool |
|---|---|
| a command reads stdin | `cmd1 \| cmd2` |
| a command wants a file name | `<(cmd)` |
| two inputs for one command | `<(...)` twice |

## Counting what comes out

```bash
printf 'a\nb' | wc -c   # 3 bytes
printf 'a\nb' | wc -l   # 1 line: no final newline
printf 'a b' | wc -w    # 2 words
```

`wc -c` counts bytes, not characters; `-l` counts newlines, so a file with no final newline has one
more entry than it has lines.
