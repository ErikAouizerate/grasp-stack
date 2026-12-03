# Fonctions de fenêtre

Une fonction de fenêtre calcule sur un ensemble de lignes sans en supprimer aucune : la ligne de
sortie garde ses colonnes, la fenêtre y ajoute une valeur. `GROUP BY` réduit, `OVER` épaissit.

## OVER : un cadre, pas un regroupement

`OVER ()` vide couvre toute la table ; `PARTITION BY` redécoupe en groupes et remet le cadre à zéro
sur chacun. Sans `OVER`, la même fonction redevient un agrégat : elle écrase les lignes, ou lève une
erreur dans `WHERE`.

| Écriture | Cadre de la fenêtre |
|---|---|
| `OVER ()` | toute la table |
| `OVER (PARTITION BY g)` | le groupe `g`, en entier |
| `OVER (ORDER BY v)` | du début à la ligne courante, groupe par groupe avec `PARTITION BY` |

```sql
CREATE TABLE ventes(region TEXT, montant INTEGER);
INSERT INTO ventes VALUES ('nord', 100), ('nord', 250), ('sud', 40);

SELECT region, montant, count(*) OVER () AS lignes_total,
       sum(montant) OVER (PARTITION BY region) AS total_region
FROM ventes;
```

## Classer : trois fonctions, trois comportements

Sur des scores 90, 90, 70 :

| Fonction | Numéros rendus | Après une égalité |
|---|---|---|
| `row_number()` | 1, 2, 3 | numéro unique, aucun partage |
| `rank()` | 1, 1, 3 | saute les places prises |
| `dense_rank()` | 1, 1, 2 | aucun trou |

`row_number` est la seule à garantir un numéro par ligne : à égalité sur la clé de tri, l'ordre
retenu n'est pas défini, d'où une seconde colonne de départage dans la fenêtre.

## LAG et LEAD : lire la ligne voisine

`lag(v)` lit la ligne précédente dans l'ordre de la fenêtre, `lead(v)` la suivante, et `NULL` au
bord du cadre. Le troisième argument est une valeur de repli : `lag(v, 1, 0)` rend `0` au premier
jour, `lead(v, 1, v)` rend la valeur courante au dernier.

```sql
CREATE TABLE releves(jour TEXT, temp REAL);
INSERT INTO releves VALUES ('lun', 12.5), ('mar', 14.0), ('mer', 11.0);

SELECT jour, temp, temp - lag(temp) OVER (ORDER BY jour) AS ecart,
       lead(temp, 1, temp) OVER (ORDER BY jour) AS lendemain
FROM releves;
```

## Cadres : ROWS contre RANGE

Un cadre dit quelles lignes la fonction voit autour de la ligne courante.

| Cadre | Lignes vues |
|---|---|
| défaut avec `ORDER BY` | `RANGE … CURRENT ROW`, ex æquo compris |
| défaut sans `ORDER BY` | tout le groupe |
| `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING` | la ligne et ses deux voisines |
| `RANGE BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING` | de la valeur courante à la fin |

Sur 10, 20, 20, `sum(v) OVER (ORDER BY v)` rend 10, 55, 55 : `RANGE` inclut les ex æquo, donc les
deux 20 voient le même total. Avec `ROWS`, le cumul avance ligne par ligne et rend 10, 30, 50.

```sql
CREATE TABLE caisse(montant INTEGER);
INSERT INTO caisse VALUES (10), (20), (20);

SELECT montant, sum(montant) OVER (ORDER BY montant) AS cumul_range,
       sum(montant) OVER (ORDER BY montant
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumul_rows
FROM caisse;
```

`last_value` est le piège du chapitre : son cadre par défaut s'arrête à la ligne courante, il rend
donc la valeur de cette ligne, pas la dernière du groupe.

```sql
SELECT jour, last_value(temp) OVER (ORDER BY jour) AS courant,
       last_value(temp) OVER (ORDER BY jour
           ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS dernier
FROM releves;
```

## Filtrer sur une fenêtre

Les fenêtres s'évaluent après `WHERE`, `GROUP BY` et `HAVING` : aucune de ces clauses n'en accepte
une, et SQLite n'a pas de `QUALIFY` non plus. On calcule dans une sous-requête, on filtre dehors.

```sql
SELECT client, ref, montant FROM (
  SELECT client, ref, montant,
         row_number() OVER (PARTITION BY client ORDER BY montant DESC) AS rn
  FROM (SELECT 'ada' AS client, 'A1' AS ref, 10 AS montant
        UNION ALL SELECT 'ada', 'A2', 30 UNION ALL SELECT 'bob', 'B1', 7)
) WHERE rn = 1;
```

## GROUP BY ou fenêtre ?

`GROUP BY` répond « combien par groupe » et perd le détail ; la fenêtre répond la même chose sur
chaque ligne et garde le détail. Dans une requête déjà groupée, la fenêtre s'applique aux totaux
calculés : `sum(sum(v)) OVER ()` rend le total général, pas la somme des lignes d'origine.

Règle : quand la question contient « par groupe » et « chaque ligne », c'est une fenêtre.
