# Classes et objets

Une classe est un espace de noms qui sert aussi de moule. Tout ce qui compte tient dans une phrase :
**deux dictionnaires, une recherche**. L'instance porte le sien, la classe porte le sien, et la lecture
descend de l'instance vers la classe, jamais l'inverse.

## Deux sortes d'attributs

| Écrit où | Appartient à | Partagé |
|---|---|---|
| corps de la classe | la classe | oui, par toutes les instances |
| `self.x = ...` dans une méthode | l'instance | non |

```python
class Panier:
    articles = []                     # attribut de classe, évalué une fois

    def ajouter(self, nom):
        self.articles.append(nom)     # lit la liste de la CLASSE

a, b = Panier(), Panier()
a.ajouter("pain")
b.articles        # ['pain'] — le piège : ce n'est pas une liste par panier
```

`articles = []` est évalué **une seule fois**, à la création de la classe. Une affectation sur `self`
(`self.articles = []`) crée un attribut d'instance qui masque celui de la classe ; c'est la seule façon
de donner une liste neuve à chaque objet.

```python
class Panier:
    articles = []

    def __init__(self):
        self.articles = []            # attribut d'instance : plus de partage


class Ticket:
    crees = 0

    def __init__(self):
        Ticket.crees += 1             # écrire sur la classe se fait par son nom
```

Lire `self.x` cherche dans l'instance, puis dans la classe, puis dans les parents. Écrire
`self.x = ...` écrit **toujours** dans l'instance.

## `self`, et les trois décorateurs de méthode

`self` n'est pas un mot-clé, c'est le premier argument d'une méthode : l'instance est passée
implicitement. Un appel `obj.f(1)` exécute `f(obj, 1)`.

