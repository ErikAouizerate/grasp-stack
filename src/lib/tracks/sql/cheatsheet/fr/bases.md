# Sélection et vérité

Ce qu'une requête renvoie vraiment : trois valeurs de vérité, des lignes qui
disparaissent sans erreur, et les cas où `IS` n'est pas `=`.

## Une requête rend des lignes, pas des valeurs

`WHERE` filtre ligne par ligne, `SELECT` choisit les colonnes, `LIMIT` coupe la
fin. Rien ne trie, rien ne regroupe : `ORDER BY` s'écrit exprès.

```sql
select a, b from t where a > 0 limit 5;  -- colonnes a, b ; lignes filtrées ; 5 max
```

Un `WHERE` qui ne vaut ni vrai ni faux ne garde rien. Trois valeurs circulent :
vrai (`1`), faux (`0`) et inconnu (`NULL`), et « inconnu » n'est pas « faux ».

## NULL n'est pas une valeur

| Expression | Résultat | Pourquoi |
|---|---|---|
| `NULL = NULL` | `NULL` | comparer deux inconnues reste inconnu |
| `NULL IS NULL` | `1` | `IS` teste l'état, il ne compare pas |
| `1 + NULL` | `NULL` | un `NULL` contamine toute l'expression |
| `NOT NULL` | `NULL` | la négation de l'inconnu est inconnue |
| `NULL AND 0` | `0` | le faux l'emporte sur l'inconnu |
| `NULL OR 1` | `1` | le vrai sauve l'inconnu |
| `coalesce(NULL, 0)` | `0` | premier argument non `NULL` |

`coalesce` demande au moins deux arguments : `coalesce(NULL)` est une erreur de
nombre d'arguments. `NULL` n'est égal à rien, y compris à lui-même : `a = a`
n'est pas une tautologie, et le `WHERE` jette la ligne où `a` est `NULL`.

## WHERE ne garde que le vrai

| Prédicat | Lignes gardées |
|---|---|
| `a = 1` | celles où `a` vaut 1, jamais la ligne `NULL` |
| `a <> 1` | celles où `a` vaut autre chose que 1, jamais la ligne `NULL` |
| `a IS NULL` | la ligne sans valeur |
| `a IS NOT NULL` | toutes les autres, y compris `a = 0` |
| `a` | celles où `a` vaut vrai : `1` passe, `0` et `NULL` tombent |
| `NULL` | aucune, sans erreur |
| `a = 1 OR a IS NULL` | la ligne `NULL` revient par la seconde branche |
| `a IN (1, NULL)` | seulement `a = 1` : le `NULL` de la liste ne fait pas correspondre les `NULL` |

## IS, IS NOT

`IS` et `IS NOT` ne rendent jamais `NULL` : ce sont des tests, pas des
comparaisons. C'est la seule façon de parler d'une valeur absente.

`a IS 1` est vrai exactement quand `a = 1` l'est ; sur la ligne `NULL`, `a = 1`
vaut `NULL` et `a IS 1` vaut faux. `NULL IS NOT 1` vaut `1` : en SQLite, `IS NOT`
avec une valeur ordinaire laisse passer les `NULL`, là où `<>` les fait
disparaître.

## IN et NOT IN

`IN` est une suite de `OR`, `NOT IN` une suite de `AND` niés : une seule valeur
`NULL` dans la liste suffit à rendre le résultat inconnu.

| Expression | Résultat | Piège |
|---|---|---|
| `1 IN (1, NULL)` | `1` | le premier membre vrai arrête l'évaluation |
| `1 IN (2, NULL)` | `NULL` | ni vrai ni faux, donc le `WHERE` jette |
| `1 NOT IN (2, NULL)` | `NULL` | `1` n'est pas dans la liste, et pourtant |
| `1 NOT IN (2)` | `1` | sans `NULL`, tout redevient net |

Une liste qui peut contenir un `NULL` ne doit jamais alimenter un `NOT IN` sans
`WHERE … IS NOT NULL` : la requête peut rendre zéro ligne, sans erreur.

## DISTINCT

`DISTINCT` déduplique des lignes entières, pas la première colonne, et tient
deux `NULL` pour égaux — ce que `=` ne fait pas.

`SELECT DISTINCT a FROM t` rend une ligne par valeur, un seul `NULL` compris ;
`SELECT DISTINCT a, b FROM t` une ligne par couple ; `SELECT DISTINCT *` une ligne
par doublon exact.

```sql
select distinct a from t;  -- 1, NULL : les doublons et le second NULL sont partis
```

## LIMIT

`LIMIT` coupe après le filtrage, et après le tri quand il y en a un. Sans
`ORDER BY`, il ne coupe pas « les premières » : il coupe celles du plan.

| Forme | Effet |
|---|---|
| `LIMIT 3` | trois lignes au plus |
| `LIMIT 0` | zéro ligne, sans erreur |
| `LIMIT -1` | pas de limite, tout passe (spécifique à SQLite) |
| `LIMIT NULL` | erreur `datatype mismatch` |
| `OFFSET 2` seul | erreur de syntaxe : `OFFSET` va avec `LIMIT` |

## À retenir

`IS NULL` et `IS NOT NULL` pour parler d'absence, `=` pour comparer des valeurs,
`coalesce` pour remplacer un `NULL` avant qu'il ne contamine un calcul. Devant un
`WHERE` qui rend trop peu de lignes, chercher le `NULL` avant la faute de frappe.
