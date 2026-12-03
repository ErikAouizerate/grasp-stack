# SQLite traps

SQLite accepts almost anything and converts without warning: half of these traps come from that.
Every block below runs as-is in the sandbox.

## Affinity is not a type

A column carries an affinity, not a strict type: `TEXT` converts a number on write, `NUMERIC`
converts text that looks like a number, and a column with no declared type converts nothing.

```sql
CREATE TABLE t(x TEXT);
INSERT INTO t VALUES (5), ('9');
SELECT typeof(x), x FROM t;            -- text|5, text|9

SELECT count(*) FROM t WHERE x = 5;    -- 1: affinity turns 5 into '5'
SELECT count(*) FROM t WHERE x = 5.0;  -- 0: '5.0' is not '5'
```

| Column | `WHERE x = 5` on `'5'` | What happens |
|---|---|---|
| `x TEXT` | true | the number is converted to text |
| `x NUMERIC` | true | `'5'` is converted to an integer |
| `x` (no type) | false | no conversion: integer against text |

With no column affinity, a number never equals a text: `SELECT '1' = 1;` returns `0`, not `NULL`.
Arithmetic, on the other hand, converts: `'10' + 5` is `15` and `'abc' + 1` is `1`.

## `''`, `NULL`, and `IS`

`NULL` is the absence of a value; `''` is an empty value. Any comparison with `NULL` yields `NULL`,
so the row is filtered out.

```sql
SELECT '' IS NULL, '' = NULL, NULL IS NULL;   -- 0|NULL|1
SELECT length(''), length(NULL);              -- 0|NULL
```

| Expression | Result on an empty column |
|---|---|
| `note = ''` | catches the empty string, never `NULL` |
| `note IS NULL` | catches `NULL`, never `''` |
| `note = NULL` | always `NULL`: zero rows |

`CHECK` only rejects what is false: `CHECK(note <> '')` lets `NULL` through, since `NULL` is neither
true nor false.

## LIKE, GLOB, and case

`LIKE` ignores the case of ASCII letters; `GLOB` respects it, and `GLOB` is the one that knows
character classes and ranges. Neither is accent-aware.

| Pattern | Meaning |
|---|---|
| `LIKE 'ab%'` | `ab` then anything, ASCII case ignored |
| `LIKE 'a_c'` | any single character between `a` and `c` |
| `GLOB 'ab*'` | same idea, but `ABC` does not pass |
| `GLOB '[a-c]bc'` | character class, which `LIKE` reads as literal text |

`'É' LIKE 'é'` returns `0`: the case folding is ASCII only.

## Integer division

`/` on two integers truncates; a leading `1.0 *` forces real arithmetic.

```sql
SELECT 37 / 3, 37 / 3.0;                          -- 12|12.3333333333333
SELECT round(37 / 3, 2), round(1.0 * 37 / 3, 2);  -- 12.0|12.33
```

## The bare column in GROUP BY

`SELECT client, ref FROM commandes GROUP BY client` is accepted and returns an arbitrary row of the
group. With a lone `min` or `max`, the bare column comes from the row that produced the extreme.

```sql
CREATE TABLE commandes(client TEXT, ref TEXT, montant INTEGER);
INSERT INTO commandes VALUES ('ada', 'A1', 10), ('ada', 'A2', 30);

SELECT client, max(montant), ref FROM commandes GROUP BY client;  -- ada|30|A2
```

## AUTOINCREMENT

`INTEGER PRIMARY KEY` aliases `rowid`: the next id is `max + 1`, so the id of a deleted row comes
back. `AUTOINCREMENT` adds a `sqlite_sequence` table and forbids that reuse.

| Declaration | After deleting the largest id |
|---|---|
| `INTEGER PRIMARY KEY` | the next id takes the freed slot |
| `INTEGER PRIMARY KEY AUTOINCREMENT` | next id is `max + 1`, never reused |
| `INT PRIMARY KEY` | not a `rowid` alias: `NULL` is accepted in the column |

## Ordering, NULL, and storage classes

`NULL` is smaller than anything: `ORDER BY v` puts it first, `DESC` puts it last, and `NULLS LAST`
says it explicitly. On a column with mixed values the sort follows storage classes: `NULL`, numbers,
text, blobs.

```sql
CREATE TABLE m(v);
INSERT INTO m VALUES (2), (NULL), ('a'), (1.5);
SELECT v FROM m ORDER BY v;            -- NULL, 1.5, 2, a
SELECT v FROM m ORDER BY v NULLS LAST; -- 1.5, 2, a, NULL
```

On a `TEXT` column, numbers sort as text: `'10'` comes before `'9'`. To sort numeric-looking text in
numeric order, `ORDER BY CAST(code AS INTEGER)` — only while every row is a number.
