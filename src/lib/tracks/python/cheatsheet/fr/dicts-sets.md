# Dicts et sets

## `dict` — table de hachage à clés hashables

```python
d = {"a": 1, "b": 2}
d = dict(a=1, b=2)                 # clés = identifiants
d = dict(zip(keys, values))
d = dict([("a", 1), ("b", 2)])
d = {k: v for k, v in pairs}
```

Depuis Python 3.7, l'ordre d'insertion est garanti et fait partie de la
spécification : `list(d)` donne les clés dans cet ordre.

| Méthode | Effet |
|---|---|
| `d[k]` | valeur, **KeyError** si absente |
| `d.get(k)` / `d.get(k, default)` | valeur ou `None` / défaut, **sans insérer** |
| `d.setdefault(k, default)` | valeur, **insère** le défaut si absent |
| `d.pop(k)` / `d.pop(k, default)` | retire et renvoie |
| `d.popitem()` | retire et renvoie le dernier couple (LIFO) |
| `d.update(other)` | fusionne, écrase, renvoie `None` |
| `d.keys()` / `.values()` / `.items()` | vues dynamiques |
| `d.copy()` | copie superficielle |
| `d.clear()` | vide |
| `d1 \| d2` (3.9+) | nouveau dict fusionné |
| `d1 \|= d2` | fusion en place |
| `del d[k]` | retire, `KeyError` si absent |

### Deux façons de compter et de regrouper

```python
# avec setdefault
groups = {}
for key, value in rows:
    groups.setdefault(key, []).append(value)

# avec un defaultdict, plus lisible quand on regroupe beaucoup
from collections import defaultdict
groups = defaultdict(list)
for key, value in rows:
    groups[key].append(value)
```

`setdefault` est l'équivalent sans import. `d.get(k, 0) + 1` pour compter.

### Vues et mutations

`d.keys()`, `d.values()` et `d.items()` sont des **vues** : elles reflètent les
mutations et ne sont pas indexables (`list(d.values())[0]` sinon). Les vues de
clés et d'items sont ensemblistes :

```python
d.keys() & {"a", "b"}     # intersection
d.items() - other.items()  # couples présents seulement ici
```

### Modifier pendant l'itération

```python
for k in d:
    del d[k]       # RuntimeError: dictionary changed size during iteration
```

Itérer sur `list(d)` ou construire un nouveau dict :
`{k: v for k, v in d.items() if v >= 0}`.

## Hashabilité

Une clé doit être **hashable** : `int`, `float`, `str`, `tuple`, `frozenset`,
`bool`, `None`, objets avec `__hash__`. Pas de `list`, `dict`, `set`.

```python
{1: "a", 1.0: "b"}   # une seule clé : 1 == 1.0 et hash(1) == hash(1.0)
{True: "x"}[1]       # 'x' : True == 1
{[1, 2]: "x"}        # TypeError: unhashable type: 'list'
{(1, 2): "x"}        # OK
```

Le hash des `str` est **randomisé** à chaque exécution (sauf
`PYTHONHASHSEED` fixé) : ne jamais persister un `hash()` comme identifiant.

## `set` — collection non ordonnée d'éléments uniques

```python
s = {1, 2, 3}      # set littéral
s = set(xs)        # depuis un itérable
s = set()          # set VIDE — {} est un dict vide
```

| Opération | Effet |
|---|---|
| `s.add(x)` | ajoute |
| `s.remove(x)` | retire, **KeyError** si absent |
| `s.discard(x)` | retire, silencieux si absent |
| `s.pop()` | retire et renvoie un élément **arbitraire** |
| `s.clear()` | vide |
| `s.update(other)` | ajoute tous les éléments |
| `a \| b` / `a.union(b)` | union |
| `a & b` / `a.intersection(b)` | intersection |
| `a - b` / `a.difference(b)` | différence |
| `a ^ b` / `a.symmetric_difference(b)` | présent dans un seul |
| `a <= b` / `a < b` | inclusion / inclusion stricte |
| `a.isdisjoint(b)` | aucun élément commun |

Les versions `_update` (`intersection_update`, `difference_update`,
`symmetric_difference_update`) modifient sur place et renvoient `None`.

```python
{1, 2} | [3]        # TypeError : il faut un set
s.update([3])       # OK
set("hello")        # {'h', 'e', 'l', 'o'} — 4 éléments
{1, 2, 3} & {2, 3, 4}   # {2, 3}
```

`in` sur un set est O(1) en moyenne : c'est **la** structure pour tester
l'appartenance et dédupliquer.

## Dédupliquer en gardant l'ordre

```python
list(dict.fromkeys(xs))   # ordre d'apparition préservé
list(set(xs))             # ordre perdu
```

`dict.fromkeys` utilise les éléments comme clés : ils doivent être hashables.

## `frozenset`

Version immuable et hashable de `set` : utilisable comme clé de dict ou
élément d'un autre set. Toutes les opérations ensemblistes existent, sauf les
mutations.

## Choisir la structure

| Besoin | Structure |
|---|---|
| associer clé → valeur | `dict` |
| compter | `Counter` |
| regrouper par clé | `defaultdict(list)` |
| unicité, appartenance rapide | `set` |
| clé composite | `tuple` |
| ensemble immuable comme clé | `frozenset` |
| ordre garanti + `move_to_end` | `collections.OrderedDict` |

## Ordre et égalité

```python
{"a": 1, "b": 2} == {"b": 2, "a": 1}   # True — l'ordre ne compte pas
list({"b": 2, "a": 1})                 # ['b', 'a'] — l'ordre d'insertion reste
```

Un dict vide `{}` et un set vide `set()` sont deux choses différentes.
`bool({})` et `bool(set())` valent `False`.
