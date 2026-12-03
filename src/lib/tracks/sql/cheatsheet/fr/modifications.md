# Écrire : INSERT, UPDATE, DELETE

Les trois instructions qui modifient la base, et les façons de perdre des
données avec. À relire avant un script de migration, pas après.

## Les trois ordres de base

| Instruction | Ce qu’elle fait | Sans `WHERE` |
|---|---|---|
| `INSERT INTO t (…) VALUES (…)` | ajoute des lignes | – |
| `UPDATE t SET …` | modifie des lignes | toutes les lignes |
| `DELETE FROM t` | supprime des lignes | toutes les lignes |

`UPDATE` et `DELETE` sans `WHERE` touchent toute la table : le moteur ne demande
jamais confirmation. `DELETE` vide la table, `DROP TABLE` la supprime.

## `INSERT` : ce qu’une colonne omise reçoit

| Colonne omise | Valeur reçue |
|---|---|
| avec `DEFAULT x` | `x` |
| sans défaut | `NULL` |
| `id INTEGER PRIMARY KEY` | le prochain `rowid` |

```sql
INSERT INTO articles (nom, prix) VALUES ('cable', 5);
INSERT INTO articles (nom, prix) VALUES ('hub', 20), ('dock', 60);
INSERT INTO articles (nom) SELECT nom FROM archives;
```

Une instruction est atomique : une contrainte violée par la deuxième ligne annule
la première. Sans liste de colonnes, `VALUES` exige une valeur par colonne.

## `RETURNING`

`RETURNING` rend les lignes écrites, sans second `SELECT` :

```sql
INSERT INTO articles (nom, prix) VALUES ('cable', 5) RETURNING id;
UPDATE articles SET prix = prix + 5 WHERE id = 1 RETURNING id, prix;
DELETE FROM articles WHERE stock = 0 RETURNING nom;
```

`UPDATE` renvoie les valeurs **après** l’écriture, `DELETE` les lignes supprimées ;
`RETURNING` n’a pas d’`ORDER BY`, l’ordre des lignes n’est pas garanti.

## Conflits : quatre comportements

| Écriture | Sur un conflit | `rowid` |
|---|---|---|
| `INSERT` | erreur, rien n’est écrit | – |
| `INSERT OR IGNORE` | ligne ignorée, sans erreur | – |
| `INSERT OR REPLACE` | ligne supprimée puis réinsérée | neuf |
| `INSERT … ON CONFLICT (id) DO UPDATE` | ligne mise à jour | conservé |

`OR IGNORE` avale **toutes** les violations, `NOT NULL` comprise.
`ON CONFLICT (colonne)` exige une contrainte unique sur cette colonne : sans
index unique, l’instruction est refusée.

```sql
INSERT INTO articles (id, nom, prix, stock) VALUES (4, 'hub', 40, 5)
ON CONFLICT (id) DO UPDATE SET stock = stock + excluded.stock
RETURNING id, stock;
```

`excluded.colonne` porte la valeur proposée par l’`INSERT`. Deux NULL ne sont jamais
égaux dans un index unique : `ON CONFLICT` ne se déclenche pas, et les deux entrent.

## `UPDATE … FROM`

La source des nouvelles valeurs peut être une autre table :

```sql
UPDATE articles SET stock = stock + l.quantite
FROM livraisons l
WHERE l.article = articles.id;
```

Pas d’`ON` ici : la correspondance vit dans le `WHERE` ; sans lui la jointure est
cartésienne et chaque ligne cible prend une ligne source arbitraire, une seule fois.

## Transactions

| Ordre | Effet |
|---|---|
| `BEGIN` | ouvre la transaction |
| `COMMIT` | valide tout |
| `ROLLBACK` | annule tout |
| `SAVEPOINT s` / `ROLLBACK TO s` | point de reprise, sans imbriquer de `BEGIN` |

Sans `BEGIN`, chaque instruction est sa propre transaction : l’échec de la troisième
n’annule pas les deux premières ; avec `BEGIN`, même un `CREATE TABLE` est annulé.

```sql
BEGIN;
UPDATE articles SET stock = stock - 1 WHERE id = 1;
UPDATE articles SET stock = stock + 1 WHERE id = 3;
COMMIT;
```

`BEGIN; BEGIN;` est une erreur — SQLite n’imbrique pas les transactions — et
`ROLLBACK` hors transaction aussi. `SELECT changes()` compte les lignes de la
dernière instruction, `total_changes()` depuis l’ouverture.

## À retenir

- Un `UPDATE` ou un `DELETE` sans `WHERE` touche toute la table.
- `RETURNING` pour vérifier ce qu’on vient d’écrire, pas un second `SELECT`.
- `ON CONFLICT` a besoin d’une contrainte unique et de `excluded`.
- `BEGIN` … `COMMIT` autour de toute écriture qui doit tomber d’un bloc.
