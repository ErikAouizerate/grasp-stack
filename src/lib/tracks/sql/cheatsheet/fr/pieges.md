# Pièges SQLite

SQLite accepte presque tout et convertit sans prévenir : la moitié de ces pièges vient de là.
Chaque bloc ci-dessous se lance tel quel dans le bac à sable.

## L'affinité n'est pas un type

Une colonne porte une affinité, pas un type strict : `TEXT` convertit un nombre à l'écriture,
`NUMERIC` convertit un texte qui ressemble à un nombre, et une colonne sans type ne convertit rien.

```sql
CREATE TABLE t(x TEXT);
INSERT INTO t VALUES (5), ('9');
SELECT typeof(x), x FROM t;            -- text|5, text|9

SELECT count(*) FROM t WHERE x = 5;    -- 1 : l'affinité convertit 5 en '5'
SELECT count(*) FROM t WHERE x = 5.0;  -- 0 : '5.0' n'est pas '5'
```

| Colonne | `WHERE x = 5` sur `'5'` | Ce qui se passe |
|---|---|---|
| `x TEXT` | vrai | le nombre est converti en texte |
| `x NUMERIC` | vrai | `'5'` est converti en entier |
| `x` (sans type) | faux | aucune conversion : entier contre texte |

Sans affinité de colonne, un nombre n'égale jamais un texte : `SELECT '1' = 1;` rend `0`, pas
`NULL`. L'arithmétique, elle, convertit : `'10' + 5` vaut `15`, et `'abc' + 1` vaut `1`.

## `''`, `NULL` et `IS`

`NULL` est l'absence de valeur ; `''` est une valeur vide. Toute comparaison avec `NULL` rend
`NULL`, donc la ligne est filtrée.

```sql
SELECT '' IS NULL, '' = NULL, NULL IS NULL;   -- 0|NULL|1
SELECT length(''), length(NULL);              -- 0|NULL
```

| Écriture | Résultat sur une colonne vide |
|---|---|
| `note = ''` | attrape la chaîne vide, jamais `NULL` |
| `note IS NULL` | attrape `NULL`, jamais `''` |
| `note = NULL` | toujours `NULL` : zéro ligne |

`CHECK` ne refuse que le faux : `CHECK(note <> '')` laisse passer `NULL`, qui n'est ni vrai ni faux.

## LIKE, GLOB et la casse

`LIKE` ignore la casse des lettres ASCII ; `GLOB` la respecte, et c'est `GLOB` qui connaît les
classes de caractères et les intervalles. Ni l'un ni l'autre ne voit les accents.

| Motif | Sens |
|---|---|
| `LIKE 'ab%'` | `ab` puis n'importe quoi, casse ASCII ignorée |
| `LIKE 'a_c'` | un caractère quelconque entre `a` et `c` |
| `GLOB 'ab*'` | même idée, mais `ABC` ne passe pas |
| `GLOB '[a-c]bc'` | classe de caractères, que `LIKE` lit comme du texte |

`'É' LIKE 'é'` rend `0` : le repliement de casse ne couvre que l'ASCII.

## La division entière

`/` sur deux entiers tronque ; un `1.0 *` en tête force le calcul réel.

```sql
SELECT 37 / 3, 37 / 3.0;                          -- 12|12.3333333333333
SELECT round(37 / 3, 2), round(1.0 * 37 / 3, 2);  -- 12.0|12.33
```

## La colonne nue dans GROUP BY

`SELECT client, ref FROM commandes GROUP BY client` est accepté et rend une ligne arbitraire du
groupe. Avec `min` ou `max` seul, la colonne nue vient de la ligne qui a produit l'extrême.

```sql
CREATE TABLE commandes(client TEXT, ref TEXT, montant INTEGER);
INSERT INTO commandes VALUES ('ada', 'A1', 10), ('ada', 'A2', 30);

SELECT client, max(montant), ref FROM commandes GROUP BY client;  -- ada|30|A2
```

## AUTOINCREMENT

`INTEGER PRIMARY KEY` est un alias de `rowid` : l'id suivant vaut `max + 1`, donc l'id d'une ligne
supprimée revient. `AUTOINCREMENT` ajoute une table `sqlite_sequence` et interdit cette reprise.

| Déclaration | Après suppression du plus grand id |
|---|---|
| `INTEGER PRIMARY KEY` | l'id suivant reprend la place libérée |
| `INTEGER PRIMARY KEY AUTOINCREMENT` | id suivant `max + 1`, jamais réutilisé |
| `INT PRIMARY KEY` | pas un alias de `rowid` : `NULL` est accepté dans la colonne |

## Tri, NULL et classes de stockage

`NULL` est plus petit que tout : `ORDER BY v` le met en tête, `DESC` en queue, et `NULLS LAST` le dit
explicitement. Sur une colonne aux valeurs mélangées, le tri suit les classes de stockage : `NULL`,
nombres, texte, blobs.

```sql
CREATE TABLE m(v);
INSERT INTO m VALUES (2), (NULL), ('a'), (1.5);
SELECT v FROM m ORDER BY v;            -- NULL, 1.5, 2, a
SELECT v FROM m ORDER BY v NULLS LAST; -- 1.5, 2, a, NULL
```

Sur une colonne `TEXT`, les nombres trient comme du texte : `'10'` passe avant `'9'`. Pour trier du
texte numérique dans l'ordre des nombres, `ORDER BY CAST(code AS INTEGER)` — tant que chaque ligne
est un nombre.
