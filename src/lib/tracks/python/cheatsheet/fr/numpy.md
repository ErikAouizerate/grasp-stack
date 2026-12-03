# NumPy

Tableaux n-dimensionnels homogènes, calcul vectorisé en C. La règle : **pas de
boucle Python sur les éléments**.

```python
import numpy as np
```

## Créer

```python
np.array([1, 2, 3])              # dtype int64
np.array([1, 2.5])               # float64 (promotion)
np.array([[1, 2], [3, 4]])       # (2, 2)
np.zeros((2, 3))                 # float64
np.ones(3)                       # float64
np.full((2, 2), 7)
np.empty((2, 2))                 # non initialisé
np.eye(3)                        # identité
np.arange(5)                     # [0 1 2 3 4]
np.arange(0, 1, 0.25)            # [0. 0.25 0.5 0.75]
np.linspace(0, 1, 5)             # 5 points, bornes INCLUSES
np.zeros_like(a)                 # même forme et dtype
```

`arange` exclut la borne de fin et accumule les erreurs de flottants ;
`linspace` inclut les bornes et répartit exactement. Pour des valeurs
régulières, préférer `linspace`.

## Attributs

| Attribut | Sens |
|---|---|
| `a.shape` | tuple des dimensions |
| `a.ndim` | nombre d'axes |
| `a.size` | nombre total d'éléments |
| `a.dtype` | type des éléments |
| `a.itemsize` | taille d'un élément en octets |
| `a.T` | axes transposés |
| `len(a)` | taille du premier axe |

`np.zeros((2, 3)).shape` vaut `(2, 3)`, `size` vaut `6`, `len` vaut `2`.
Un tableau 1-D a une shape `(3,)` — la virgule compte.

## Indexation

```python
a = np.array([[1, 2, 3], [4, 5, 6]])

a[0]          # array([1, 2, 3])  — ligne 0
a[0, 1]       # 2                  — ligne 0, colonne 1
a[:, 0]       # array([1, 4])      — colonne 0
a[0, :2]      # array([1, 2])
a[-1]         # dernière ligne
a[1, 1:]      # array([5, 6])
```

### Booléen et fancy

```python
a[a > 2]           # array([3, 4, 5, 6]) — 1-D, aplati
a[a % 2 == 0]      # valeurs paires
a[[0, 1]]          # lignes aux indices 0 et 1
a[[True, False]]   # masque sur l'axe 0
a[np.isnan(a)] = 0 # affectation par masque
```

L'indexation booléenne et l'indexation par liste renvoient des **copies**.

### Vues et copies

```python
b = a[1:3]      # VUE : modifier b modifie a
b = a[[1, 2]]   # COPIE (fancy indexing)
b = a.copy()    # copie explicite
b = a.ravel()   # vue si possible
b = a.flatten() # toujours une copie
```

C'est une différence majeure avec les listes : le slicing de base ne copie pas.

## Formes et reshaping

```python
a.reshape(2, 3)
a.reshape(-1, 3)     # -1 : dimension calculée
a.reshape(2, -1).shape
a.ravel()            # 1-D, vue si possible
a.flatten()          # 1-D, copie
a.T                  # transposée
a[:, None]           # (n,) -> (n, 1)
a[None, :]           # (n,) -> (1, n)
```

`reshape` lève `ValueError` si le produit des dimensions ne correspond pas.
`-1` ne peut apparaître qu'une fois.

## Broadcasting

Les dimensions se comparent **par la droite**. Une dimension de taille 1 est
étendue ; une dimension absente est ajoutée à gauche.

| Opération | Résultat |
|---|---|
| `(3, 1) + (1, 4)` | `(3, 4)` |
| `(2, 3) + (3,)` | `(2, 3)` |
| `(2, 3) + (2,)` | **ValueError** |
| `(3,) + (1,)` | `(3,)` |
| `(4, 3) * (1, 3)` | `(4, 3)` |
| scalaire `+ 1` | forme inchangée |

```python
a = np.arange(3).reshape(3, 1)     # (3, 1)
b = np.arange(4).reshape(1, 4)     # (1, 4)
(a + b).shape                      # (3, 4)
```

## Réductions et axes

