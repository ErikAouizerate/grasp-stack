# Agrégats et groupes

Un agrégat écrase des lignes en une valeur : `count` compte, `sum` additionne, `avg`
moyenne. Deux questions suffisent à tout relire : combien de lignes l'agrégat voit-il, et
que renvoie-t-il quand il n'en voit aucune ?

## Les agrégats sans `GROUP BY`

| Agrégat | Sur zéro ligne | Sur des NULL |
|---|---|---|
| `count(*)` | `0` | compte toutes les lignes |
| `count(x)` | `0` | ignore les NULL |
| `sum(x)` | `NULL` | ignore les NULL |
| `total(x)` | `0.0` | ignore les NULL |
| `avg(x)` | `NULL` | ignore les NULL |
| `min(x)` / `max(x)` | `NULL` | ignore les NULL |

Une requête agrégée sans `GROUP BY` renvoie **toujours une ligne**, même quand la table
est vide ou que le `WHERE` ne laisse rien passer : c'est `count(*)` qui vaut 0, pas la
ligne qui disparaît.

```sql
CREATE TABLE t (x INTEGER);
INSERT INTO t VALUES (1), (NULL), (3);
SELECT count(*), count(x), sum(x), avg(x), total(x) FROM t;
-- 3|2|4|2.0|4.0
```

`total()` est la variante SQLite : toujours un réel, jamais `NULL`.

## `count(*)` contre `count(colonne)`

| Forme | Compte | Vaut sur `1, NULL, 3` |
|---|---|---|
| `count(*)` | les lignes | `3` |
| `count(x)` | les valeurs non NULL de `x` | `2` |
| `count(DISTINCT x)` | les valeurs distinctes non NULL | `2` |
| `count(1)` | les lignes, comme `count(*)` | `3` |

L'écart entre les deux premières lignes est exactement le nombre de NULL : c'est le test
qui repère une colonne mal remplie.

```sql
SELECT count(*) - count(x) FROM t;    -- 1
SELECT x, count(*) FROM t GROUP BY x; -- NULL|1, 1|1, 3|1 : le NULL forme un groupe
```

## `sum` et `avg` : le vide n'est pas zéro

`avg(x)` divise par le nombre de valeurs non NULL, pas par le nombre de lignes. Écrire
`sum(x) / count(*)` donne deux erreurs en une : le diviseur compte les NULL, et deux
entiers se divisent en entiers.

| Expression | Vaut sur `10, NULL, 20` | Pourquoi |
|---|---|---|
| `avg(x)` | `15.0` | 30 divisé par 2 valeurs |
| `sum(x) / count(x)` | `15` | division entière, sans décimale |
| `sum(x) / count(*)` | `10` | 30 divisé par 3 lignes |
| somme d'un groupe tout NULL | `NULL` | rien n'a été additionné |

```sql
CREATE TABLE m (g TEXT, x INTEGER);
INSERT INTO m VALUES ('a', 10), ('a', NULL), ('a', 20), ('b', NULL);
SELECT g, sum(x), avg(x), count(x), count(*) FROM m GROUP BY g;
-- a|30|15.0|2|3
-- b|NULL|NULL|0|1
```

Un groupe dont toutes les valeurs sont NULL existe quand même : somme `NULL`, pas 0.

## `GROUP BY` : un groupe par combinaison

`GROUP BY a, b` groupe sur la **combinaison** des deux colonnes ; `GROUP BY a` seul
laisse un groupe par valeur de `a`.

```sql
CREATE TABLE v (a INTEGER, b INTEGER);
INSERT INTO v VALUES (1, 10), (1, 20), (2, 10);
SELECT a, count(*) FROM v GROUP BY a;        -- 1|2 puis 2|1
SELECT a, b, count(*) FROM v GROUP BY a, b;  -- 3 lignes, une par couple
SELECT count(*) FROM v GROUP BY a;           -- une ligne par groupe, pas par table
```

Sur une table vide, `GROUP BY` ne produit **aucun** groupe donc aucune ligne, alors que
l'agrégat seul renvoie une ligne avec 0.

## `HAVING` filtre les groupes, `WHERE` filtre les lignes

`WHERE` s'exécute avant le regroupement et n'accepte aucun agrégat : `WHERE count(*) > 1`
lève `misuse of aggregate`. `HAVING` s'exécute après et compare des agrégats. Sans
`GROUP BY`, toute la table est un seul groupe et `HAVING` s'applique à lui.

```sql
SELECT a FROM v GROUP BY a HAVING count(*) > 1;              -- 1
SELECT g FROM m WHERE x > 5 GROUP BY g HAVING sum(x) > 25;   -- a
```

`WHERE` réduit les lignes que l'agrégat voit, `HAVING` élimine des groupes entiers.

## Ce que SQLite tolère en plus du standard

| Écriture | SQLite | Piège |
|---|---|---|
| `SELECT a, count(*) FROM t GROUP BY b` | accepté | `a` vient d'une ligne arbitraire du groupe |
| `SELECT a, max(b) FROM t` | accepté | `a` vient de la ligne qui porte le maximum |
| `max(a, b)` à deux arguments | scalaire | ligne par ligne, ce n'est plus un agrégat |
| `GROUP BY 1` | accepté | la position dans le `SELECT`, pas dans la table |

PostgreSQL rejette les colonnes nues (`SELECT a, count(*) … GROUP BY b` et `SELECT a, max(b)`) ;
`GROUP BY 1` en revanche est du SQL standard, y désigne la première colonne de sortie, et
y fonctionne comme ici.

## À retenir

`count(*)` compte les lignes, tout le reste ignore les NULL. Un agrégat seul renvoie
toujours une ligne, un `GROUP BY` peut n'en renvoyer aucune. `WHERE` avant, `HAVING`
après. Et pour une moyenne, `avg(x)` — jamais `sum(x) / count(*)`.
