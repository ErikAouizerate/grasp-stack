# Compréhensions et itération

## Compréhensions

```python
[x * x for x in xs]                    # map
[x for x in xs if x > 0]               # filter
[x if x > 0 else 0 for x in xs]        # if/else AVANT le for
[x for row in rows for x in row]       # aplatir (deux for)
{x for x in xs}                        # set
{k: v for k, v in pairs}               # dict
{**a, **b}                             # fusion de dicts
```

Une compréhension a sa **propre portée** : la variable `x` n'existe pas après.
Elle ne peut pas contenir d'instruction (`print`, affectation). Pour un effet de
bord, une boucle reste plus claire.

```python
[x for x in xs if x > 0 else 0]    # SyntaxError : else interdit dans le filtre
[x for x in xs if (x > 0 if cond else x < 0)]  # OK mais illisible → boucle
```

## Générateurs

```python
g = (x * x for x in xs)     # expression génératrice, paresseuse
sum(x * x for x in xs)      # pas besoin de parenthèses dans un appel
next(g)                     # valeur suivante, StopIteration à la fin
```

Un générateur est **à usage unique** : après `sum(g)`, `list(g)` est vide.
Il n'a pas de `len`, pas d'indexation. Pour le réutiliser, en faire une liste ou
une fonction qui le recrée.

```python
def read_rows(lines):
    for line in lines:
        if line.strip():
            yield line.strip()
```

Un générateur consomme la mémoire d'un seul élément : indispensable pour de gros
fichiers. `yield` suspend la fonction, `return` la termine.

## `zip`, `enumerate`, `map`, `filter`

```python
for i, value in enumerate(xs): ...          # index + valeur
for i, value in enumerate(xs, 1): ...       # index à partir de 1
for a, b in zip(xs, ys): ...                # s'arrête au plus court
for i, (a, b) in enumerate(zip(xs, ys)): ...

dict(zip(keys, values))
list(zip(*matrix))                          # transposée
list(map(str, xs))
list(filter(None, xs))                      # garde les truthy
```

`enumerate`, `zip`, `map`, `filter` renvoient des **itérateurs** : une seule
passe, pas de `len`. Pour tout matérialiser : `list(...)`.

## Dépaquetage

```python
a, b = b, a
first, *rest = xs
head, *body, tail = xs
(a, b), c = (1, 2), 3
[*xs, *ys], {**d1, **d2}
print(*xs, sep=", ")
```

## `itertools`

| Fonction | Effet |
|---|---|
| `chain(a, b)` | met bout à bout |
| `chain.from_iterable(rows)` | aplatit une liste de listes |
| `groupby(xs, key=...)` | regroupe les éléments **adjacents** (trier avant) |
| `combinations(xs, k)` | combinaisons sans ordre, sans remise |
| `permutations(xs, k)` | arrangements avec ordre |
| `product(a, b, repeat=n)` | produit cartésien |
| `islice(it, start, stop, step)` | tranche un itérateur |
| `accumulate(xs, func)` | cumuls (somme par défaut) |
| `pairwise(xs)` | paires consécutives (3.10+) |
| `count(start, step)` | compteur infini |
| `repeat(x, n)` | répète |
| `takewhile` / `dropwhile` | coupe selon un prédicat |
| `tee(it, n)` | duplique un itérateur |

```python
list(chain([1, 2], [3]))                  # [1, 2, 3]
list(combinations("abc", 2))              # [('a','b'), ('a','c'), ('b','c')]
list(permutations("abc", 2))              # 6 tuples
list(product("ab", repeat=2))             # 4 tuples
list(islice(range(10), 2, 5))             # [2, 3, 4]
list(accumulate([1, 2, 3]))               # [1, 3, 6]
list(accumulate([3, 1, 4], max))          # [3, 3, 4]
list(pairwise([1, 2, 3]))                 # [(1, 2), (2, 3)]
```

### `groupby` exige un tri

```python
sorted_rows = sorted(rows, key=lambda r: r[0])
for key, group in groupby(sorted_rows, key=lambda r: r[0]):
    ...
```

`groupby` découpe des **runs consécutifs** : sans tri, une même clé peut
apparaître plusieurs fois.

## `functools`

| Fonction | Effet |
|---|---|
| `lru_cache(maxsize=None)` | mémoïse par arguments (hashables) |
| `cache` (3.9+) | raccourci de `lru_cache(maxsize=None)` |
| `reduce(f, xs, init)` | replie de gauche à droite |
| `partial(f, ...)` | fige des arguments |
| `wraps(f)` | préserve les métadonnées dans un décorateur |
| `cmp_to_key(cmp)` | convertit un comparateur en clé de tri |

```python
@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

reduce(lambda a, b: a + b, [1, 2, 3], 0)   # 6
```

`reduce` sans valeur initiale lève `TypeError` sur un itérable vide.

## Trier et filtrer avec des clés

```python
sorted(words, key=len)
sorted(words, key=str.lower)
sorted(records, key=lambda r: (r["station"], -r["temp"]))
max(records, key=lambda r: r["temp"])
min(xs, key=abs, default=None)
sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))
```

`key` sert uniquement à comparer : les éléments d'origine sont renvoyés. Le tri
est stable.

## Prédicats

```python
any(x > 0 for x in xs)      # court-circuite au premier True
all(x > 0 for x in xs)      # court-circuite au premier False
any([])                     # False
all([])                     # True
sum(1 for x in xs if pred)  # compter les vrais
```

Éviter `any([...])` avec une liste : le générateur s'arrête dès la première
réponse, la liste alloue tout.

## Idiomes de boucle

```python
for i in range(len(xs)):          # à éviter
for i, x in enumerate(xs): ...    # préférer

for x in xs:
    if not x:
        continue
    ...

for i in range(len(xs) - 1, -1, -1): ...   # parcours inverse par index
for x in reversed(xs): ...                  # ou reversed
```

`range(len(...))` est un signal : soit on a besoin de l'index (`enumerate`),
soit on peut itérer directement.
