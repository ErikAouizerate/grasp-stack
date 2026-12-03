# Subqueries

A query inside a query: the one place where a result becomes a value, a list or
a table. It is also where the NULL does the most damage, because it never shows
up in the output.

## Four places, four meanings

| Form | What it yields | Where it lives |
|---|---|---|
| `x IN (SELECT …)` | a set of values | `WHERE` |
| `(SELECT …)` | one value, or NULL | `WHERE`, `SELECT`, `SET` |
| `EXISTS (SELECT …)` | true or false | `WHERE` |
| `FROM (SELECT …) AS t` | a table | `FROM`, `JOIN` |

## `IN`: membership, not a join

`IN (SELECT …)` compares each outer row to a set: a client with three orders
comes out once. An empty set makes the test false, with no error.

```sql
SELECT nom FROM clients WHERE id IN (SELECT client FROM commandes);
```

The subquery must return **a single column**: two columns give
"sub-select returns 2 columns - expected 1".

## `NOT IN`: the NULL that empties everything

`NOT IN` is a disguised `AND`: `x NOT IN (1, NULL)` means
`x <> 1 AND x <> NULL`, and `x <> NULL` is unknown. The result is therefore
never true — not even for a client with no order at all.

```sql
-- commandes.client holds a NULL: this returns no row
SELECT nom FROM clients WHERE id NOT IN (SELECT client FROM commandes);

-- the version that survives the NULL
SELECT nom FROM clients c
WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client = c.id);
```

Three ways out, in order of preference: `NOT EXISTS`, then
`NOT IN (SELECT … WHERE client IS NOT NULL)`, then a column declared
`NOT NULL` — in which case `NOT IN` is correct and shorter.

## `EXISTS`: the closed question

`EXISTS` does not look at what the `SELECT` returns, only at whether one row
exists: `SELECT 1`, `SELECT *`, `SELECT NULL` all give the same result.

| Form | True when | NULL possible |
|---|---|---|
| `EXISTS (SELECT …)` | at least one row | never |
| `NOT EXISTS (SELECT …)` | no row | never |
| `x IN (SELECT …)` | `x` equals a value | yes, when the column is NULL |

## Correlated subqueries

A correlated subquery cites a column of the outer query: it is recomputed per
row. Readable, not always fast.

```sql
SELECT c.nom,
       (SELECT count(*) FROM commandes o WHERE o.client = c.id) AS n
FROM clients c
ORDER BY c.nom;
```

`count(*)` is 0 for a client with no order, `sum()` would be NULL, and a
comparison with that NULL inside a `WHERE` selects nothing.

## Derived tables and `WITH`

```sql
SELECT nom FROM (
  SELECT c.nom AS nom, sum(o.total) AS s
  FROM clients c JOIN commandes o ON o.client = c.id
  GROUP BY c.id
) AS t
WHERE s > 100;
```

The outer `WHERE` filters groups that are already aggregated: it is a moved
`HAVING`. SQLite accepts a derived table without an alias, PostgreSQL does not:
write `AS t` to stay portable. `WITH gros AS (SELECT …)` names the same thing
and lets you read it more than once.

## What a scalar subquery really returns

| Case | Result |
|---|---|
| one row | its value |
| no row | `NULL` |
| several rows | the first one, with no error (SQLite) |

The third case is the trap: PostgreSQL raises an error, SQLite keeps the first
row. `= (SELECT …)` on a non-unique column therefore does not do what it looks
like; `IN` is almost always the right choice.

## To remember

- `NOT IN` on a column that may be NULL: zero rows, no message.
- `IN` rather than `=` as soon as the subquery can return several rows.
- `EXISTS` never returns NULL: it is the safest existence test.
- `ORDER BY … LIMIT 1` inside the scalar subquery to choose the row.
