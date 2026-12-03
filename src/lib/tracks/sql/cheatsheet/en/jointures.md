# Joins

A join brings two tables together on a condition. One choice matters: the table whose
rows you want **all** of. A row with no match never comes back on its own.

```sql
CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);
CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);
INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');
INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);
```

## The four shapes

| Shape | Rows kept | On this data |
|---|---|---|
| `A JOIN B ON …` | the matches only | 3 rows, Cy disappears |
| `A LEFT JOIN B ON …` | every row of `A` | 4 rows, Cy with `NULL` |
| `A CROSS JOIN B` | the product of both | 9 rows |
| `A, B` with no `WHERE` | the product of both | 9 rows |

`INNER JOIN` and `JOIN` are the same thing: `INNER` is the default. And in SQLite, a
`JOIN` with neither `ON` nor `USING` raises nothing: it builds a cartesian product.

```sql
SELECT count(*) FROM clients c JOIN commandes o ON o.client = c.id;  -- 3
SELECT count(*) FROM clients c LEFT JOIN commandes o ON o.client = c.id; -- 4
SELECT count(*) FROM clients CROSS JOIN commandes;                   -- 9
```

## `LEFT JOIN`: the orphan row stays

The unmatched row comes out anyway, filled with `NULL` in the right-hand columns. Direct
consequence: `count(*)` counts that row, `count(o.id)` does not.

```sql
SELECT c.nom, count(o.id), count(*) FROM clients c
  LEFT JOIN commandes o ON o.client = c.id GROUP BY c.id ORDER BY c.nom;
-- Ada|2|2
-- Bob|1|1
-- Cy|0|1
```

`sum` over those `NULL`s is `NULL`, not 0: `total(o.total)` is the variant returning
`0.0`. And the table to keep is the **left** one: to keep an order whose customer is
missing, write `commandes o LEFT JOIN clients c`, not the other way round.

## `ON` or `WHERE`: same in an inner join, not in an outer one

| Clause | Inner join | Outer join |
|---|---|---|
| in `ON` | joins the row or drops it | drops the match, keeps the left row |
| in `WHERE` | identical to `ON` | **undoes** the outer join |

```sql
-- keeps all three customers, only the order above 60
SELECT c.nom, o.total FROM clients c
  LEFT JOIN commandes o ON o.client = c.id AND o.total > 60 ORDER BY c.nom;
-- Ada|100
-- Bob|NULL
-- Cy|NULL

-- the WHERE drops both NULL rows: the join is inner again
SELECT c.nom, o.total FROM clients c
  LEFT JOIN commandes o ON o.client = c.id WHERE o.total > 60;
-- Ada|100
```

Filtering on the **left** table breaks nothing; only the right-hand table is dangerous.

## `USING`, `NATURAL`, `CROSS`, self-joins

`USING (id)` is an `ON a.id = b.id` that merges the column: it comes out once and a bare
`SELECT id` stays unambiguous. `NATURAL JOIN` does the same on every column sharing a name.

```sql
SELECT a.id, a.nom, b.nom FROM clients a JOIN clients b ON a.id < b.id ORDER BY a.id, b.id;
-- one pair per couple, once each
SELECT * FROM clients c JOIN commandes o ON o.client = c.id ORDER BY o.id LIMIT 1;
-- 1|Ada|10|1|100: two id columns, only one of them qualified
```

`a.id < b.id` is the condition of a self-join: `<>` would count every pair twice.

## The anti-join

The pattern that replaces `NOT IN` without being emptied by `NULL`s: `LEFT JOIN`, then
`IS NULL` on a column the join would have filled.

```sql
SELECT c.nom FROM clients c
  LEFT JOIN commandes o ON o.client = c.id WHERE o.id IS NULL ORDER BY c.nom;
-- Cy
```

## The traps

| Spelling | What happens | Trap |
|---|---|---|
| `SELECT id FROM a JOIN b ON …` | error when both tables have `id` | qualify it (`a.id`) or use `USING` |
| `NULL` join key | no match at all | `=` with `NULL` is never true, even against `NULL` |
| `ON y.k IS x.k` | the `NULL`s do pair up | `IS` is not `=`, and nobody writes it on purpose |
| a second `LEFT JOIN` then a `JOIN` | the inner join undoes the `LEFT` | put the `LEFT` last, or filter inside `ON` |
| `sum(o.total)` after two 1:N joins | every order is counted once per detail line | aggregate before joining |

A 1:N join duplicates the left row, a second one duplicates it again: that is where
production totals triple, and `DISTINCT` fixes nothing.

## To remember

Pick the table to keep, then put it on the left of a `LEFT JOIN`. A condition on the
right-hand table belongs in `ON`, never in `WHERE`. Qualify every ambiguous column.
