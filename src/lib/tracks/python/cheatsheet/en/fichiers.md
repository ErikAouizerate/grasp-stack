# Files, text, dates

## `open` and modes

```python
with open("data.txt", encoding="utf-8") as f:
    text = f.read()
```

| Mode | Effect |
|---|---|
| `"r"` | read (default), error if missing |
| `"w"` | write, **truncates** immediately |
| `"a"` | append at the end |
| `"x"` | exclusive creation, fails if it exists |
| `"r+"` | read and write |
| `"b"` | binary (`"rb"`, `"wb"`) |
| `"t"` | text (default) |

`with` guarantees the file is closed, even on an exception. Without `with`, you need
`try/finally` and `f.close()`.

| Method | Effect |
|---|---|
| `f.read()` | the whole content as `str` |
| `f.read(n)` | n characters |
| `f.readline()` | one line, with `\n` |
| `f.readlines()` | all lines, with `\n` |
| `f.write(s)` | writes, returns the number of characters |
| `f.writelines(xs)` | writes a sequence of strings, **without** adding a `\n` |
| `f.seek(0)` | goes back to the start |

A second `f.read()` returns `""`: the cursor is at the end.

Iterating over a file is the cheapest way to read it:

```python
with open(path, encoding="utf-8") as f:
    for line in f:
        line = line.rstrip("\n")
```

### Encodings and line endings

- Always specify `encoding="utf-8"`: the default is the system locale
  (often cp1252 on Windows).
- `line.rstrip("\n")` only removes the newline; `strip()` would also remove
  useful spaces. To be CRLF-safe: `line.rstrip("\r\n")`.
- When writing CSV: `open(path, "w", newline="", encoding="utf-8")`.
- In binary mode: `f.read()` returns `bytes`, to decode with `.decode("utf-8")`.

## `pathlib`

```python
from pathlib import Path

p = Path("data") / "obs.csv"      # data/obs.csv, portable
p.name                            # 'obs.csv'
p.stem                            # 'obs'
p.suffix                          # '.csv'
p.suffixes                        # ['.tar', '.gz']
p.parent                          # Path('data')
p.exists(), p.is_file(), p.is_dir()
p.read_text(encoding="utf-8")
p.write_text("abc", encoding="utf-8")
list(p.parent.glob("*.csv"))      # iterator of Path
list(p.parent.rglob("*.csv"))     # recursive
p.mkdir(parents=True, exist_ok=True)
```

`pathlib` replaces `os.path.join`, `os.path.exists` and `glob` in modern code.
Paths stay objects, not strings: `str(p)` when you need it.

## JSON

```python
import json

json.load(f)          # from a file
json.loads(text)      # from a string
json.dump(obj, f)     # to a file
json.dumps(obj)       # to a string
```

| Option | Effect |
|---|---|
| `indent=2` | readable indentation |
| `ensure_ascii=False` | keeps accents |
| `sort_keys=True` | sorted keys |
| `default=str` | converts non-serializable types |

- JSON keys are **always strings**: `{1: "a"}` becomes `{"1": "a"}`.
- `set`, `datetime`, `Decimal` are not serializable: `TypeError`.
- `json.loads("{bad}")` raises `JSONDecodeError`, a subclass of `ValueError`.
- JSON accepts scalars at the root: `json.loads("1")` is `1`.

## CSV

```python
import csv

with open(path, newline="", encoding="utf-8") as f:
    rows = list(csv.reader(f))              # lists of str

with open(path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))          # dicts, headers = first line

with open(path, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f, delimiter=";")
    writer.writerow(["date", "temp"])
    writer.writerows(rows)
```

Everything coming out of `csv` is a **string**: `int(row[0])`, `float(row[1])`.
`DictReader` keeps strings too. When writing, `newline=""` avoids blank lines
on Windows.

## `datetime`

```python
from datetime import date, datetime, timedelta, timezone

date(2024, 7, 1)                       # 2024-07-01
date.fromisoformat("2024-07-01")
datetime.fromisoformat("2024-07-01 14:30:00")
datetime.strptime("01/07/2024", "%d/%m/%Y")
datetime.now()                         # naive, local time
datetime.now(timezone.utc)             # timezone-aware
d.strftime("%Y-%m-%d")                 # formatting
d.isoformat()
(d2 - d1).days                         # timedelta -> days
d + timedelta(days=7, hours=2)
d.weekday()                            # Monday = 0
d.isoweekday()                         # Monday = 1
d.replace(day=1)                       # modified copy
```

| Directive | Meaning |
|---|---|
| `%Y` `%m` `%d` | year, month, day |
| `%H` `%M` `%S` | hour, minute, second |
| `%d/%m/%Y` | day/month/year order |
| `%a` `%b` | abbreviated day and month |
| `%j` | day of the year |
| `%z` `%Z` | timezone |

`date(2024, 2, 30)` raises `ValueError`: calendar validation happens at
construction. Subtracting two `date` objects gives a `timedelta`; `.days` turns
it into an int.

## Regular expressions

```python
import re

re.match(r"\d+", "123abc")       # match at the START
re.search(r"\d+", "abc123")      # anywhere
re.fullmatch(r"\d+", "123")      # the whole string
re.findall(r"\d", "a1b2")        # ['1', '2']
re.findall(r"(\d)(\d)", "1234")  # [('1', '2'), ('3', '4')]
re.sub(r"\s+", " ", text)
re.split(r"[,;]", "a,b;c")       # ['a', 'b', 'c']
re.compile(r"\d+", re.IGNORECASE)
```

| Pattern | Meaning |
|---|---|
| `\d` `\w` `\s` | digit, word character, whitespace |
| `.` | anything except the newline |
| `*` `+` `?` | 0+, 1+, 0 or 1 |
| `{2,4}` | between 2 and 4 |
| `[abc]` `[^abc]` | class, negation |
| `^` `$` | start, end of string (or of line with `MULTILINE`) |
| `(...)` | capturing group |
| `(?:...)` | non-capturing group |
| `\|` | alternative |

**Gotchas**: `$` also matches **before a trailing `\n`**; `\Z` is strict.
`re.match` only anchors at the start, not the end. `str.split` does not
understand regexes. Always use raw strings (`r"\d+"`).

```python
m = re.search(r"(\d{4})-(\d{2})", "2024-07")
m.group(0)     # '2024-07'
m.group(1)     # '2024'
m.groups()     # ('2024', '07')
```

## Reading and writing text: the checklist

1. `encoding="utf-8"` everywhere.
2. `newline=""` for CSV.
3. `rstrip("\r\n")` on the lines you read.
4. Skip blank lines: `if not line.strip(): continue`.
5. Convert explicitly: `int`, `float`, `datetime.strptime`.
6. Handle missing values: `None`, `NaN`, `-999`.
7. Close via `with`.
8. Write without a stray index: `to_csv(index=False)`.
