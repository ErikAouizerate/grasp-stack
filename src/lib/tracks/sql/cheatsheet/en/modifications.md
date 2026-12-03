# Writing: INSERT, UPDATE, DELETE

The three statements that change the database, and the ways to lose data with
them. Read this before a migration script, not after.

## The three basic orders

| Statement | What it does | Without `WHERE` |
|---|---|---|
| `INSERT INTO t (…) VALUES (…)` | adds rows | – |
| `UPDATE t SET …` | changes rows | every row |
| `DELETE FROM t` | removes rows | every row |

`UPDATE` and `DELETE` without a `WHERE` hit the whole table: the engine never asks
for confirmation. `DELETE` empties the table, `DROP TABLE` removes it.

## `INSERT`: what an omitted column receives

| Omitted column | Value received |
|---|---|
| with `DEFAULT x` | `x` |
| with no default | `NULL` |
| `id INTEGER PRIMARY KEY` | the next `rowid` |

```sql
INSERT INTO articles (nom, prix) VALUES ('cable', 5);
INSERT INTO articles (nom, prix) VALUES ('hub', 20), ('dock', 60);
INSERT INTO articles (nom) SELECT nom FROM archives;
```

A statement is atomic: a constraint violated by the second row undoes the first.
Without a column list, `VALUES` demands one value per column.

## `RETURNING`

`RETURNING` yields the rows written, without a second `SELECT`:

```sql
INSERT INTO articles (nom, prix) VALUES ('cable', 5) RETURNING id;
UPDATE articles SET prix = prix + 5 WHERE id = 1 RETURNING id, prix;
DELETE FROM articles WHERE stock = 0 RETURNING nom;
```

`UPDATE` returns the values **after** the write, `DELETE` the rows removed;
`RETURNING` has no `ORDER BY`, the order of the rows is not guaranteed.

## Conflicts: four behaviours

| Statement | On a conflict | `rowid` |
|---|---|---|
| `INSERT` | error, nothing is written | – |
| `INSERT OR IGNORE` | row skipped, no error | – |
| `INSERT OR REPLACE` | row deleted then reinserted | new |
| `INSERT … ON CONFLICT (id) DO UPDATE` | row updated | kept |

`OR IGNORE` swallows **every** violation, `NOT NULL` included.
`ON CONFLICT (column)` requires a unique constraint on that column: with no
unique index, the statement is rejected.

```sql
INSERT INTO articles (id, nom, prix, stock) VALUES (4, 'hub', 40, 5)
ON CONFLICT (id) DO UPDATE SET stock = stock + excluded.stock
RETURNING id, stock;
```

`excluded.column` carries the value the `INSERT` proposed. Two NULLs are never equal
in a unique index: `ON CONFLICT` does not fire, and both rows get in.

## `UPDATE … FROM`

The source of the new values can be another table:

```sql
UPDATE articles SET stock = stock + l.quantite
FROM livraisons l
WHERE l.article = articles.id;
```

No `ON` here: the match lives in the `WHERE`; without it the join is a cross product
and each target row takes an arbitrary source row, exactly once.

## Transactions

| Order | Effect |
|---|---|
| `BEGIN` | opens the transaction |
| `COMMIT` | makes everything permanent |
| `ROLLBACK` | undoes everything |
| `SAVEPOINT s` / `ROLLBACK TO s` | a restart point, without nesting `BEGIN` |

Without `BEGIN`, each statement is its own transaction: the third one failing does
not undo the first two; with `BEGIN`, a `ROLLBACK` even undoes a `CREATE TABLE`.

```sql
BEGIN;
UPDATE articles SET stock = stock - 1 WHERE id = 1;
UPDATE articles SET stock = stock + 1 WHERE id = 3;
COMMIT;
```

`BEGIN; BEGIN;` is an error — SQLite does not nest transactions — and so is
`ROLLBACK` outside a transaction. `SELECT changes()` counts the rows of the last
statement, `total_changes()` since the connection opened.

## To remember

- An `UPDATE` or a `DELETE` without a `WHERE` hits the whole table.
- `RETURNING` to check what you just wrote, not a second `SELECT`.
- `ON CONFLICT` needs a unique constraint and `excluded`.
- `BEGIN` … `COMMIT` around any write that must land as one block.
