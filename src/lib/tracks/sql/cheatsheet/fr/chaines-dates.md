# Texte et dates

Une date SQLite est du texte : tout ce qui la lit, la trie ou la décale passe
par les mêmes fonctions que les chaînes, et par leurs pièges de position.

## Concaténer et mesurer

`||` colle du texte ; un `NULL` d’un côté annule toute l’expression.

```sql
SELECT 'Ada' || ' ' || 42;        -- Ada 42   (le nombre devient du texte)
SELECT 'a' || NULL;               -- NULL
SELECT length('é'), length(CAST('é' AS BLOB));   -- 1 puis 2
SELECT instr('abc', 'b'), instr('abc', 'z');     -- 2 puis 0
```

`length` compte les caractères Unicode ; pour les octets, caste en `BLOB`.
`instr` est 1-indexé et renvoie `0` quand rien ne correspond.

## Découper et nettoyer

| Expression | Résultat |
|---|---|
| `substr('abcdef', 1, 3)` | `abc` |
| `substr('abcdef', 0, 3)` | `ab` — la position 0 précède le premier caractère |
| `substr('abcdef', -2)` | `ef` — une position négative part de la fin |
| `replace('a-b', '-', '+')` | `a+b` — toutes les occurrences, sans regex |
| `replace('abc', '', 'x')` | `abc` — un motif vide ne correspond à rien |
| `trim('  x  ')` | `x` — les bords seulement |
| `trim('xyxabcxyx', 'xy')` | `abc` — l’argument est un **ensemble** de caractères |
| `upper('é')` / `lower('É')` | `é` / `É` — sans ICU, seul l’ASCII change |

```sql
SELECT substr('2024-01-15', 6, 2);   -- 01   le mois d’une date ISO
SELECT trim('  Ada '), ltrim('  Ada'), rtrim('Ada  ');   -- Ada|Ada|Ada
SELECT replace('01/02/2024', '/', '-');                  -- 01-02-2024
```

`substr` découpe par position, pas par motif : pour une forme, `LIKE` ou `GLOB`
sont plus sûrs, et pour une date, `strftime`.

## LIKE et GLOB

| Motif | `LIKE` | `GLOB` |
|---|---|---|
| zéro caractère ou plus | `%` | `*` |
| exactement un caractère | `_` | `?` |
| classe de caractères | non | `[0-9]`, `[!0-9]`, `[abc]` |
| casse ASCII | ignorée | respectée |
| échappement | `ESCAPE '\'` | `[...]` |

```sql
SELECT 'abc' LIKE 'ABC', 'abc' GLOB 'ABC';     -- 1|0
SELECT 'ab' LIKE 'a_', 'ab' LIKE 'a__';        -- 1|0
SELECT 'a1' GLOB 'a[0-9]';                     -- 1
SELECT 'a%b' LIKE 'a\%b' ESCAPE '\';           -- 1
```

Les deux renvoient `NULL` sur une valeur `NULL`, et aucun ne valide un
calendrier : `'2024-13-01' GLOB '????-??-??'` vaut 1. `GLOB` est sensible à la
casse sur les accents comme sur le reste.

## Dates : du texte, rien que du texte

Le format canonique est `AAAA-MM-JJ` : il se trie et se compare comme du texte.

```sql
SELECT '2024-01-15' < '2024-02-01';   -- 1
SELECT '2024-01-15' < '2024-1-05';    -- 1   comparaison lexicographique
CREATE TABLE t (jour TEXT NOT NULL DEFAULT (date('now')));
```

`date()`, `time()`, `datetime()` relisent une date ; `strftime()` en écrit une.

| Code | Sens |
|---|---|
| `%Y-%m-%d` | année sur 4, mois, jour — le format canonique |
| `%d/%m/%Y` | format français, **non** relisible par `date()` |
| `%H:%M:%S` | heure, minute, seconde |
| `%j` | jour de l’année, `061` |
| `%w` | jour de la semaine, dimanche = 0 |
| `%s` | secondes depuis l’époque Unix |
| `%J` | jour julien, en réel |

```sql
SELECT strftime('%d/%m/%Y', '2024-01-05');   -- 05/01/2024
SELECT strftime('%Y', '2024-01-05');         -- '2024' : toujours du texte
SELECT typeof(strftime('%Y', '2024-01-05')); -- text
```

## Arithmétique de dates

`julianday()` rend un réel en jours ; la différence de deux dates est un nombre
de jours, midi vaut une demi-journée.

```sql
SELECT julianday('2024-01-15') - julianday('2024-01-01');   -- 14.0
SELECT julianday('2024-01-15 12:00:00') - julianday('2024-01-15');   -- 0.5
```

| Modificateur | Effet |
|---|---|
| `'+1 day'`, `'-2 months'`, `'+1 year'` | décalage en jours, mois, années |
| `'start of month'`, `'start of day'` | ramène au début de la période |
| `'weekday 0'` | avance jusqu’au prochain dimanche |
| `'localtime'` | passe de l’UTC au fuseau de la machine |

```sql
SELECT date('2024-01-31', '+1 month');             -- 2024-03-02 : débordement
SELECT date('2024-02-29', '+1 year');              -- 2025-03-01
SELECT date('2024-01-31', 'start of month', '+1 month', '-1 day');   -- 2024-01-31
SELECT date('2024-01-31', '+1 day', '+1 month');   -- 2024-03-01
SELECT date('2024-01-31', '+1 month', '+1 day');   -- 2024-03-03
```

Les modificateurs s’appliquent **de gauche à droite** : l’ordre change le
résultat. Un mois ajouté à un 31 déborde au lieu d’être ramené au dernier jour ;
un jour hors mois, lui, est normalisé (`date('2024-02-30')` donne `2024-03-01`),
alors qu’un mois hors 01–12 renvoie `NULL`. `date()` ne lève jamais d’erreur :
une valeur invalide vaut `NULL`, et c’est à toi de la repérer.
