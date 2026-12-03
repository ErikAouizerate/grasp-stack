# Listes et tuples

## `list` — séquence ordonnée, mutable

```python
xs = [3, 1, 2]
ys = list(range(3))          # [0, 1, 2]
zs = [x * x for x in xs]     # compréhension
xs[1:3] = [9]                # affectation de tranche
```

| Méthode | Effet | Renvoie |
|---|---|---|
| `append(x)` | ajoute à la fin | `None` |
| `extend(iterable)` | ajoute chaque élément | `None` |
| `insert(i, x)` | insère à la position i | `None` |
| `pop()` / `pop(i)` | retire et renvoie le dernier / l'index i | l'élément |
| `remove(x)` | retire la 1re occurrence | `None` (`ValueError` si absent) |
| `index(x)` | position de la 1re occurrence | `int` (`ValueError` si absent) |
| `count(x)` | occurrences | `int` |
| `sort(key=, reverse=)` | trie **sur place** | `None` |
| `reverse()` | inverse sur place | `None` |
| `copy()` | copie superficielle | nouvelle liste |
| `clear()` | vide | `None` |

Coûts : `xs[i]` O(1), `append` O(1) amorti, `pop()` O(1), `in` O(n),
`insert(0, x)` et `pop(0)` O(n) car tout est décalé, `sort` O(n log n).
`del xs[i]`, `del xs[a:b]`, `xs.remove(x)` sont O(n).

### Toutes les méthodes mutantes renvoient `None`

```python
xs = [3, 1, 2]
r = xs.sort()        # r vaut None, xs vaut [1, 2, 3]
y = xs.append(4)     # y vaut None
```

C'est la source d'erreur numéro un : `sorted(xs)` renvoie une **nouvelle**
liste, `xs.sort()` trie **sur place** et renvoie `None`.

### Slicing : toujours une copie

```python
a = [1, 2, 3, 4]
b = a[1:3]     # [2, 3] — nouvelle liste
c = a[:]       # copie superficielle
d = a[::-1]    # copie inversée
a[1:3] = [9]   # [1, 9, 4]
a[1:1] = [8]   # [1, 8, 9, 4] — insertion
```

Une tranche hors bornes ne lève pas d'erreur (`a[10:]` vaut `[]`), seule
l'indexation simple lève `IndexError`.

## Référence, copie superficielle, copie profonde

```python
a = [1, [2]]
b = a            # ALIAS : même objet
c = a[:]         # copie superficielle
d = copy.deepcopy(a)  # copie profonde
```

`a is b` vaut `True`, `a is c` vaut `False`, mais `a[1] is c[1]` vaut `True` :
la copie superficielle partage les objets internes.

```python
m = [[0] * 2] * 2     # 2 références à la MÊME liste interne
m[0][0] = 1           # m devient [[1, 0], [1, 0]]
```

Pour une vraie matrice : `[[0] * 2 for _ in range(2)]`.

### `+=` est en place, `+` ne l'est pas

```python
a = [1]
b = a
b += [2]     # en place (__iadd__) : a vaut [1, 2]
b = b + [3]  # nouvelle liste : a reste [1, 2]
```

## Trier

```python
sorted(xs)                                  # nouvelle liste
xs.sort(key=len, reverse=True)              # sur place, stable
sorted(words, key=str.lower)
sorted(pairs, key=lambda p: (-p[1], p[0]))  # valeur desc, nom asc
sorted(records, key=operator.itemgetter(1, 0))
```

Le tri est **stable** : à clé égale, l'ordre d'origine est conservé. Les
tuples se comparent naturellement, ce qui permet des tris multi-critères sans
lambda dans beaucoup de cas.

Comparer des types incompatibles (`[1, "a"]`) lève `TypeError`. Pour imposer un
ordre, normaliser la clé (`str`) ou utiliser `functools.cmp_to_key`.

## Parcourir en modifiant

```python
for x in xs:
    if x < 0:
        xs.remove(x)     # bug : des éléments sont sautés
```

On itère sur une copie (`for x in xs[:]`) ou on construit une nouvelle liste
(`[x for x in xs if x >= 0]`). `RuntimeError` n'est pas levé ici, mais le
résultat est faux.

## `tuple` — séquence immuable et hashable

```python
t = (1, 2)        # tuple
t = 1, 2          # parenthèses optionnelles
t = (1,)          # virgule obligatoire pour un seul élément
t[0]              # 1
a, b = t          # dépaquetage
```

Seules méthodes : `count(x)` et `index(x)`. Un tuple est hashable si tous ses
éléments le sont : utilisable comme clé de dict ou élément de set.

Usages : enregistrement figé, ligne de table, retour multiple d'une fonction,
clé composite, `namedtuple` pour la lisibilité.

## Dépaquetage

```python
a, b = 1, 2
a, b = b, a                       # échange
first, *rest = [1, 2, 3]          # rest vaut [2, 3]
first, *middle, last = [1, 2, 3, 4]   # middle vaut [2, 3]
(a, b), c = (1, 2), 3             # imbriqué
merged = [*xs, *ys]               # concaténation
d = {**d1, **d2}                  # fusion de dicts
```

L'étoile ramasse toujours une **liste**, même vide. En appel de fonction,
`f(*args, **kwargs)` dépaquette.

## Listes vs tuples vs range

| | `list` | `tuple` | `range` |
|---|---|---|---|
| Mutable | oui | non | non |
| Hashable | non | oui* | oui |
| Indexable | oui | oui | oui |
| Slicing | oui | oui | oui (renvoie un range) |
| Mémoire | plus lourde | légère | 3 nombres |
| `in` | O(n) | O(n) | O(1) |

`range(n)` est paresseux mais connaît sa longueur et accepte l'indexation.
`list(range(n))` est rarement nécessaire : on peut itérer directement dessus.
