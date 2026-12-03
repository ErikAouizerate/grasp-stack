# Jointures

Une jointure rapproche deux tables par une condition. Le seul choix qui compte est celui
de la table dont tu veux garder **toutes** les lignes : une ligne sans correspondance ne
revient jamais toute seule.

```sql
CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);
CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);
INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');
INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);
```

## Les quatre formes

| Forme | Lignes gardées | Avec ces données |
|---|---|---|
| `A JOIN B ON …` | les correspondances seules | 3 lignes, Cy disparaît |
| `A LEFT JOIN B ON …` | toutes les lignes de `A` | 4 lignes, Cy avec `NULL` |
| `A CROSS JOIN B` | le produit des deux | 9 lignes |
| `A, B` sans `WHERE` | le produit des deux | 9 lignes |

`INNER JOIN` et `JOIN` sont la même chose : `INNER` est le défaut. Et en SQLite, un
`JOIN` sans `ON` ni `USING` ne lève pas d'erreur : il fait un produit cartésien.

```sql
SELECT count(*) FROM clients c JOIN commandes o ON o.client = c.id;  -- 3
SELECT count(*) FROM clients c LEFT JOIN commandes o ON o.client = c.id; -- 4
SELECT count(*) FROM clients CROSS JOIN commandes;                   -- 9
```

## `LEFT JOIN` : la ligne orpheline reste

La ligne sans correspondance sort quand même, complétée par `NULL` dans les colonnes de
droite. Conséquence directe : `count(*)` compte cette ligne, `count(o.id)` non.

```sql
SELECT c.nom, count(o.id), count(*) FROM clients c
  LEFT JOIN commandes o ON o.client = c.id GROUP BY c.id ORDER BY c.nom;
-- Ada|2|2
-- Bob|1|1
-- Cy|0|1
```

`sum` sur ces `NULL` vaut `NULL`, pas 0 : `total(o.total)` est la variante qui renvoie
`0.0`. Et la table à garder est celle de **gauche** : pour garder une commande dont le
client manque, il faut `commandes o LEFT JOIN clients c`, pas l'inverse.

## `ON` ou `WHERE` : même chose en interne, pas en externe

| Clause | Jointure interne | Jointure externe |
|---|---|---|
| dans `ON` | joint la ligne ou l'écarte | écarte la correspondance, garde la ligne de gauche |
| dans `WHERE` | identique à `ON` | **annule** la jointure externe |

```sql
-- garde les trois clients, une seule commande au-dessus de 60
SELECT c.nom, o.total FROM clients c
  LEFT JOIN commandes o ON o.client = c.id AND o.total > 60 ORDER BY c.nom;
-- Ada|100
-- Bob|NULL
-- Cy|NULL

-- le WHERE élimine les deux lignes à NULL : la jointure redevient interne
SELECT c.nom, o.total FROM clients c
  LEFT JOIN commandes o ON o.client = c.id WHERE o.total > 60;
-- Ada|100
```

Le `WHERE` sur la table de **gauche** ne casse rien : `WHERE c.nom = 'Bob'` garde Bob et
sa commande. Seule la table de droite est dangereuse.

## `USING`, `NATURAL`, `CROSS`, auto-jointure

`USING (id)` est un `ON a.id = b.id` qui fusionne la colonne : elle sort une seule fois,
et un `SELECT id` reste non ambigu. `NATURAL JOIN` fait la même chose sur toutes les
colonnes de même nom, ce qui devient fragile dès qu'un nom change.

```sql
SELECT a.id, a.nom, b.nom FROM clients a JOIN clients b ON a.id < b.id ORDER BY a.id, b.id;
-- une paire par couple, une seule fois
SELECT * FROM clients c JOIN commandes o ON o.client = c.id ORDER BY o.id LIMIT 1;
-- 1|Ada|10|1|100 : deux colonnes id, dont une seule qualifiée
```

`a.id < b.id` est la bonne condition d'une auto-jointure : `<>` compte chaque paire deux
fois, `=` aucune.

## L'anti-jointure

Le motif qui remplace `NOT IN` sans se faire piéger par les `NULL` : `LEFT JOIN` puis
`IS NULL` sur une colonne que la jointure aurait remplie.

```sql
SELECT c.nom FROM clients c
  LEFT JOIN commandes o ON o.client = c.id WHERE o.id IS NULL ORDER BY c.nom;
-- Cy
```

## Les pièges

| Écriture | Ce qui se passe | Piège |
|---|---|---|
| `SELECT id FROM a JOIN b ON …` | erreur si les deux tables ont `id` | qualifie (`a.id`) ou utilise `USING` |
| clé de jointure `NULL` | aucune correspondance | `=` avec `NULL` n'est jamais vrai, même face à `NULL` |
| `ON y.k IS x.k` | les `NULL` s'apparient | `IS` n'est pas `=`, et personne ne l'écrit exprès |
| un second `LEFT JOIN` suivi d'un `JOIN` | la jointure interne annule le `LEFT` | mets le `LEFT` en dernier, ou filtre dans `ON` |
| `sum(o.total)` après deux jointures 1:N | chaque commande est comptée par ligne de détail | agrège avant de joindre, ou `count(DISTINCT …)` |

Une jointure 1:N duplique la ligne de gauche ; une deuxième jointure 1:N la duplique
encore. C'est la source des totaux qui triplent en production, et `DISTINCT` sur la
somme ne corrige rien : deux commandes du même montant ne font qu'une valeur distincte.

## À retenir

Choisis la table à garder, puis mets-la à gauche d'un `LEFT JOIN`. Une condition sur la
table de droite va dans `ON`, jamais dans `WHERE`. Compte les lignes de la jointure, pas
les entités derrière, et qualifie toute colonne dont le nom existe des deux côtés.
