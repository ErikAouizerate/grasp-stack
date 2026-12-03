# Tri et pagination

L'ordre n'existe que si tu l'écris : où tombent les `NULL`, ce que devient un ex
æquo, et pourquoi une pagination sans tri perd des lignes.

## Sans ORDER BY, il n'y a pas d'ordre

Une table n'a pas d'ordre : le plan rend les lignes dans l'ordre qui l'arrange,
et deux exécutions de la même requête peuvent différer.

```sql
select a from t;            -- ordre du plan, non garanti
select a from t order by a; -- ordre écrit, reproductible
```

`ORDER BY` est la dernière clause avant `LIMIT`, et il s'exécute sur le résultat
du `WHERE` : il ne déduplique pas (`DISTINCT` le fait) et ne regroupe pas
(`GROUP BY` le fait).

## Où tombent les NULL

En SQLite, `NULL` est plus petit que toute autre valeur : il ouvre un tri
croissant et ferme un tri décroissant.

| Tri | Position des `NULL` |
|---|---|
| `ORDER BY a` | en tête |
| `ORDER BY a DESC` | en fin |
| `ORDER BY a NULLS FIRST` | en tête, quelle que soit la direction |
| `ORDER BY a IS NULL, a` | en fin : `a IS NULL` vaut 1 pour eux |

`NULLS FIRST` et `NULLS LAST` existent depuis SQLite 3.30. Avant, l'astuce
`ORDER BY a IS NULL, a` marchait partout et marche encore.

## Les ex æquo

Un tri ne départage que les clés qu'on lui donne. Deux lignes de même clé
sortent dans un ordre non défini : la première clé les met côte à côte, rien de
plus.

| Requête | Ce qui est garanti |
|---|---|
| `ORDER BY a` | l'ordre des valeurs de `a`, rien sur les égalités |
| `ORDER BY a, b` | `b` départage les égalités de `a` |
| `ORDER BY a DESC, b ASC` | chaque clé porte sa direction |
| `ORDER BY 1` | trie par la première colonne selectée |

`ORDER BY 1` compte dans la liste `SELECT`, pas dans la table. Un alias de cette
liste y est aussi visible : `select a as x from t order by x` trie sur `a`.

## LIMIT et OFFSET

| Forme | Effet |
|---|---|
| `LIMIT 2` | les deux premières lignes du tri |
| `LIMIT 2 OFFSET 1` | deux lignes à partir de la deuxième |
| `LIMIT 1, 2` | même chose, ancienne forme : `OFFSET 1` puis `LIMIT 2` |
| `OFFSET 1` sans `LIMIT` | erreur de syntaxe |
| `LIMIT 5 OFFSET 10` sur 3 lignes | zéro ligne, sans erreur |

```sql
select a from t order by a limit 2 offset 2;  -- page 2 d'une pagination par 2
```

Une pagination sans `ORDER BY` n'a pas de repère : entre deux requêtes, une
ligne peut apparaître deux fois ou jamais. Trie toujours par une clé stable,
idéalement unique, avant de découper.

## Collations

Une collation décide de l'égalité et de l'ordre des textes. `BINARY` compare les
octets, c'est la collation par défaut.

| Collation | Compare | Piège |
|---|---|---|
| `BINARY` | octets | `'Z' < 'a'`, toutes les majuscules avant les minuscules |
| `NOCASE` | casse ASCII repliée | `'a' = 'A'`, mais `'é' <> 'É'` |

```sql
select 'a' = 'A';                        -- 0, BINARY est sensible à la casse
select 'a' = 'A' collate nocase;         -- 1, la collation s'applique aux deux côtés
select 'é' collate nocase = 'É';         -- 0, NOCASE ne replie que l'ASCII
```

`NOCASE` rend `'A'` et `'a'` égaux : sans seconde clé (`ORDER BY a COLLATE
NOCASE, a`), leur ordre n'est pas défini. Une collation déclarée sur la colonne
suit la colonne partout, y compris dans un `ORDER BY a` nu.

## Textes qui sont des nombres

Une colonne `TEXT` trie du texte : `'10'` passe avant `'9'`. Le tri se fait par
classe de stockage d'abord, puis à l'intérieur de la classe.

L'ordre des classes de stockage est fixe : `NULL` d'abord, puis les nombres entre
eux, puis le texte octet par octet, puis les `BLOB`.

```sql
select a from t order by a + 0;              -- conversion numérique : 2, 9, 10
select a from t order by cast(a as integer); -- même tri, écrit autrement
```

## À retenir

`ORDER BY` dès qu'un ordre compte, une seconde clé pour départager, et
`LIMIT`/`OFFSET` seulement par-dessus un tri stable. Pour les `NULL`, choisir
entre `NULLS LAST` (SQLite 3.30 et après) et `ORDER BY a IS NULL, a`, qui marche
partout.
