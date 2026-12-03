# Sous-requêtes

Une requête dans une requête : le seul endroit du langage où un résultat devient
une valeur, une liste ou une table. C’est aussi là que le NULL fait le plus de
dégâts, parce qu’il ne se voit jamais dans la sortie.

## Quatre places, quatre sens

| Forme | Ce qu’elle rend | Où elle vit |
|---|---|---|
| `x IN (SELECT …)` | un ensemble de valeurs | `WHERE` |
| `(SELECT …)` | une valeur, ou NULL | `WHERE`, `SELECT`, `SET` |
| `EXISTS (SELECT …)` | vrai ou faux | `WHERE` |
| `FROM (SELECT …) AS t` | une table | `FROM`, `JOIN` |

## `IN` : appartenance, pas jointure

`IN (SELECT …)` compare chaque ligne extérieure à un ensemble : un client qui a
trois commandes ne sort qu’une fois. Un ensemble vide rend le test faux, sans
erreur.

```sql
SELECT nom FROM clients WHERE id IN (SELECT client FROM commandes);
```

La sous-requête doit rendre **une seule colonne** : deux colonnes donnent
« sub-select returns 2 columns - expected 1 ».

## `NOT IN` : le NULL qui vide tout

`NOT IN` est un `AND` déguisé : `x NOT IN (1, NULL)` vaut
`x <> 1 AND x <> NULL`, et `x <> NULL` est inconnu. Le résultat n’est donc
jamais vrai — même pour un client qui n’a aucune commande.

```sql
-- commandes.client contient un NULL : ceci ne renvoie aucune ligne
SELECT nom FROM clients WHERE id NOT IN (SELECT client FROM commandes);

-- la version qui survit au NULL
SELECT nom FROM clients c
WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client = c.id);
```

Trois sorties, dans l’ordre de préférence : `NOT EXISTS`, puis
`NOT IN (SELECT … WHERE client IS NOT NULL)`, puis une colonne déclarée
`NOT NULL` — auquel cas `NOT IN` est correct et plus court.

## `EXISTS` : la question fermée

`EXISTS` ne regarde pas ce que le `SELECT` renvoie, seulement s’il existe une
ligne : `SELECT 1`, `SELECT *`, `SELECT NULL` donnent le même résultat.

| Écriture | Vrai quand | NULL possible |
|---|---|---|
| `EXISTS (SELECT …)` | au moins une ligne | jamais |
| `NOT EXISTS (SELECT …)` | aucune ligne | jamais |
| `x IN (SELECT …)` | `x` égale une valeur | oui, si la colonne est NULL |

## Sous-requêtes corrélées

Une sous-requête corrélée cite une colonne de la requête extérieure : elle se
recalcule par ligne. Lisible, pas toujours rapide.

```sql
SELECT c.nom,
       (SELECT count(*) FROM commandes o WHERE o.client = c.id) AS n
FROM clients c
ORDER BY c.nom;
```

`count(*)` vaut 0 pour un client sans commande, `sum()` vaudrait NULL, et une
comparaison avec ce NULL dans un `WHERE` ne sélectionne rien.

## Tables dérivées et `WITH`

```sql
SELECT nom FROM (
  SELECT c.nom AS nom, sum(o.total) AS s
  FROM clients c JOIN commandes o ON o.client = c.id
  GROUP BY c.id
) AS t
WHERE s > 100;
```

Le `WHERE` extérieur filtre des groupes déjà agrégés : c’est un `HAVING`
déplacé. SQLite accepte une table dérivée sans alias, PostgreSQL non : écris
`AS t` pour rester portable. `WITH gros AS (SELECT …)` nomme la même chose et
permet de la relire plusieurs fois.

## Ce qu’une sous-requête scalaire renvoie

| Cas | Résultat |
|---|---|
| une ligne | sa valeur |
| aucune ligne | `NULL` |
| plusieurs lignes | la première, sans erreur (SQLite) |

Le troisième cas est le piège : PostgreSQL lève une erreur, SQLite garde la
première ligne. `= (SELECT …)` sur une colonne non unique ne fait donc pas ce
qu’on croit ; `IN` est presque toujours le bon choix.

## À retenir

- `NOT IN` sur une colonne qui peut être NULL : zéro ligne, sans message.
- `IN` plutôt que `=` dès que la sous-requête peut rendre plusieurs lignes.
- `EXISTS` ne rend jamais NULL : c’est le test d’existence le plus sûr.
- `ORDER BY … LIMIT 1` dans la sous-requête scalaire pour choisir la ligne.
