# Stdlib algorithmique

Les modules qui font gagner les dix minutes qui manquent.

## `bisect` — recherche dichotomique

```python
from bisect import bisect_left, bisect_right, insort

xs = [1, 3, 5, 7]

bisect_left(xs, 5)    # 1  — avant les égaux
bisect_right(xs, 5)   # 2  — après les égaux
bisect_left(xs, 4)    # 2  — position d'insertion
insort(xs, 4)         # insère en gardant l'ordre (O(n), mais sans tri)
```

Complexité O(log n) pour la recherche, O(n) pour `insort` (décalage).
Sur une liste triée, c'est le réflexe pour « nombre d'éléments ≤ x » :

```python
count_le = bisect_right(xs, x)
count_lt = bisect_left(xs, x)
```

## `heapq` — file de priorité

```python
import heapq

h = []
heapq.heappush(h, 5)
heapq.heappush(h, 1)
heapq.heappop(h)          # 1 — le plus petit

heapq.heapify(xs)         # transforme une liste en tas, O(n)
heapq.nlargest(3, xs)     # les 3 plus grands
heapq.nsmallest(3, xs)    # les 3 plus petits
```

`heapq` est un tas **min** uniquement. Pour un max-heap, insérer l'opposé
(`-x`) ou un tuple `(-priorité, valeur)`. Ne jamais trier un tas ni y accéder
par index : toute la logique passe par `heappush`/`heappop`.

```python
# top-k en flux
h = []
for x in xs:
    heapq.heappush(h, x)
    if len(h) > k:
        heapq.heappop(h)
```

## `math`

| Fonction | Effet |
|---|---|
| `floor(x)` / `ceil(x)` | plancher / plafond (négatifs compris) |
| `trunc(x)` | tronque vers zéro |
| `isclose(a, b)` | égalité à tolérance près |
| `isnan(x)` / `isinf(x)` | tests |
| `sqrt(x)` / `pow` | racine, puissance |
| `log`, `log2`, `log10`, `exp` | logarithmes, exponentielle |
| `gcd(a, b)`, `lcm` | PGCD, PPCM |
| `prod(xs)`, `fsum(xs)` | produit, somme compensée |
| `comb(n, k)`, `perm(n, k)` | combinaisons, arrangements |
| `hypot(x, y)` | norme euclidienne |
| `inf`, `nan`, `pi`, `e` | constantes |

`hypot` évite les overflows intermédiaires de `sqrt(x**2 + y**2)`.
`math.fsum` est exact par construction ; depuis Python 3.12, `sum` utilise aussi
une sommation compensée pour les floats, mais `fsum` reste le choix explicite.

## `statistics`

```python
statistics.mean(xs)        # moyenne
statistics.median(xs)      # médiane (moyenne des deux du milieu si pair)
statistics.median_low(xs)  # plus petite des deux
statistics.median_high(xs) # plus grande des deux
statistics.mode(xs)        # valeur la plus fréquente
statistics.multimode(xs)   # toutes les modes
statistics.pstdev(xs)      # écart-type population (divise par n)
statistics.stdev(xs)       # écart-type échantillon (divise par n-1)
statistics.quantiles(xs, n=4)  # quartiles
```

Un itérable vide lève `StatisticsError`. `median` trie en interne, sans
modifier la liste.

## `random`

```python
random.seed(42)            # reproductibilité
random.random()            # [0, 1)
random.uniform(0, 10)      # float
random.randint(1, 6)       # entier, bornes INCLUSES
random.randrange(1, 6)     # borne de fin EXCLUE
random.choice(xs)          # un élément (IndexError si vide)
random.choices(xs, k=3)    # avec remise
random.sample(xs, 3)       # sans remise (ValueError si trop grand)
random.shuffle(xs)         # sur place, renvoie None
```

Pour du code reproductible, préférer `random.Random(seed)` à la graine globale,
ou côté NumPy `np.random.default_rng(seed)`.

## `time`

```python
import time

start = time.perf_counter()
...
elapsed = time.perf_counter() - start   # secondes, haute résolution
time.sleep(0.5)
```

`perf_counter` est monotone : c'est le bon chronomètre. `time.time()` donne un
timestamp mural, qui peut reculer (NTP).

## `decimal` et `fractions`

```python
from decimal import Decimal
Decimal("0.1") + Decimal("0.2") == Decimal("0.3")   # True

from fractions import Fraction
Fraction(1, 3) * 3 == 1                              # True
```

`Decimal` pour l'argent et les arrondis réglementaires (avec un contexte de
précision), `Fraction` pour l'exactitude rationnelle. Ne jamais construire un
`Decimal` depuis un float (`Decimal(0.1)` propage l'erreur binaire).

## `copy`

```python
import copy

copy.copy(x)        # copie superficielle
copy.deepcopy(x)    # copie profonde, récursive
```

`deepcopy` gère les cycles. Plus lent, à réserver aux structures imbriquées.

## `sys` et `os`

| Usage | Code |
|---|---|
| Lire stdin | `sys.stdin.read().split()` |
| Lire les lignes | `[line.rstrip("\r\n") for line in sys.stdin]` |
| Arguments | `sys.argv[1:]` |
| Sortie | `print(..., file=sys.stderr)` |
| Quitter | `sys.exit(1)` |
| Taille max | `sys.maxsize` |
| Variables d'env | `os.environ.get("HOME")` |

```python
import sys

data = sys.stdin.read().split()
n = int(data[0])
rows = data[1:1 + n]
```

Toujours gérer `\r\n` et les lignes vides : c'est la cause la plus fréquente
d'échec sur un test en ligne.

## Les 6 réflexes algorithmiques

| Besoin | Outil |
|---|---|
| recherche dans une liste triée | `bisect` |
| top-k, priorité | `heapq` |
| comptage, top-k | `Counter` |
| fenêtre glissante | `deque(maxlen=...)` |
| cumuls, paires | `itertools.accumulate`, `pairwise` |
| mémoïsation | `functools.lru_cache` |
