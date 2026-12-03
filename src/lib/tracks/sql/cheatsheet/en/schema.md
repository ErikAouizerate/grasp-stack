# Schema and types

A declared type is an **affinity**, not a guarantee: SQLite converts on write
and accepts much more than you thought you had forbidden.

## Declared type, real affinity

| Declared type | Affinity | What gets stored |
|---|---|---|
| `INT`, `BIGINT` | INTEGER | `'42'` becomes `42` |
| `TEXT`, `VARCHAR(10)` | TEXT | `1` becomes `'1'` |
| `BLOB`, or no type | BLOB | nothing is converted |
| `REAL`, `DOUB` | REAL | `1` becomes `1.0` |
| everything else (`BOOLEAN`, `TIMESTAMP`) | NUMERIC | `'2024'` becomes `2024` |

```sql
CREATE TABLE t (a INT, b TEXT, c TIMESTAMP, d);
INSERT INTO t VALUES ('42', 1, '2024', '2024');
SELECT typeof(a), typeof(b), typeof(c), typeof(d) FROM t;
-- integer|text|integer|text
```

Conversion only happens when it is exact and reversible: `'7'` goes into an
`INT` column, `'7x'` stays text. `VARCHAR(10)` truncates nothing.

## Rowid and PRIMARY KEY

An ordinary table carries an implicit `rowid`: integer, unique, stable.
`INTEGER PRIMARY KEY` is its exact alias, so a `NULL` there triggers automatic
assignment, and there is no extra column.

```sql
CREATE TABLE articles (id INTEGER PRIMARY KEY, nom TEXT NOT NULL);
INSERT INTO articles (nom) VALUES ('clou');          -- id = 1
INSERT INTO articles (rowid, nom) VALUES (10, 'vis');
SELECT id, rowid FROM articles;                       -- 1|1 then 10|10
```

The type must be exactly `INTEGER`: `INT PRIMARY KEY` creates two separate
columns. Outside `INTEGER PRIMARY KEY`, a PK is **not** `NOT NULL`:
`CREATE TABLE t (code TEXT PRIMARY KEY)` accepts several `code NULL`, and
`PRAGMA table_info` says so with `notnull = 0`. `WITHOUT ROWID` and `STRICT`
make the PK mandatory. A column named `rowid` shadows the alias.

`AUTOINCREMENT` only exists to forbid reusing a deleted id, through
`sqlite_sequence`; it requires `INTEGER PRIMARY KEY`. Without it the next id is
the largest present + 1 — delete the last row and its id comes back.

## Defaults and constraints

| Constraint | What it rejects | What it lets through |
|---|---|---|
| `NOT NULL` | a hand-written `NULL` | everything else |
| `UNIQUE` | a non-null duplicate | as many `NULL`s as you like |
| `CHECK (x > 0)` | a `false` result | `NULL`, because `NULL > 0` is `NULL` |
| `CHECK (x IN (1, 2))` | `3` | `NULL`, and therefore every empty cell |

```sql
CREATE TABLE notes (eleve TEXT NOT NULL, note REAL CHECK (note BETWEEN 0 AND 20));
INSERT INTO notes VALUES ('Ada', NULL);   -- accepted: the CHECK never sees NULL
INSERT INTO notes VALUES ('Bo', -1);      -- CHECK constraint failed: note BETWEEN 0 AND 20
```

A `DEFAULT` only fires when the column is **left out** of the `INSERT`: writing
`NULL` overrides it. `ALTER TABLE … ADD COLUMN … NOT NULL` requires a `DEFAULT`,
otherwise the existing rows have nothing to put there. Naming the constraint
(`CONSTRAINT positif CHECK (n > 0)`) puts that name in the error message.

## Foreign keys

They are **off by default**, and the setting only holds for the current
connection.

```sql
PRAGMA foreign_keys;              -- 0
PRAGMA foreign_keys = ON;         -- redo it on every connection
BEGIN; PRAGMA foreign_keys = OFF; -- no effect: ignored inside a transaction
COMMIT;                           -- still 0
```

The parent must be a `PRIMARY KEY` or a `UNIQUE` column, otherwise the write
fails with `foreign key mismatch`, even with the pragma on. A violation gives
`FOREIGN KEY constraint failed`.

## Indexes

An index **never** changes the rows returned, only the cost of reading them; a
`UNIQUE` index also changes what the table accepts.

```sql
CREATE INDEX idx_clients_ville ON clients (ville);
CREATE UNIQUE INDEX idx_clients_email ON clients (email);
PRAGMA index_list(clients);                 -- seq|name|unique|origin|partial
SELECT count(*) FROM pragma_index_list('clients') WHERE "unique" = 1;
```

## Reading a schema

| Command | What it returns |
|---|---|
| `PRAGMA table_info(t)` | cid, name, type, notnull, dflt_value, pk |
| `PRAGMA index_list(t)` | one index per row, with the `unique` flag |
| `PRAGMA foreign_key_list(t)` | target table, columns, `ON DELETE`, `ON UPDATE` |
| `SELECT name, sql FROM sqlite_master` | the definition as it was written |

`CREATE TABLE IF NOT EXISTS` tests the **name**, not the definition: a second,
different declaration passes silently and the first one stays in place.
