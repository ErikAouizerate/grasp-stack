# Strings

`str` is an **immutable** sequence of Unicode characters. Every method
returns a new string; none of them modifies the original.

## Indexing and slices

```python
s = "abcdef"
s[0]        # 'a'
s[-1]       # 'f'
s[1:3]      # 'bc'    end excluded
s[:3]       # 'abc'
s[3:]       # 'def'
s[::2]      # 'ace'
s[::-1]     # 'fedcba'
s[10]       # IndexError
s[10:20]    # ''      an out-of-range slice does not raise
len(s)      # 6       characters, not bytes
```

A negative step walks backwards. `s[5:1:-1]` returns `'fedc'`.

## Essential methods

| Method | Effect |
|---|---|
| `s.split()` | splits on whitespace, **drops the empty strings** |
| `s.split(",")` | splits on the separator, **keeps the empty strings** |
| `s.split(",", 2)` | at most 2 splits (3 pieces) |
| `s.rsplit(",", 2)` | same, from the right |
| `s.splitlines()` | splits on line boundaries, without keeping them |
| `sep.join(iterable)` | joins — method of the **separator** |
| `s.strip()` / `lstrip()` / `rstrip()` | removes whitespace (or the given characters) |
| `s.replace(a, b, n)` | replaces, optionally n times |
| `s.removeprefix(p)` / `removesuffix(s)` | 3.9+, removes it if present |
| `s.upper()` / `lower()` / `casefold()` / `title()` | case |
| `s.startswith(p)` / `endswith(p)` | accepts a tuple of prefixes |
| `s.find(x)` / `rfind(x)` | position or **-1** |
| `s.index(x)` / `rindex(x)` | position or **ValueError** |
| `s.count(x)` | occurrences; `s.count("")` equals `len(s) + 1` |
| `s.partition(sep)` / `rpartition(sep)` | tuple `(before, sep, after)` |
| `s.ljust(n, c)` / `rjust(n, c)` / `center(n, c)` | alignment, padding |
| `s.zfill(n)` | pads the left with zeros (sign preserved) |
| `s.isdigit()` / `isdecimal()` / `isnumeric()` | numeric tests, from strictest to loosest |
| `s.isalpha()` / `isalnum()` / `isspace()` / `isupper()` / `islower()` | content tests |
| `s.encode("utf-8")` | `str` → `bytes` |

```python
"  a  b  ".split()        # ['a', 'b']
"a  b".split(" ")         # ['a', '', 'b']
"".split()                # []
"".split(",")             # ['']
"abc".find("z")           # -1
"abc".index("z")          # ValueError
"42".zfill(5)             # '00042'
"-42".zfill(5)            # '-0042'
"ab".ljust(4, "-")        # 'ab--'
"ab".center(6, "*")       # '**ab**'
"abc".strip("ac")         # 'b'
"aaa".replace("aa", "b")  # 'ba'  (non-overlapping)
"abc".replace("", "-")    # '-a-b-c-'
"abc".count("")           # 4
```

## Formatting: f-strings

```python
name, temp = "Paris", 31.44
f"{name}: {temp:.1f} °C"    # 'Paris: 31.4 °C'
f"{temp:8.2f}|"             # '   31.44|'  width 8, right-aligned
f"{name:<10}|"              # 'Paris     |'  left-aligned
f"{42:05d}"                 # '00042'
f"{255:x}" / f"{255:X}"     # 'ff' / 'FF'
f"{255:b}"                  # '11111111'
f"{1234567:,}"              # '1,234,567'
f"{0.253:.1%}"              # '25.3%'
f"{42:+d}"                  # '+42'
f"{3.7:4.1f}"               # ' 3.7'
f"{name!r}"                 # "'Paris'"
```

| Specifier | Meaning |
|---|---|
| `.2f` | 2 decimals, rounded |
| `8.2f` | total width 8 |
| `<` `>` `^` | left, right, centered |
| `0` | zero padding |
| `,` | thousands separator |
| `%` | multiplies by 100 and appends `%` |
| `d` `x` `b` `o` | decimal / hex / binary / octal integer |
| `e` `g` | scientific / compact notation |

Formatting uses round-half-to-even: `f"{0.5:.0f}"` gives `"0"`,
`f"{1.5:.0f}"` gives `"2"`.

The old `"%05.1f" % 3.14` formatting still works, but f-strings are
the norm.

## Strings and regex

`str` does not understand regular expressions: `"a1b2".split(r"\d")`
returns `['a1b2']`. You need `re.split(r"\d", "a1b2")` → `['a', 'b', '']`.

Likewise, `s.replace()` is literal: to replace a pattern, use `re.sub`.

## Encoding

```python
"é".encode("utf-8")        # b'\xc3\xa9'  → len 2
b"\xc3\xa9".decode("utf-8")  # 'é'
len("é")                   # 1  (characters)
"é".isascii()              # False
```

A `str` is a sequence of code points, a `bytes` is a sequence of bytes. Reading
a file without `encoding` uses the system locale: passing
`encoding="utf-8"` avoids plenty of surprises.

## Idioms

```python
";".join(map(str, values))            # join non-strings
s.strip().lower()                     # normalize an input
" ".join(s.split())                   # collapse whitespace
s.startswith(("http://", "https://"))  # tuple of prefixes
text.removeprefix("INFO: ")           # 3.9+
parts = line.split(";", 3)            # limit the splits
```

To build a lot of text, accumulating into a list then `"".join(list)`
is far more efficient than `text += ...` in a loop (every `+=` copies
the string).
