# Text processing

`cut`, `sed`, `tr`, `sort`, `uniq`, `grep` and `awk` replace a whole script — provided you know
their defaults. That is where everything is decided.

## `cut`: fields start at 1

```bash
printf 'root:x:0:0:root:/root:/bin/sh\n' | cut -d: -f2
printf 'a:b:c\n' | cut -d: -f2-
printf 'a:b:c\n' | cut -d: -f1,3
printf 'abcdef\n' | cut -c1-3
```

| Form | Result |
|---|---|
| `-d:` | the separator; a tab by default |
| `-f2` | second field |
| `-f2-` | from the second field to the end |
| `-f1,3` | first and third |
| `-s` | drops the lines with no separator |

There is no field 0: `cut` counts like a human. Without `-s`, a line with no separator comes out
whole, which makes you believe the split worked.

## `sed`: one substitution, not all of them

```bash
printf 'aa\n' | sed 's/a/b/'            # ba
printf 'aa\n' | sed 's/a/b/g'           # bb
printf 'ab\ncd\nef\n' | sed -n '2p'     # cd
printf 'ab\ncd\nef\n' | sed '2d'        # ab, ef
```

`g` works per line, not per file: `sed 's/a/b/'` replaces the first occurrence on every line, and on
a thousand lines that is a thousand replacements. `-n` turns off the automatic print; without it,
`2p` prints everything **and** line 2 a second time.

## `sed -E`: extended patterns

```bash
printf 'ab\n' | sed -E 's/(a)(b)/\2\1/'        # ba
printf 'ab\n' | sed 's/\(a\)\(b\)/\2\1/'       # ba, same groups, escaped
printf 'chat\n' | sed -E 's/chat|chien/animal/'
```

Without `-E`, parentheses and the bar are ordinary characters: one backslash per operator, `\(`,
`\)`, `\|`. With `-E` they are operators, and `\1`, `\2` refer to the groups in the replacement.

## `tr`: character by character

```bash
printf 'aB\n' | tr 'a-z' 'A-Z'     # AB
printf 'a b\n' | tr -d ' '         # ab
printf 'a   b\n' | tr -s ' '       # a b
```

| Option | What it does |
|---|---|
| none | replaces each character of the set |
| `-d` | deletes the characters of the set |
| `-s` | squeezes repeats into one |

`tr` knows nothing about patterns or words: `tr 'ab' 'x'` turns `a` **and** `b` into `x`, and a `.`
or a `*` is just another character. `-s` and `-d` look alike and do different things.

## `sort`: text, not numbers

```bash
printf '9\n10\n' | sort                  # 10 then 9
printf '9\n10\n' | sort -n               # 9 then 10
printf 'a:10\nb:9\n' | sort -t: -k2 -n   # b:9 then a:10
printf 'b\na\nb\n' | sort -u             # a, b
```

By default `sort` compares byte by byte: `1` comes before `9`, hence `10` before `9`.

| Need | Option |
|---|---|
| numeric order | `-n` |
| sort on a field | `-k2` with `-t:` |
| no duplicates | `-u` |
| reverse order | `-r` |

Without `-t:`, field 2 does not exist: the default separator is blank, and `-k2 -n` compares the
whole line.

## `uniq`: the neighbour, nothing else

```bash
printf 'a\nb\na\n' | uniq -c             # 1 a, 1 b, 1 a
printf 'a\nb\na\n' | sort | uniq -c      # 2 a, 1 b
printf 'a\nb\na\n' | sort | uniq -d      # a
printf 'a\nb\na\n' | sort | uniq -u      # b
```

`uniq` only compares with the previous line: without an upstream `sort` it sees no duplicate at all.
`-c` counts, `-d` keeps only the repeated values, `-u` only the unique ones, and the count comes out
first, padded with spaces.

## `grep`: count, invert, test

| Command | What it gives |
|---|---|
| `grep -c a f` | number of **lines** holding `a` |
| `grep -o a f \| wc -l` | number of **occurrences** |
| `grep -v a f` | lines that do not hold `a` |
| `grep -q a f` | nothing, only `$?` |
| `grep -n a f` | the line, with its number in front |

`-q` leaves stdout alone: `if grep -q a f; then` tests the exit status. Careful, `grep -c` prints `0`
**and** exits 1 when nothing matches: the count is right, the status is a failure.

## `awk`: columns and totals

```bash
printf 'a:b\n' | awk -F: '{print $2}'                 # b
printf '1\n2\n3\n' | awk '{s+=$1} END {print s}'      # 6
printf '' | awk '{s+=$1} END {print s+0}'             # 0
```

`-F:` sets the input separator. A line with no separator has a single field: `$2` is empty, so
`print $2` emits an empty line. In `END`, a variable that was never added to is not `0` but an empty
string: `{s+=$1} END {print s}` on empty input prints an empty line, `s+0` prints `0`.

## Heads and tails

```bash
head -n 3 f              # the first three lines
tail -n 2 f              # the last two
tail -n +2 f             # everything but the first
head -n 3 f | tail -n 1  # the third line
```

`tail -n +2` skips a header: the `+` counts from the start, whereas `tail -n 2` gives the last two
lines. Two commands that look alike and answer different questions.

## The reflex

| Need | Tool |
|---|---|
| one field | `cut -d: -f2` |
| one substitution | `sed 's/a/b/g'` |
| one character too many | `tr -d`, `tr -s` |
| an order, a dedupe | `sort`, `sort -u` |
| a count per value | `sort \| uniq -c` |
| lines, not occurrences | `grep -c` |
| a total | `awk` |
