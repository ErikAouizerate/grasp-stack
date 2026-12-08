# Classes and objects

A class is a namespace that also acts as a mould. Everything worth knowing fits in one sentence:
**two dictionaries, one lookup**. The instance carries its own, the class carries its own, and reading
walks from the instance up to the class, never the other way down.

## Two kinds of attribute

| Written where | Belongs to | Shared |
|---|---|---|
| class body | the class | yes, by every instance |
| `self.x = ...` in a method | the instance | no |

```python
class Panier:
    articles = []                     # class attribute, evaluated once

    def ajouter(self, nom):
        self.articles.append(nom)     # reads the list from the CLASS

a, b = Panier(), Panier()
a.ajouter("pain")
b.articles        # ['pain'] — the trap: that is not one list per basket
```

`articles = []` is evaluated **once**, when the class is created. An assignment on `self`
(`self.articles = []`) creates an instance attribute that shadows the class one; that is the only way
to give each object its own list.

```python
class Panier:
    articles = []

    def __init__(self):
        self.articles = []            # instance attribute: no more sharing


class Ticket:
    crees = 0

    def __init__(self):
        Ticket.crees += 1             # writing on the class goes through its name
```

Reading `self.x` looks in the instance, then the class, then the parents. Writing `self.x = ...` always
writes into the instance.

## `self`, and the three method decorators

`self` is not a keyword, it is the first argument of a method: the instance is passed implicitly.
A call `obj.f(1)` runs `f(obj, 1)`.

| Decorator | Receives | Called as |
|---|---|---|
| none | `self` (the instance) | `obj.f()` |
| `@classmethod` | `cls` (the class) | `Cls.f()` |
| `@staticmethod` | nothing | `Cls.f()` or `obj.f()` |
| `@property` | `self` | `obj.f` (no parentheses) |

```python
class Date:
    def __init__(self, annee, mois, jour):
        self.annee, self.mois, self.jour = annee, mois, jour

    @classmethod
    def depuis_iso(cls, texte):
        a, m, j = texte.split("-")
        return cls(int(a), int(m), int(j))     # cls, not Date: the subclass is honoured

    @staticmethod
    def bissextile(annee):
        return annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)

    @property
    def iso(self):
        return f"{self.annee:04d}-{self.mois:02d}-{self.jour:02d}"
```

A property is controlled on write with the setter of the **same name**:

```python
class Compte:
    def __init__(self, solde=0):
        self.solde = solde          # already goes through the setter

    @property
    def solde(self):
        return self._solde

    @solde.setter
    def solde(self, valeur):
        if valeur < 0:
            raise ValueError("solde négatif")
        self._solde = valeur
```

Without a setter, the assignment raises `AttributeError: property has no setter`: that is the intended
behaviour for a read-only attribute.

## Inheritance, override, `super()`

Overriding is writing a method with the **same name** in the subclass: it shadows the parent one.
`super()` does not mean "the parent", it means "the next class in the MRO".

```python
class A:
    def qui(self): return "A"

class B(A):
    def qui(self): return "B" + super().qui()

class C(A):
    def qui(self): return "C" + super().qui()

class D(B, C):
    def qui(self): return "D" + super().qui()

D().qui()                            # 'DBCA'
[k.__name__ for k in D.__mro__]      # ['D', 'B', 'C', 'A', 'object']
```

The MRO (C3) guarantees one linear order: `D`, then `B`, then `C`, then `A`. From `B`, `super()` reaches
`C` — not `A`. That is what lets each class of the chain be walked exactly once.

| Written | Meaning |
|---|---|
| `class Velo(Vehicule)` | inheritance: "a bike is a vehicle" |
| `super().__init__(...)` | run the next constructor in the MRO |
| `isinstance(x, A)` | true for `A` and its subclasses |
| `type(x) is A` | true for `A` exactly |

Cooperative `super().__init__()` forwards what it does not consume, as kwargs, so that the next classes
do not need to know the whole chain. Forgetting `super().__init__()` leaves the parent attributes
missing: the error shows up later, at the first read.

## Composition

Composition is almost always the right call when the link is "has a": an engine can be swapped, a
hierarchy cannot be undone.

```python
class Voiture:
    def __init__(self, puissance):
        self.moteur = Moteur(puissance)

    def demarrer(self):
        return self.moteur.demarrer()
```

Delegation is written by hand, or shortened with `__getattr__`, which is called **only** when the
attribute cannot be found:

```python
class Service:
    def __init__(self):
        self.journal = Journal()

    def __getattr__(self, nom):
        return getattr(self.journal, nom)
```

| Method | Called |
|---|---|
| `__getattr__` | only when the attribute does not exist |
| `__getattribute__` | on **every** access, `self.journal` included (infinite loop if done wrong) |
| `__setattr__` | on every assignment |

## Special methods: container

This is what a `for`, an `in`, a `len()` or an `obj[i]` go looking for.

| Method | Syntax | Returns |
|---|---|---|
| `__len__` | `len(obj)` | an integer ≥ 0 |
| `__getitem__` | `obj[i]` | the value, or raises `IndexError`/`KeyError` |
| `__setitem__` | `obj[i] = v` | nothing (the return is ignored) |
| `__delitem__` | `del obj[i]` | nothing |
| `__iter__` | `for x in obj` | an iterator |
| `__contains__` | `x in obj` | a boolean |

```python
class Pile:
    def __init__(self):
        self._items = []

    def push(self, x):
        self._items.append(x)

    def __len__(self):
        return len(self._items)

    def __getitem__(self, i):
        return self._items[-1 - i]       # indexed from the top

    def __iter__(self):
        return reversed(self._items)

    def __contains__(self, x):
        return x in self._items
```

