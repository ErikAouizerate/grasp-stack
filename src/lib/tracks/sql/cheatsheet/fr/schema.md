# Schéma et types

Un type déclaré est une **affinité**, pas une garantie : SQLite convertit à
l’écriture et accepte bien plus que ce que tu croyais avoir interdit.

## Type déclaré, affinité réelle

| Type déclaré | Affinité | Ce qui est stocké |
|---|---|---|
| `INT`, `BIGINT` | INTEGER | `'42'` devient `42` |
| `TEXT`, `VARCHAR(10)` | TEXT | `1` devient `'1'` |
| `BLOB`, ou aucun type | BLOB | rien n’est converti |
| `REAL`, `DOUB` | REAL | `1` devient `1.0` |
| tout le reste (`BOOLEAN`, `TIMESTAMP`) | NUMERIC | `'2024'` devient `2024` |

```sql
CREATE TABLE t (a INT, b TEXT, c TIMESTAMP, d);
INSERT INTO t VALUES ('42', 1, '2024', '2024');
SELECT typeof(a), typeof(b), typeof(c), typeof(d) FROM t;
-- integer|text|integer|text
```

La conversion n’a lieu que si elle est exacte et réversible : `'7'` entre dans
une colonne `INT`, `'7x'` reste du texte. `VARCHAR(10)` ne tronque rien.

## Rowid et PRIMARY KEY

Une table ordinaire porte un `rowid` entier, implicite, unique et stable.
`INTEGER PRIMARY KEY` en est l’alias exact : un `NULL` y déclenche l’attribution
automatique, et il n’y a aucune colonne de plus.

```sql
CREATE TABLE articles (id INTEGER PRIMARY KEY, nom TEXT NOT NULL);
INSERT INTO articles (nom) VALUES ('clou');          -- id = 1
INSERT INTO articles (rowid, nom) VALUES (10, 'vis');
SELECT id, rowid FROM articles;                       -- 1|1 puis 10|10
```

Le type doit être exactement `INTEGER` : `INT PRIMARY KEY` crée deux colonnes
distinctes. Hors `INTEGER PRIMARY KEY`, une PK **n’est pas** `NOT NULL` :
`CREATE TABLE t (code TEXT PRIMARY KEY)` accepte plusieurs `code NULL`, et
`PRAGMA table_info` l’annonce avec `notnull = 0`. `WITHOUT ROWID` et `STRICT`
rendent la PK obligatoire. Une colonne nommée `rowid` masque l’alias.

`AUTOINCREMENT` ne sert qu’à interdire la réutilisation d’un id supprimé, via
`sqlite_sequence` ; il exige `INTEGER PRIMARY KEY`.

```sql
CREATE TABLE a (id INTEGER PRIMARY KEY AUTOINCREMENT, n TEXT);
INSERT INTO a (n) VALUES ('x'), ('y'), ('z');
DELETE FROM a WHERE id = 3;
INSERT INTO a (n) VALUES ('w');   -- id = 4 ; sans AUTOINCREMENT, id = 3
```

## Défauts et contraintes

| Contrainte | Ce qu’elle refuse | Ce qu’elle laisse passer |
|---|---|---|
| `NOT NULL` | un `NULL` écrit à la main | tout le reste |
| `UNIQUE` | un doublon non nul | autant de `NULL` que tu veux |
| `CHECK (x > 0)` | un résultat `false` | `NULL`, car `NULL > 0` vaut `NULL` |
| `CHECK (x IN (1, 2))` | `3` | `NULL`, et donc toute case vide |

```sql
CREATE TABLE notes (eleve TEXT NOT NULL, note REAL CHECK (note BETWEEN 0 AND 20));
INSERT INTO notes VALUES ('Ada', NULL);   -- accepté : le CHECK ne voit pas NULL
INSERT INTO notes VALUES ('Bo', -1);      -- CHECK constraint failed: note BETWEEN 0 AND 20
```

Un `DEFAULT` ne joue que si la colonne est **absente** de l’`INSERT` : écrire
`NULL` l’écrase. `ALTER TABLE … ADD COLUMN … NOT NULL` exige un `DEFAULT`,
sinon les lignes déjà là n’ont rien à mettre. Nommer la contrainte
(`CONSTRAINT positif CHECK (n > 0)`) met ce nom dans le message d’erreur.

## Clés étrangères

Elles sont **désactivées par défaut**, et le réglage ne vaut que pour la
connexion courante.

```sql
PRAGMA foreign_keys;              -- 0
PRAGMA foreign_keys = ON;         -- à refaire sur chaque connexion
BEGIN;
PRAGMA foreign_keys = OFF;        -- sans effet : ignoré dans une transaction
COMMIT;
```

Le parent doit être une `PRIMARY KEY` ou une colonne `UNIQUE`, sinon l’écriture
échoue sur `foreign key mismatch`, même pragma actif. Une violation donne
`FOREIGN KEY constraint failed`.

## Index

Un index ne change **jamais** les lignes renvoyées, seulement le coût de
lecture ; un index `UNIQUE` change aussi ce que la table accepte.

```sql
CREATE INDEX idx_clients_ville ON clients (ville);
CREATE UNIQUE INDEX idx_clients_email ON clients (email);
PRAGMA index_list(clients);                 -- seq|nom|unique|origine|partiel
SELECT count(*) FROM pragma_index_list('clients') WHERE "unique" = 1;
```

Créer un index unique sur une colonne qui contient déjà un doublon échoue :
l’index se construit sur les lignes présentes.

## Relire un schéma

| Commande | Ce qu’elle renvoie |
|---|---|
| `PRAGMA table_info(t)` | cid, name, type, notnull, dflt_value, pk |
| `PRAGMA index_list(t)` | un index par ligne, avec l’indicateur `unique` |
| `PRAGMA foreign_key_list(t)` | table visée, colonnes, `ON DELETE`, `ON UPDATE` |
| `SELECT name, sql FROM sqlite_master` | la définition telle qu’écrite |

`CREATE TABLE IF NOT EXISTS` teste le **nom**, pas la définition : une seconde
déclaration différente passe sans un mot et la première reste en place.
