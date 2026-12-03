# Selection and truth

What a query really returns: three truth values, rows that vanish without an
error, and the cases where `IS` is not `=`.

## A query returns rows, not values

`WHERE` filters row by row, `SELECT` picks the columns, `LIMIT` cuts the tail.
Nothing sorts, nothing groups: `ORDER BY` is written on purpose.

```sql
select a, b from t where a > 0 limit 5;  -- columns a, b; filtered rows; 5 at most
```

A `WHERE` that is neither true nor false keeps nothing. Three values circulate:
true (`1`), false (`0`) and unknown (`NULL`), and "unknown" is not "false".

## NULL is not a value

| Expression | Result | Why |
|---|---|---|
| `NULL = NULL` | `NULL` | comparing two unknowns stays unknown |
| `NULL IS NULL` | `1` | `IS` tests the state, it does not compare |
| `1 + NULL` | `NULL` | one `NULL` contaminates the whole expression |
| `NOT NULL` | `NULL` | the negation of unknown is unknown |
| `NULL AND 0` | `0` | false wins over unknown |
| `NULL OR 1` | `1` | true saves the unknown |
| `coalesce(NULL, 0)` | `0` | first argument that is not `NULL` |

`coalesce` requires at least two arguments: `coalesce(NULL)` is an argument-count
error. `NULL` equals nothing, itself included: `a = a` is not a tautology, and
`WHERE` throws away the row where `a` is `NULL`.

## WHERE keeps only true

| Predicate | Rows kept |
|---|---|
| `a = 1` | the ones where `a` is 1, never the `NULL` row |
| `a <> 1` | the ones where `a` is something else, never the `NULL` row |
| `a IS NULL` | the row with no value |
| `a IS NOT NULL` | every other row, `a = 0` included |
| `a` | the ones where `a` is true: `1` passes, `0` and `NULL` drop |
| `NULL` | none, without an error |
| `a = 1 OR a IS NULL` | the `NULL` row comes back through the second branch |
| `a IN (1, NULL)` | only `a = 1`: the `NULL` in the list does not match `NULL` rows |

## IS, IS NOT

`IS` and `IS NOT` never return `NULL`: they are tests, not comparisons. That is
the only way to talk about a missing value.

`a IS 1` is true exactly when `a = 1` is; on the `NULL` row, `a = 1` is `NULL` and
`a IS 1` is false. `NULL IS NOT 1` returns `1`: in SQLite, `IS NOT` against an
ordinary value lets the `NULL` rows through, where `<>` drops them.

## IN and NOT IN

`IN` is a chain of `OR`, `NOT IN` a chain of negated `AND`s: a single `NULL` in
the list is enough to make the answer unknown.

| Expression | Result | Trap |
|---|---|---|
| `1 IN (1, NULL)` | `1` | the first true member stops the evaluation |
| `1 IN (2, NULL)` | `NULL` | neither true nor false, so `WHERE` drops the row |
| `1 NOT IN (2, NULL)` | `NULL` | `1` is not in the list, and yet |
| `1 NOT IN (2)` | `1` | without `NULL`, everything is clear again |

A list that may contain a `NULL` must never feed a `NOT IN` without a
`WHERE … IS NOT NULL` first: the query may return zero rows, with no error.

## DISTINCT

`DISTINCT` deduplicates whole rows, not the first column, and treats two `NULL`s
as equal — which `=` does not.

`SELECT DISTINCT a FROM t` returns one row per value, a single `NULL` included;
`SELECT DISTINCT a, b FROM t` one row per pair; `SELECT DISTINCT *` one row per
exact duplicate.

```sql
select distinct a from t;  -- 1, NULL: the duplicates and the second NULL are gone
```

## LIMIT

`LIMIT` cuts after filtering, and after sorting when there is a sort. Without
`ORDER BY` it does not cut "the first ones": it cuts the plan's first ones.

| Form | Effect |
|---|---|
| `LIMIT 3` | three rows at most |
| `LIMIT 0` | zero rows, no error |
| `LIMIT -1` | no limit, everything passes (SQLite-specific) |
| `LIMIT NULL` | `datatype mismatch` error |
| `OFFSET 2` alone | syntax error: `OFFSET` goes with `LIMIT` |

## Keep in mind

`IS NULL` and `IS NOT NULL` to talk about absence, `=` to compare values,
`coalesce` to replace a `NULL` before it contaminates a computation. When a
`WHERE` returns too few rows, look for the `NULL` before looking for the typo.
