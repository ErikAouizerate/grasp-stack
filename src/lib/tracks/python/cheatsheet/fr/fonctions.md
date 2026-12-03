# Fonctions et classes

## Signature d'une fonction

```python
def f(a, b=1, *args, c, d=2, **kwargs): ...
```

Ordre imposé : positionnels, `*args`, keyword-only, `**kwargs`.

| Élément | Sens |
|---|---|
| `a` | positionnel ou nommé |
| `a=1` | valeur par défaut |
| `*args` | tuple des positionnels en trop |
| `*` seul | début des keyword-only |
| `c` après `*` | obligatoirement nommé |
| `**kwargs` | dict des nommés en trop |
| `/` | fin des positionnels-only (3.8+) |

```python
def f(a, /, b, *, c):
    ...
f(1, 2, c=3)     # OK
f(1, b=2, c=3)   # OK
f(a=1, b=2, c=3) # TypeError : a est positionnel-only
f(1, 2, 3)       # TypeError : c est keyword-only
```

Appeler : `f(*xs, **d)` dépaquette une séquence et un dict. Un conflit
(positionnel puis nommé sur le même paramètre) lève `TypeError`.

## Le piège des valeurs par défaut

```python
def f(x, acc=[]):        # DANGER
    acc.append(x)
    return acc

f(1)   # [1]
f(2)   # [1, 2]  ← la même liste
```

La valeur par défaut est évaluée **une fois**, à la définition. Pour un objet
mutable, utiliser `None` comme sentinelle :

```python
def f(x, acc=None):
    acc = [] if acc is None else acc
    acc.append(x)
    return acc
```

Même piège pour les attributs de classe (`class C: items = []`) et
`dict.fromkeys(keys, [])`.

## Portée et closures

Ordre de résolution **LEGB** : Local, Enclosing, Global, Builtin.

```python
def outer():
    n = 0
    def inner():
        nonlocal n
        n += 1
        return n
    return inner
```

- `nonlocal` réaffecte une variable de la fonction englobante ;
- `global` réaffecte une variable du module ;
- sans déclaration, une affectation crée une variable **locale** (et lire la
  variable globale du même nom avant l'affectation lève `UnboundLocalError`).

### Fermetures tardives

```python
funcs = [lambda: i for i in range(3)]
[f() for f in funcs]        # [2, 2, 2]
```

La closure capture la **variable**, pas sa valeur. Pour figer :
`lambda i=i: i`.

## Lambda

Une seule expression, pas d'instruction : pas de `return`, d'affectation, de
`if` en bloc. Utile comme clé de tri courte ; au-delà, une `def` nommée est plus
lisible.

```python
sorted(xs, key=lambda x: (x[1], x[0]))
```

## Décorateurs

```python
from functools import wraps

def logged(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

@logged
def f(): ...
```

`@deco` équivaut à `f = deco(f)`, appliqué **une fois** à la définition.
`@wraps` préserve `__name__`, `__doc__` et la signature.

Décorateurs utiles de la stdlib : `@property`, `@staticmethod`,
`@classmethod`, `@lru_cache`, `@dataclass`, `@functools.cached_property`.

## Classes

```python
class Station:
    kind = "obs"                  # attribut de CLASSE, partagé

    def __init__(self, name):
        self.name = name          # attribut d'INSTANCE
        self._cache = None        # convention "privé"

    def label(self):
        return self.name.upper()

    @staticmethod
    def valid(name):
        return bool(name)

    @classmethod
    def from_row(cls, row):
        return cls(row[0])
```

- `self` n'est pas un mot-clé, seulement une convention ;
- `__init__` doit renvoyer `None` ;
- un attribut d'instance masque l'attribut de classe du même nom ;
- `@staticmethod` : aucun argument implicite ; `@classmethod` : reçoit `cls` ;
- `isinstance(x, C)` accepte les sous-classes, `type(x) is C` non.

### Propriétés

```python
class Rect:
    def __init__(self, w, h):
        self.w, self.h = w, h

    @property
    def area(self):
        return self.w * self.h

    @area.setter
    def area(self, value):
        self.w = value / self.h
```

`obj.area` exécute la méthode sans parenthèses ; l'affectation passe par le
setter, sinon `AttributeError`.

### Méthodes spéciales

| Méthode | Déclencheur |
|---|---|
| `__init__` | construction |
| `__repr__` | `repr(obj)`, console, debugging |
| `__str__` | `print(obj)`, `str(obj)` |
| `__eq__` | `==` ; définir `__eq__` met `__hash__` à `None` |
| `__hash__` | `hash(obj)`, set, dict |
| `__len__` | `len(obj)` |
| `__getitem__` | `obj[i]` |
| `__iter__` | itération |
| `__call__` | `obj()` |
| `__enter__` / `__exit__` | `with obj:` |
| `__lt__`, `__le__`, ... | comparaisons |

Un objet sans `__eq__` se compare par identité ; dans un set, il reste hashable
par `id`. Définir `__eq__` sans `__hash__` le rend non hashable.

## `dataclass`

```python
from dataclasses import dataclass, field

@dataclass
class Point:
    x: int
    y: int = 0
    tags: list = field(default_factory=list)

@dataclass(frozen=True)
class Config:
    name: str
```

Génère `__init__`, `__repr__` et `__eq__`. Options utiles :

| Option | Effet |
|---|---|
| `frozen=True` | immuable, hashable |
| `order=True` | comparaisons `<`, `<=`, ... |
| `eq=False` | pas d'égalité générée |
| `slots=True` | `__slots__`, moins de mémoire |
| `field(default_factory=list)` | défaut mutable |
| `field(repr=False)` | masque un champ |

Les défauts mutables directs (`x: list = []`) lèvent `ValueError` depuis
Python 3.11. `asdict(obj)` convertit en dict (récursivement sur les dataclasses).

## Héritage et MRO

```python
class A:
    def hello(self):
        return "A"

class B(A):
    def hello(self):
        return "B" + super().hello()
```

`super()` suit la **MRO** (algorithme C3) : la classe courante, puis les parents
de gauche à droite, puis `object`. `B().hello()` vaut `"BA"`.

Éviter l'héritage multiple quand une composition suffit. Pour des interfaces,
`abc.ABC` + `@abstractmethod` forcent l'implémentation.

## Ce qu'il faut savoir réciter

- arguments : ordre, `*args`/`**kwargs`, keyword-only, défauts mutables ;
- portée : LEGB, `global`, `nonlocal`, closures tardives ;
- décorateurs : `f = deco(f)`, `wraps` ;
- classes : attributs de classe vs instance, `property`, `classmethod` ;
- dataclass : génération de code, `frozen`, `default_factory` ;
- dunders : `__eq__`/`__hash__`, `__repr__`/`__str__`, `__len__`, `__enter__`.
