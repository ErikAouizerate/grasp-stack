# Ordering and paging

An order only exists when you write it: where `NULL`s land, what happens to a
tie, and why paging without a sort loses rows.

## Without ORDER BY there is no order

A table has no order: the plan returns rows in whatever order suits it, and two
runs of the same query may differ.

```sql
select a from t;            -- plan order, not guaranteed
select a from t order by a; -- written order, reproducible
```

`ORDER BY` is the last clause before `LIMIT`, and it runs on the result of the
`WHERE`: it does not deduplicate (`DISTINCT` does) and does not group (`GROUP BY`
does).

## Where NULLs land

In SQLite `NULL` is smaller than any other value: it opens an ascending sort and
closes a descending one.

| Sort | Position of `NULL`s |
|---|---|
| `ORDER BY a` | first |
| `ORDER BY a DESC` | last |
| `ORDER BY a NULLS FIRST` | first, whatever the direction |
| `ORDER BY a IS NULL, a` | last: `a IS NULL` is 1 for them |

`NULLS FIRST` and `NULLS LAST` exist since SQLite 3.30. Before that, the
`ORDER BY a IS NULL, a` trick worked everywhere and still does.

## Ties

A sort only orders the keys it is given. Two rows with the same key come out in
an undefined order: the first key puts them next to each other, nothing more.

| Query | What is guaranteed |
|---|---|
| `ORDER BY a` | the order of the values of `a`, nothing about equals |
| `ORDER BY a, b` | `b` breaks the ties on `a` |
| `ORDER BY a DESC, b ASC` | each key carries its own direction |
| `ORDER BY 1` | sorts by the first selected column |

`ORDER BY 1` counts inside the `SELECT` list, not inside the table. An alias from
that list is visible too: `select a as x from t order by x` sorts on `a`.

## LIMIT and OFFSET

| Form | Effect |
|---|---|
| `LIMIT 2` | the first two rows of the sort |
| `LIMIT 2 OFFSET 1` | two rows starting at the second |
| `LIMIT 1, 2` | same thing, old form: `OFFSET 1` then `LIMIT 2` |
| `OFFSET 1` without `LIMIT` | syntax error |
| `LIMIT 5 OFFSET 10` on 3 rows | zero rows, no error |

```sql
select a from t order by a limit 2 offset 2;  -- page 2 of a page size 2
```

Paging without `ORDER BY` has no anchor: between two queries a row may appear
twice or never. Always sort by a stable key, ideally a unique one, before
slicing.

## Collations

A collation decides equality and order for text. `BINARY` compares bytes and is
the default.

| Collation | Compares | Trap |
|---|---|---|
| `BINARY` | bytes | `'Z' < 'a'`, every uppercase before every lowercase |
| `NOCASE` | ASCII case folded | `'a' = 'A'`, but `'é' <> 'É'` |

```sql
select 'a' = 'A';                        -- 0, BINARY is case-sensitive
select 'a' = 'A' collate nocase;         -- 1, the collation applies to both sides
select 'é' collate nocase = 'É';         -- 0, NOCASE only folds ASCII
```

`NOCASE` makes `'A'` and `'a'` equal: without a second key (`ORDER BY a COLLATE
NOCASE, a`) their order is undefined. A collation declared on the column follows
the column everywhere, a bare `ORDER BY a` included.

## Text that is really numbers

A `TEXT` column sorts text: `'10'` comes before `'9'`. Sorting goes by storage
class first, then inside the class.

The storage-class order is fixed: `NULL` first, then numbers among themselves,
then text byte by byte, then `BLOB`s.

```sql
select a from t order by a + 0;              -- numeric conversion: 2, 9, 10
select a from t order by cast(a as integer); -- same sort, written differently
```

## Keep in mind

`ORDER BY` as soon as order matters, a second key to break ties, and
`LIMIT`/`OFFSET` only on top of a stable sort. For `NULL`s, choose between
`NULLS LAST` (SQLite 3.30 and later) and `ORDER BY a IS NULL, a`, which works
everywhere.