| Décorateur | Reçoit | S'appelle |
|---|---|---|
| rien | `self` (l'instance) | `obj.f()` |
| `@classmethod` | `cls` (la classe) | `Cls.f()` |
| `@staticmethod` | rien | `Cls.f()` ou `obj.f()` |
| `@property` | `self` | `obj.f` (sans parenthèses) |

```python
class Date:
    def __init__(self, annee, mois, jour):
        self.annee, self.mois, self.jour = annee, mois, jour

    @classmethod
    def depuis_iso(cls, texte):
        a, m, j = texte.split("-")
        return cls(int(a), int(m), int(j))     # cls, pas Date : sous-classe respectée

    @staticmethod
    def bissextile(annee):
        return annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)

    @property
    def iso(self):
        return f"{self.annee:04d}-{self.mois:02d}-{self.jour:02d}"
```

Une propriété se contrôle en écrivant, avec le setter du **même nom** :

```python
class Compte:
    def __init__(self, solde=0):
        self.solde = solde          # passe déjà par le setter

    @property
    def solde(self):
        return self._solde

    @solde.setter
    def solde(self, valeur):
        if valeur < 0:
            raise ValueError("solde négatif")
        self._solde = valeur
```

Sans setter, l'affectation lève `AttributeError: property has no setter` : c'est le comportement voulu
pour un attribut en lecture seule.

## Héritage, override, `super()`

Redéfinir une méthode, c'est écrire une méthode du **même nom** dans la sous-classe : elle masque celle
du parent. `super()` ne veut pas dire « le parent », mais « la classe suivante dans le MRO ».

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

Le MRO (C3) garantit un ordre linéaire : `D`, puis `B`, puis `C`, puis `A`. Depuis `B`, `super()` atteint
`C` — pas `A`. C'est ce qui permet à chaque classe de la chaîne d'être traversée exactement une fois.

| Écriture | Sens |
|---|---|
| `class Velo(Vehicule)` | héritage : « un vélo est un véhicule » |
| `super().__init__(...)` | exécuter le constructeur suivant du MRO |
| `isinstance(x, A)` | vrai pour `A` et ses sous-classes |
| `type(x) is A` | vrai seulement pour `A` exactement |

`super().__init__()` coopératif transmet ce qu'il ne consomme pas, en kwargs, pour que les classes
suivantes n'aient pas à connaître la chaîne entière. Oublier `super().__init__()` laisse les attributs
du parent inexistants : l'erreur arrive plus tard, à la première lecture.

## Composition

La composition est presque toujours le bon choix quand le lien est « a un » : un moteur se remplace, une
hiérarchie ne se défait pas.

```python
class Voiture:
    def __init__(self, puissance):
        self.moteur = Moteur(puissance)

    def demarrer(self):
        return self.moteur.demarrer()
```

La délégation s'écrit à la main, ou se raccourcit avec `__getattr__`, appelé **uniquement** quand
l'attribut est introuvable :

```python
class Service:
    def __init__(self):
        self.journal = Journal()

    def __getattr__(self, nom):
        return getattr(self.journal, nom)
```

| Méthode | Appelée |
|---|---|
| `__getattr__` | seulement si l'attribut n'existe pas |
| `__getattribute__` | à **chaque** accès, y compris `self.journal` (boucle infinie si mal écrit) |
| `__setattr__` | à chaque affectation |

## Méthodes spéciales : conteneur

C'est ce qu'un `for`, un `in`, un `len()` ou un `obj[i]` vont chercher.

| Méthode | Écriture | Retourne |
|---|---|---|
| `__len__` | `len(obj)` | un entier ≥ 0 |
| `__getitem__` | `obj[i]` | la valeur, ou lève `IndexError`/`KeyError` |
| `__setitem__` | `obj[i] = v` | rien (le retour est ignoré) |
| `__delitem__` | `del obj[i]` | rien |
| `__iter__` | `for x in obj` | un itérateur |
| `__contains__` | `x in obj` | un booléen |

```python
class Pile:
    def __init__(self):
        self._items = []

    def push(self, x):
        self._items.append(x)

    def __len__(self):
        return len(self._items)

    def __getitem__(self, i):
        return self._items[-1 - i]       # indexé depuis le sommet

    def __iter__(self):
        return reversed(self._items)

    def __contains__(self, x):
        return x in self._items
```

Sans `__contains__`, `in` retombe sur `__iter__` ; sans `__iter__` ni `__getitem__`, `for` échoue.
`__len__` rend l'objet faux quand il vaut `0` : c'est la véracité par défaut d'un conteneur.

## Méthodes spéciales : objet

| Méthode | Déclencheur | Convention |
|---|---|---|
| `__repr__` | `repr(obj)`, console, conteneurs | du code qui reconstruirait l'objet |
| `__str__` | `print(obj)`, `str(obj)` | un message lisible, pour l'humain |
| `__eq__` | `==` | définir `__eq__` met `__hash__` à `None` |
| `__hash__` | `hash(obj)`, set, dict | même champs que `__eq__` |
| `__bool__` | `if obj:`, `bool(obj)` | sinon `__len__`, sinon toujours vrai |
| `__call__` | `obj()` | rend l'instance appelable |
| `__lt__`, `__le__`, … | `<`, `<=`, tri | `@total_ordering` pour n'en écrire qu'un |

```python
class Erreur:
    def __init__(self, code):
        self.code = code

    def __str__(self):
        return f"erreur {self.code}"

    def __repr__(self):
        return f"Erreur(code={self.code})"
```

`str` retombe sur `repr` quand il manque ; l'inverse n'est pas vrai. Deux objets égaux **doivent** avoir
le même hash : sans `__hash__`, un objet qui définit `__eq__` devient inutilisable dans un set.

## Gestionnaires de contexte

`with` appelle deux méthodes, et la valeur de retour de la seconde décide du sort de l'exception.

```python
class Verrou:
    def __enter__(self):
        self.ouvert = True
        return self                   # ce que `as x` recevra

    def __exit__(self, exc_type, exc, tb):
        self.ouvert = False
        return False                  # True = l'exception est avalée
```

| Retour de `__exit__` | Effet |
|---|---|
| `False` / `None` | l'exception remonte |
| `True` | l'exception est supprimée, le bloc continue |

`with ... as x` lie `x` au retour de `__enter__`, pas au gestionnaire : c'est pour cela qu'un fichier
ouvert est la valeur utile, pas l'objet `open`.

## Décorateurs

Un décorateur est une fonction qui prend une fonction et rend une fonction. `@d` sur `def f` veut dire
`f = d(f)`.

```python
from functools import wraps

def compte(f):
    @wraps(f)                                  # garde __name__ et __doc__
    def enveloppe(*args, **kwargs):
        enveloppe.appels += 1
        return f(*args, **kwargs)
    enveloppe.appels = 0
    return enveloppe
```

Un décorateur **avec argument** ajoute un étage : `@repete(3)` appelle d'abord `repete(3)`, et ce qu'il
rend est le décorateur qui reçoit la fonction.

```python
def repete(n):
    def decorateur(f):
        @wraps(f)
        def enveloppe(*args, **kwargs):
            return [f(*args, **kwargs) for _ in range(n)]
        return enveloppe
    return decorateur
```

`@wraps` n'est pas cosmétique : sans lui, `f.__name__` devient `enveloppe`, et les outils qui s'appuient
sur le nom (logs, doc, `functools`, frameworks) perdent la trace de la fonction d'origine.

## Portée, closures, noms

Une fonction imbriquée capture les variables de la portée englobante, `self` compris.

```python
class Compteur:
    def __init__(self):
        self.n = 0

    def incrementer(self):
        def pas():
            self.n += 1          # capture self, modifie l'objet
            return self.n
        return pas
```

Le piège classique est la fermeture **tardive** : une lambda créée dans une boucle regarde la variable au
moment de l'appel, quand la boucle est finie.

```python
[lambda: nom for nom in ["a", "b"]]          # deux fonctions qui rendent 'b'
[lambda nom=nom: nom for nom in ["a", "b"]]  # le défaut fige la valeur
```

`__nom` (deux soulignés, au plus un à la fin) n'est pas privé : le nom est transformé en
`_Classe__nom` à la compilation de la classe. Et `__slots__` remplace le dictionnaire d'instance par des
emplacements fixes, ce qui interdit tout attribut non déclaré.

```python
class Point:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x, self.y = x, y

Point(1, 2).z = 3        # AttributeError
```

## Modèles modernes

`@dataclass` génère `__init__`, `__repr__` et `__eq__` depuis les annotations.

| Option | Effet |
|---|---|
| `frozen=True` | immuable, hashable |
| `order=True` | `<`, `<=`, `>`, `>=` |
| `slots=True` | `__slots__`, moins de mémoire |
| `field(default_factory=list)` | défaut mutable, une valeur neuve par instance |

```python
@dataclass
class Commande:
    id: int
    articles: list = field(default_factory=list)
```

Un défaut mutable écrit directement (`articles: list = []`) lève depuis Python 3.11 : la liste serait
partagée par toutes les instances.

`ABC` et `@abstractmethod` empêchent d'instancier tant qu'une méthode abstraite n'a pas de corps concret ;
l'erreur tombe à la construction, pas à l'appel.

```python
from abc import ABC, abstractmethod

class Forme(ABC):
    @abstractmethod
    def aire(self): ...

Forme()                  # TypeError : classe abstraite
```

`Protocol` (typing) décrit une interface **sans** héritage : une classe qui a les bonnes méthodes la
satisfait, ce qui est le duck typing rendu vérifiable par un outil statique.

## Les pièges

| Écriture | Ce qui se passe |
|---|---|
| liste/`dict` en attribut de classe | partagée par toutes les instances |
| `self.compteur += 1` pour compter les objets | crée un attribut d'instance, la classe ne bouge pas |
| `super().m()` sans argument `self` | `super()` dans une méthode, jamais hors d'une classe |
| `except` dans `__exit__` qui rend `None` | l'exception remonte quand même |
| `__eq__` sans `__hash__` | objet inutilisable dans un set ou comme clé |
| `__getattr__` qui lit `self.x` | récursion infinie si `x` est justement l'attribut manquant |
| lambda dans une boucle | toutes les fonctions voient la dernière valeur |

## À retenir

- Un attribut de classe est évalué une fois ; une affectation sur `self` crée celui de l'instance.
- `super()` désigne la classe **suivante du MRO**, pas le parent de la classe où il est écrit.
- Composer quand le lien est « a un », hériter quand le lien est « est un ».
- Les dunders sont des protocoles : ils sont appelés par la syntaxe, jamais par leur nom.
- `__eq__` sans `__hash__`, c'est un objet qui ne rentre plus dans un set.
- Un décorateur rend une fonction : `@wraps` garde l'identité de celle qu'il enveloppe.