```python
a.sum()            # scalaire
a.sum(axis=0)      # une valeur par colonne -> shape (ncols,)
a.sum(axis=1)      # une valeur par ligne    -> shape (nrows,)
a.mean(axis=0)
a.max(axis=1)
a.argmax(axis=0)   # indices des maxima par colonne
a.cumsum()         # cumuls
np.median(a), np.percentile(a, 90), np.std(a, ddof=1)
```

`axis=k` **supprime** l'axe k du résultat. `np.std` utilise `ddof=0`
(population) par défaut, contrairement à `statistics.stdev` (`ddof=1`).

## Opérations

```python
a + b, a - b, a * b, a / b      # élément par élément
a @ b                            # produit matriciel
np.dot(a, b)                     # idem
a ** 2, np.sqrt(a)
a // 2, a % 2
a > 2                            # tableau de booléens
a == b                           # élément par élément
```

`*` n'est **jamais** le produit matriciel. `a @ b` / `np.dot` / `np.matmul`.

Comparer des tableaux renvoie un tableau : `if a == b:` lève `ValueError` si a
plusieurs éléments. Utiliser `np.array_equal(a, b)` ou `(a == b).all()`.

## NaN et infinis

```python
np.nan == np.nan          # False
np.isnan(np.nan)          # True
np.nanmean(a)             # ignore les NaN
np.nansum(a), np.nanmax(a)
np.nan_to_num(a, nan=0.0)
a / 0                     # inf + RuntimeWarning
```

Un tableau de plusieurs éléments n'a pas de vérité scalaire :
`bool(a)` lève `ValueError`. Utiliser `a.any()`, `a.all()`, `a.size > 0`.

## Utilitaires

| Fonction | Effet |
|---|---|
| `np.where(cond, x, y)` | if vectorisé |
| `np.clip(a, lo, hi)` | borne |
| `np.unique(a, return_counts=True)` | valeurs et fréquences |
| `np.argsort(a)` | indices de tri |
| `np.sort(a)` | copie triée |
| `np.concatenate([a, b])` | colle sur un axe existant |
| `np.stack([a, b])` | ajoute un axe |
| `np.vstack` / `np.hstack` | empile / colle |
| `np.split(a, n)` | découpe |
| `np.tile(a, n)` / `np.repeat(a, n)` | répète le motif / les éléments |
| `np.cumsum`, `np.cumprod` | cumuls |
| `np.diff` | différences successives |
| `np.percentile`, `np.quantile` | quantiles |
| `np.meshgrid` | grilles de coordonnées |

```python
np.where(a > 0, a, 0)
np.unique([3, 1, 3], return_counts=True)   # (array([1, 3]), array([1, 2]))
np.argsort([3, 1, 2])                      # array([1, 2, 0])
```

## Aléatoire

```python
rng = np.random.default_rng(42)     # générateur moderne
rng.random(5)                       # [0, 1)
rng.integers(0, 10, size=3)         # entiers, fin exclue
rng.normal(0, 1, size=(2, 3))
rng.choice([1, 2, 3], size=2, replace=False)
rng.shuffle(a)
```

Éviter l'ancienne API globale `np.random.seed` / `np.random.rand` : le
`Generator` est plus rapide et ne partage pas d'état.

## Entrées/sorties

```python
np.save("a.npy", a)          # binaire NumPy
np.load("a.npy")
np.savetxt("a.csv", a, delimiter=",")
np.loadtxt("a.csv", delimiter=",")
np.genfromtxt("a.csv", delimiter=",", missing_values="-", filling_values=0)
```

`loadtxt` exige des données propres ; `genfromtxt` gère les manquants.

## Pièges

- `np.array([1, 2]) * 2` répète les valeurs, il ne concatène pas.
- `a[-1]` est la dernière **ligne** en 2-D, pas un scalaire.
- Un slice est une vue, pas une copie.
- `float32` perd de la précision : les comparaisons exactes échouent.
- L'overflow d'entiers NumPy est silencieux (`np.int8(127) + 1` → `-128`).
- `np.arange` avec un pas flottant peut produire une longueur inattendue.
- `np.std` et `statistics.stdev` ne divisent pas par le même n.
