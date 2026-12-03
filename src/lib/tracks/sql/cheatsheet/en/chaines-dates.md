# Text and dates

A SQLite date is text: reading, sorting or shifting it goes through the string
functions, with their positional traps.

## Concatenate and measure

`||` glues text together; a `NULL` on either side cancels the whole expression.

```sql
SELECT 'Ada' || ' ' || 42;        -- Ada 42   (the number becomes text)
SELECT 'a' || NULL;               -- NULL
SELECT length('é'), length(CAST('é' AS BLOB));   -- 1 then 2
SELECT instr('abc', 'b'), instr('abc', 'z');     -- 2 then 0
```

`length` counts Unicode characters, `instr` is 1-indexed and returns `0` when
nothing matches.

## Slice and clean

| Expression | Result |
|---|---|
| `substr('abcdef', 1, 3)` | `abc` |
| `substr('abcdef', 0, 3)` | `ab` — position 0 is before the first character |
| `substr('abcdef', -2)` | `ef` — a negative position starts from the end |
| `replace('a-b', '-', '+')` | `a+b` — every occurrence, no regex |
| `replace('abc', '', 'x')` | `abc` — an empty pattern matches nothing |
| `trim('  x  ')` | `x` — the edges only |
| `trim('xyxabcxyx', 'xy')` | `abc` — the argument is a **set** of characters |
| `upper('é')` / `lower('É')` | `é` / `É` — without ICU, only ASCII changes |

```sql
SELECT substr('2024-01-15', 6, 2);   -- 01   the month of an ISO date
SELECT trim('  Ada '), ltrim('  Ada'), rtrim('Ada  ');   -- Ada|Ada|Ada
```

`substr` slices by position, not by pattern: for a shape, use `LIKE` or `GLOB`.

## LIKE and GLOB

| Pattern | `LIKE` | `GLOB` |
|---|---|---|
| zero or more characters | `%` | `*` |
| exactly one character | `_` | `?` |
| character class | no | `[0-9]`, `[!0-9]`, `[abc]` |
| ASCII case | ignored | honoured |
| escaping | `ESCAPE '\'` | `[...]` |

```sql
SELECT 'abc' LIKE 'ABC', 'abc' GLOB 'ABC';     -- 1|0
SELECT 'ab' LIKE 'a_', 'ab' LIKE 'a__';        -- 1|0
SELECT 'a%b' LIKE 'a\%b' ESCAPE '\';           -- 1
```

Both return `NULL` on a `NULL` value, and neither validates a calendar:
`'2024-13-01' GLOB '????-??-??'` is 1.

## Dates: text, nothing but text

The canonical format is `YYYY-MM-DD`: it sorts and compares like text.

```sql
SELECT '2024-01-15' < '2024-02-01';   -- 1
SELECT '2024-01-15' < '2024-1-05';    -- 1   lexicographic comparison
```

`date()`, `time()` and `datetime()` read a date back; `strftime()` writes one.

| Code | Meaning |
|---|---|
| `%Y-%m-%d` | four-digit year, month, day — the canonical format |
| `%d/%m/%Y` | the French format, **not** readable back by `date()` |
| `%H:%M:%S` | hour, minute, second |
| `%j` | day of the year, `061` |
| `%w` | day of the week, Sunday = 0 |

```sql
SELECT strftime('%d/%m/%Y', '2024-01-05');   -- 05/01/2024
SELECT strftime('%Y', '2024-01-05');         -- '2024': always text
SELECT typeof(strftime('%Y', '2024-01-05')); -- text
```

## Date arithmetic

`julianday()` returns a real number of days; the difference between two dates is
a number of days, and noon is half a day.

```sql
SELECT julianday('2024-01-15') - julianday('2024-01-01');   -- 14.0
SELECT julianday('2024-01-15 12:00:00') - julianday('2024-01-15');   -- 0.5
```

| Modifier | Effect |
|---|---|
| `'+1 day'`, `'-2 months'`, `'+1 year'` | shift by days, months, years |
| `'start of month'`, `'start of day'` | go back to the start of the period |
| `'weekday 0'` | advance to the next Sunday |

```sql
SELECT date('2024-01-31', '+1 month');             -- 2024-03-02: overflow
SELECT date('2024-02-29', '+1 year');              -- 2025-03-01
SELECT date('2024-01-31', 'start of month', '+1 month', '-1 day');   -- 2024-01-31
SELECT date('2024-01-31', '+1 day', '+1 month');   -- 2024-03-01
SELECT date('2024-01-31', '+1 month', '+1 day');   -- 2024-03-03
```

Modifiers apply **left to right**. A month added to the 31st overflows instead
of clamping to the last day; a day outside its month is normalised
(`date('2024-02-30')` gives `2024-03-01`), a month outside 01–12 returns `NULL`.
