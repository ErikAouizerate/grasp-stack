# Aggregates and groups

An aggregate flattens rows into one value: `count` counts, `sum` adds up, `avg`
averages. Two questions are enough to read any of them: how many rows does it see, and
what does it return when it sees none?

## Aggregates without `GROUP BY`

| Aggregate | On zero rows | On NULLs |
|---|---|---|
| `count(*)` | `0` | counts every row |
| `count(x)` | `0` | skips NULLs |
| `sum(x)` | `NULL` | skips NULLs |
| `total(x)` | `0.0` | skips NULLs |
| `avg(x)` | `NULL` | skips NULLs |
| `min(x)` / `max(x)` | `NULL` | skips NULLs |

An aggregate query without `GROUP BY` **always returns one row**, even when the table is
empty or the `WHERE` lets nothing through: it is `count(*)` that is 0, not the row that
disappears.

```sql
CREATE TABLE t (x INTEGER);
INSERT INTO t VALUES (1), (NULL), (3);
SELECT count(*), count(x), sum(x), avg(x), total(x) FROM t;
-- 3|2|4|2.0|4.0
```

## `count(*)` versus `count(column)`

| Form | Counts | Value on `1, NULL, 3` |
|---|---|---|
| `count(*)` | rows | `3` |
| `count(x)` | the non-NULL values of `x` | `2` |
| `count(DISTINCT x)` | the distinct non-NULL values | `2` |
| `count(1)` | rows, like `count(*)` | `3` |

The gap between the first two rows is exactly the number of NULLs: that is the test that
finds a half-filled column.

```sql
SELECT count(*) - count(x) FROM t;    -- 1
SELECT x, count(*) FROM t GROUP BY x; -- NULL|1, 1|1, 3|1: NULL is a group of its own
```

## `sum` and `avg`: empty is not zero

`avg(x)` divides by the number of non-NULL values, not by the number of rows. Writing
`sum(x) / count(*)` gives two mistakes at once: the divisor counts NULLs, and two
integers divide as integers.

| Expression | Value on `10, NULL, 20` | Why |
|---|---|---|
| `avg(x)` | `15.0` | 30 divided by 2 values |
| `sum(x) / count(x)` | `15` | integer division, no decimals |
| `sum(x) / count(*)` | `10` | 30 divided by 3 rows |
| sum of an all-NULL group | `NULL` | nothing was added up |

```sql
CREATE TABLE m (g TEXT, x INTEGER);
INSERT INTO m VALUES ('a', 10), ('a', NULL), ('a', 20), ('b', NULL);
SELECT g, sum(x), avg(x), count(x), count(*) FROM m GROUP BY g;
-- a|30|15.0|2|3
-- b|NULL|NULL|0|1
```

## `GROUP BY`: one group per combination

`GROUP BY a, b` groups on the **combination** of both columns; `GROUP BY a` alone leaves
one group per value of `a`.

```sql
CREATE TABLE v (a INTEGER, b INTEGER);
INSERT INTO v VALUES (1, 10), (1, 20), (2, 10);
SELECT a, count(*) FROM v GROUP BY a;        -- 1|2 then 2|1
SELECT a, b, count(*) FROM v GROUP BY a, b;  -- 3 rows, one per pair
SELECT count(*) FROM v GROUP BY a;           -- one row per group, not per table
```

On an empty table, `GROUP BY` produces **no** group and therefore no row, while the bare
aggregate returns one row holding 0.

## `HAVING` filters groups, `WHERE` filters rows

`WHERE` runs before grouping and accepts no aggregate: `WHERE count(*) > 1` raises
`misuse of aggregate`. `HAVING` runs after and compares aggregates. Without `GROUP BY`,
the whole table is a single group and `HAVING` applies to it.

```sql
SELECT a FROM v GROUP BY a HAVING count(*) > 1;              -- 1
SELECT g FROM m WHERE x > 5 GROUP BY g HAVING sum(x) > 25;   -- a
```

## What SQLite tolerates beyond the standard

| Spelling | SQLite | Trap |
|---|---|---|
| `SELECT a, count(*) FROM t GROUP BY b` | accepted | `a` comes from an arbitrary row of the group |
| `SELECT a, max(b) FROM t` | accepted | `a` comes from the row holding the maximum |
| `max(a, b)` with two arguments | scalar | row by row, no longer an aggregate |
| `GROUP BY 1` | accepted | the position in the `SELECT`, not in the table |

PostgreSQL rejects the bare columns (`SELECT a, count(*) … GROUP BY b` and `SELECT a,
max(b)`); `GROUP BY 1`, on the other hand, is standard SQL, means the first output column
there, and works there as it does here.

## To remember

`count(*)` counts rows, everything else skips NULLs. A bare aggregate always returns one
row, a `GROUP BY` may return none. `WHERE` first, `HAVING` after. And for an average,
`avg(x)` — never `sum(x) / count(*)`.
