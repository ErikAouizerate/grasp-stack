# `collections`

Quatre classes qui remplacent des boucles entières, plus deux bonus.

## `Counter` — compter sans écrire de boucle

```python
from collections import Counter

Counter("abca")                  # Counter({'a': 2, 'b': 1, 'c': 1})
Counter(words)                   # depuis un itérable
Counter({"a": 2, "b": 1})        # depuis un dict de comptes
Counter(a=2, b=1)                # arguments nommés
Counter()                        # vide
```

| Opération | Résultat |
|---|---|
| `c[k]` | compte, **0 si absent** (pas de KeyError) |
| `k in c` | `True` seulement si la clé a été vue |
| `c.most_common(n)` | liste de `(élément, compte)` décroissante |
| `c.update(x)` | **ajoute** les comptes |
| `c.subtract(x)` | soustrait, peut laisser des comptes négatifs |
| `c.elements()` | itérateur qui répète chaque élément |
| `c.total()` (3.10+) | somme des comptes |
| `c1 + c2` | somme des comptes |
| `c1 - c2` | différence, **jette** les comptes ≤ 0 |
| `c1 & c2` | **minimum** des comptes |
| `c1 \| c2` | **maximum** des comptes |

Un `Counter` est une sous-classe de `dict` : `dict(c)` redonne un dict simple,
`len(c)` compte les clés distinctes (pas les occurrences).

```python
Counter("aab") == Counter("aba")     # True : multi-ensemble
Counter("aab") - Counter("abb")      # Counter({'a': 1}) — b jeté
Counter("aab").subtract("abb")       # Counter({'a': 1, 'b': -1})
list(Counter("aab").elements())      # ['a', 'a', 'b']
```

**Piège** : à compte égal, `most_common()` ne garantit pas l'ordre. Pour un
arbitrage stable :
`sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))`.

Usages : fréquences, top-k, anagrammes (`Counter(a) == Counter(b)`),
différence de multi-ensembles, jointures par comptage.

## `defaultdict` — plus jamais de `KeyError`

```python
from collections import defaultdict

g = defaultdict(list)       # g["absent"] -> []   (et insère la clé)
n = defaultdict(int)        # n["absent"] -> 0
s = defaultdict(set)        # s["absent"] -> set()
w = defaultdict(lambda: deque(maxlen=5))  # n'importe quelle fabrique
```

Le constructeur reçoit une **fabrique sans argument**, appelée à chaque accès
à une clé absente. C'est ce qui rend `g[k].append(v)` et `n[k] += 1` utilisables
sans test préalable.

| Accès | Comportement |
|---|---|
| `d[k]` absent | **crée** l'entrée avec le défaut |
| `d.get(k)` absent | renvoie `None`, n'insère rien, **n'appelle pas** la fabrique |
| `k in d` | `False` tant que `d[k]` n'a pas été lu |
| `dict(d)` | dict simple, sans fabrique |
| `defaultdict(None)` | se comporte comme un dict normal (`KeyError`) |

**Piège** : `if d[k] == []:` dans une boucle de lecture crée toutes les clés.
Utiliser `k in d` ou `d.get(k)`.

Équivalent sans import : `d.setdefault(k, []).append(v)`.

## `deque` — file à deux bouts en O(1)

```python
from collections import deque

dq = deque([1, 2, 3])
dq = deque(maxlen=3)      # historique borné
```

| Méthode | Effet |
|---|---|
| `append(x)` / `appendleft(x)` | ajoute à droite / à gauche |
| `pop()` / `popleft()` | retire à droite / à gauche |
| `extend(iterable)` / `extendleft(iterable)` | `extendleft` **inverse** l'ordre |
| `rotate(n)` | décale n crans à droite (`-1` = gauche) |
| `maxlen` | attribut ; au-delà, l'élément opposé est jeté |
| `count`, `index`, `remove`, `clear`, `insert` | comme une liste |

```python
dq = deque([1, 2, 3], maxlen=3)
dq.append(4)        # deque([2, 3, 4])
dq.appendleft(0)    # deque([0, 2, 3])
dq.rotate(1)        # deque([3, 0, 2])
```

Différence clé avec `list` : `append`/`pop` sont O(1) aux **deux** bouts.
En revanche pas de slicing (`dq[1:3]` lève `TypeError`) et l'indexation au
milieu est O(n) : convertir en `list` pour une tranche.

Usages : file FIFO (BFS), pile, fenêtre glissante, historique borné.

```python
# fenêtre glissante
window = deque(maxlen=3)
for x in xs:
    window.append(x)
    print(sum(window) / len(window))
```

## `namedtuple` — un tuple avec des noms de champs

```python
from collections import namedtuple

Point = namedtuple("Point", "x y")
Point = namedtuple("Point", ["x", "y"])
Point = namedtuple("Point", "x y", defaults=[0, 0])

p = Point(1, 2)
p.x, p[0]          # 1, 1
p._asdict()        # {'x': 1, 'y': 2}
p._replace(x=9)    # Point(x=9, y=2) — NOUVELLE instance
```

C'est un vrai tuple : immuable, hashable (donc clé de dict), dépaquetable, et
plus léger qu'une classe. Alternative typée :
`class Point(NamedTuple): x: int; y: int` (module `typing`).

**Pièges** : les noms de champs ne peuvent pas commencer par `_` ni être des
mots-clés ; `_asdict` et `_replace` sont des méthodes, pas des attributs ; pour
de la logique ou des défauts mutables, préférer `@dataclass`.

## Bonus

- **`OrderedDict`** : n'a plus d'intérêt depuis que `dict` garde l'ordre (3.7),
  sauf pour `move_to_end(k)` et `popitem(last=False)`.
- **`ChainMap`** : vue en lecture sur plusieurs dicts (config par défaut +
  surcharge locale), sans copie. L'écriture va dans le premier mapping.

## Lequel choisir

| Besoin | Choix |
|---|---|
| compter des occurrences, top-k | `Counter` |
| regrouper par clé | `defaultdict(list)` ou `setdefault` |
| file FIFO, fenêtre glissante, historique borné | `deque` |
| enregistrement immuable nommé | `namedtuple` ou `dataclass(frozen=True)` |
| config superposée | `ChainMap` |