Without `__contains__`, `in` falls back to `__iter__`; without `__iter__` or `__getitem__`, `for` fails.
`__len__` makes the object false when it is `0`: that is the default truthiness of a container.

## Special methods: object

| Method | Trigger | Convention |
|---|---|---|
| `__repr__` | `repr(obj)`, console, containers | code that would rebuild the object |
| `__str__` | `print(obj)`, `str(obj)` | a readable message, for humans |
| `__eq__` | `==` | defining `__eq__` sets `__hash__` to `None` |
| `__hash__` | `hash(obj)`, set, dict | same fields as `__eq__` |
| `__bool__` | `if obj:`, `bool(obj)` | otherwise `__len__`, otherwise always true |
| `__call__` | `obj()` | makes the instance callable |
| `__lt__`, `__le__`, … | `<`, `<=`, sorting | `@total_ordering` to write only one |

```python
class Erreur:
    def __init__(self, code):
        self.code = code

    def __str__(self):
        return f"erreur {self.code}"

    def __repr__(self):
        return f"Erreur(code={self.code})"
```

`str` falls back to `repr` when it is missing; not the other way round. Two equal objects **must** share
a hash: without `__hash__`, an object defining `__eq__` becomes unusable in a set.

## Context managers

`with` calls two methods, and the return value of the second decides the fate of the exception.

```python
class Verrou:
    def __enter__(self):
        self.ouvert = True
        return self                   # what `as x` will receive

    def __exit__(self, exc_type, exc, tb):
        self.ouvert = False
        return False                  # True = the exception is swallowed
```

| `__exit__` returns | Effect |
|---|---|
| `False` / `None` | the exception propagates |
| `True` | the exception is dropped, the block continues |

`with ... as x` binds `x` to what `__enter__` returns, not to the manager: that is why an open file, not
the `open` object, is the useful value.

## Decorators

A decorator is a function taking a function and returning a function. `@d` on `def f` means `f = d(f)`.

```python
from functools import wraps

def compte(f):
    @wraps(f)                                  # keeps __name__ and __doc__
    def enveloppe(*args, **kwargs):
        enveloppe.appels += 1
        return f(*args, **kwargs)
    enveloppe.appels = 0
    return enveloppe
```

A decorator **with arguments** adds one level: `@repete(3)` calls `repete(3)` first, and what it returns
is the decorator that receives the function.

```python
def repete(n):
    def decorateur(f):
        @wraps(f)
        def enveloppe(*args, **kwargs):
            return [f(*args, **kwargs) for _ in range(n)]
        return enveloppe
    return decorateur
```

`@wraps` is not cosmetic: without it, `f.__name__` becomes `enveloppe`, and the tools that rely on the
name (logs, docs, `functools`, frameworks) lose track of the original function.

## Scope, closures, names

A nested function captures the variables of the enclosing scope, `self` included.

```python
class Compteur:
    def __init__(self):
        self.n = 0

    def incrementer(self):
        def pas():
            self.n += 1          # captures self, mutates the object
            return self.n
        return pas
```

The classic trap is **late binding**: a lambda created inside a loop looks at the variable when it is
called, once the loop is over.

```python
[lambda: nom for nom in ["a", "b"]]          # two functions returning 'b'
[lambda nom=nom: nom for nom in ["a", "b"]]  # the default freezes the value
```

`__nom` (two leading underscores, at most one trailing) is not private: the name is rewritten to
`_Classe__nom` when the class body is compiled. And `__slots__` replaces the instance dictionary with
fixed slots, which forbids any undeclared attribute.

```python
class Point:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x, self.y = x, y

Point(1, 2).z = 3        # AttributeError
```

## Modern patterns

`@dataclass` generates `__init__`, `__repr__` and `__eq__` from the annotations.

| Option | Effect |
|---|---|
| `frozen=True` | immutable, hashable |
| `order=True` | `<`, `<=`, `>`, `>=` |
| `slots=True` | `__slots__`, less memory |
| `field(default_factory=list)` | mutable default, one fresh value per instance |

```python
@dataclass
class Commande:
    id: int
    articles: list = field(default_factory=list)
```

A mutable default written straight in (`articles: list = []`) raises since Python 3.11: the list would be
shared by every instance.

`ABC` and `@abstractmethod` block instantiation until an abstract method has a concrete body; the error
comes at construction, not at the call.

```python
from abc import ABC, abstractmethod

class Forme(ABC):
    @abstractmethod
    def aire(self): ...

Forme()                  # TypeError: abstract class
```

`Protocol` (typing) describes an interface **without** inheritance: a class with the right methods
satisfies it, which is duck typing made checkable by a static tool.

## The traps

| Written | What happens |
|---|---|
| a list/`dict` as a class attribute | shared by every instance |
| `self.counter += 1` to count objects | creates an instance attribute, the class never moves |
| `super().m()` outside a method | `super()` lives in a method, inside a class |
| an `except` in `__exit__` returning `None` | the exception propagates anyway |
| `__eq__` without `__hash__` | the object cannot go in a set or act as a key |
| `__getattr__` reading `self.x` | infinite recursion when `x` is the missing attribute |
| a lambda inside a loop | every function sees the last value |

## Remember

- A class attribute is evaluated once; an assignment on `self` creates the instance one.
- `super()` is the **next class in the MRO**, not the parent of the class it is written in.
- Compose when the link is "has a", inherit when the link is "is a".
- Dunders are protocols: the syntax calls them, never their name.
- `__eq__` without `__hash__` is an object that no longer fits in a set.
- A decorator returns a function: `@wraps` keeps the identity of the one it wraps.
