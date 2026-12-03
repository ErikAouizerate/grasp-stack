# Déboguer

Déboguer, c'est d'abord **lire** ce que Python dit, ensuite seulement sortir les outils. En test
(CoderPad, sandbox) tu n'as ni debugger ni autocomplétion : `print`, `assert` et la traceback sont
tout. Au poste, tu as `pdb`, VS Code, `logging` et le profiler — savoir les nommer compte autant que
savoir s'en servir.

## Lire une traceback

```text
Traceback (most recent call last):
  File "app.py", line 41, in <module>
    main()
  File "app.py", line 28, in main
    total = sum(row["temp"] for row in rows)
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "app.py", line 28, in <genexpr>
    total = sum(row["temp"] for row in rows)
KeyError: 'temp'
```

| Ce qu'on lit | Où |
|---|---|
| Le **type** et le message de l'erreur | dernière ligne (`KeyError: 'temp'`) |
| Le **lieu** exact de l'erreur | dernier `File ...` avant cette ligne, avec le `^^^` sous l'expression fautive |
| Le **chemin** d'appel | les `File` du haut (les plus externes) vers le bas (les plus internes) |
| La ligne de code | recopiée sous chaque `File`, pas besoin d'ouvrir l'éditeur |

On lit de bas en haut : d'abord *quoi*, puis *où*, puis *comment on est arrivé là*. Une traceback de
compréhension montre deux fois la même ligne : le cadre `in <genexpr>` est celui qui a vraiment levé.

### Exceptions chaînées

```text
ValueError: invalid literal for int() with base 10: ''

During handling of the above exception, another exception occurred:
...
TypeError: unsupported operand type(s) for +: 'int' and 'NoneType'
```

- `During handling of the above exception…` : une exception levée **dans** un `except`. La première
  est souvent la vraie cause.
- `The above exception was the direct cause…` : un `raise X from exc` explicite.
- `raise X from None` masque la cause (à éviter : on perd l'information).

## `print`, l'outil qui marche partout

```python
print(f"{value=}")            # value=42      nom, =, puis repr() de la valeur
print(repr(line))             # 'a;b \n'      montre espaces, \n, guillemets
print(rows, file=sys.stderr)  # sur stderr, à côté des vraies erreurs
print("étape 2", flush=True)  # sortie pipée : sans flush, rien n'apparaît avant la fin
```

`repr()` est le réflexe qui évite une heure de doute : `"31.4"` (chaîne) et `31.4` (float) se
ressemblent à l'écran, pas en `repr`. Même chose pour `'\n'`, `None`, `True`, `nan`, et pour les
espaces en fin de ligne.

Pour une structure imbriquée, `pprint` la rend lisible :

```python
from pprint import pprint
pprint(record, width=100, sort_dicts=False)
```

Trois techniques qui remplacent un debugger :

| Technique | En pratique |
|---|---|
| Réduire l'entrée | reproduire l'échec avec 3 lignes au lieu de 300 |
| Encadrer la valeur | `print("avant", x)` / `print("après", x)` : la valeur qui change est la ligne fautive |
| Poser des invariants | `assert x is not None, f"ligne {i}"` : l'erreur arrive au bon endroit, avec le contexte |

## `pdb`, le debugger de la bibliothèque standard

```python
def parse(raw):
    breakpoint()              # 3.7+ : démarre pdb ici
    return int(raw)
```

- `python3 -m pdb script.py` : s'arrête sur la première ligne.
- `PYTHONBREAKPOINT=0 python3 script.py` : neutralise tous les `breakpoint()` (utile en CI).
- `python3 -m pdb -c continue script.py` : ouvre pdb seulement au moment du crash.

| Commande | Effet |
|---|---|
| `n` / `s` / `r` | ligne suivante / entre dans l'appel / jusqu'au `return` |
| `c` | continue jusqu'au prochain point d'arrêt |
| `l` / `ll` | source autour de la ligne / toute la fonction |
| `p expr` / `pp expr` | affiche / affiche joliment une expression |
| `w` | pile d'appels courante |
| `u` / `d` | monte / descend d'un cadre |
| `b file:12` / `b func` / `tbreak` | point d'arrêt / temporaire |
| `condition 1 x > 10` | rend le point d'arrêt conditionnel |
| `!stmt` | exécute une instruction Python |
| `interact` | REPL dans le cadre courant |
| `q` | quitte (et tue le programme) |

## `logging` au lieu de `print`

Dans un vrai projet, les `print` oubliés polluent la sortie et ne se coupent pas. `logging` donne un
niveau, un horodatage et un module par ligne, et se règle par variable d'environnement.

```python
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger(__name__)

log.debug("row=%r", row)              # %r : formatage paresseux, pas de f-string
try:
    parse(row)
except ValueError:
    log.exception("ligne illisible : %r", row)   # inclut la traceback
```

`log.exception` est équivalent à `log.error(..., exc_info=True)` : c'est le seul moyen propre de
garder la traceback en journal. `logging.DEBUG` à la main, `logging.WARNING` en production.

## Mesurer au lieu de deviner

```python
import time

start = time.perf_counter()          # jamais time.time() pour une durée
...
print(f"{(time.perf_counter() - start) * 1000:.1f} ms")
```

```bash
python3 -m timeit -s "xs = list(range(1000))" "sum(xs)"
python3 -m cProfile -s cumtime script.py | head -15
```

| Outil | Réponse |
|---|---|
| `timeit` | quelle variante est la plus rapide (micro-benchmark, boucle automatique) |
| `python3 -m cProfile -s cumtime script.py` | où passe le temps (`cumtime` cumulatif, `tottime` temps propre) |
| `cProfile -o out.prof script.py` puis `pstats.Stats("out.prof").sort_stats("cumtime").print_stats(10)` | rejouer un profil, comparer deux versions |
| `-X tracemalloc=10` ou `tracemalloc.start()` | où passe la mémoire, allocations par ligne |
| `-X dev`, `-W error` | avertissements en erreurs, contrôles de développement |
| `faulthandler` (`-X faulthandler`) | traceback Python quand un module C plante (segfault) |

## Les outils du poste

| Outil | Ce qu'il apporte |
|---|---|
| **VS Code** | `F5`, points d'arrêt **conditionnels** et **logpoints** (loggent sans s'arrêter), *Watch*, *Call Stack*, *Debug Console* qui évalue dans le cadre courant |
| `launch.json` | `"justMyCode": false` pour entrer dans les bibliothèques, `"args"`, `"cwd"`, `"env"` |
| **PyCharm** | mêmes fonctions, *Evaluate Expression*, attach à un process distant |
| `pdb++` / `ipdb` / `pudb` | `pdb` avec couleurs, complétion, ou interface plein écran |
| `rich.traceback.install()` | tracebacks colorées avec le code source et les variables locales |
| **pytest** | `-x` (stop au premier échec), `--pdb` (pdb au moment de l'échec), `--lf` (relancer les échecs), `-k motif`, `-s` (garder les `print`) |
| **ruff** / **mypy** | trouvent variables non utilisées, imports morts, types faux — avant l'exécution |

## Symptôme → cause

| Erreur | Cause la plus fréquente |
|---|---|
| `UnboundLocalError` | affectation dans la fonction **et** lecture avant : la variable est locale partout |
| `NameError` | faute de frappe, import manquant, variable définie dans une autre portée |
| `TypeError: 'NoneType' object is not subscriptable` | une fonction sans `return` (ou un `except` qui avale) a renvoyé `None` |
| `KeyError` | clé absente : `d.get(k, défaut)` ou `in` avant d'accéder |
| `IndexError` | borne exclusive, liste vide, `range(len(xs) - 1)` oublié |
| `ValueError: too many values to unpack` | `split` sans `maxsplit`, ligne avec un séparateur de trop |
| `AttributeError: 'str' object has no attribute ...` | on a gardé une chaîne au lieu de l'objet (JSON non chargé, `str()` en trop) |
| `RecursionError` | cas de base manquant, ou récursion sur une structure cyclique |
| `TypeError: unhashable type: 'list'` | une liste en clé de dict ou dans un set : utiliser un tuple |
| Résultat faux sans erreur | `is` au lieu de `==`, division entière `//`, arrondi, défaut mutable partagé |

## Sans terminal : CoderPad et la sandbox

Un debugger interactif a besoin d'un terminal. CoderPad exécute ton code sur des entrées cachées ;
la sandbox du site lance `python3 -` sur des pipes. Dans les deux cas, `breakpoint()` échoue ou ne
prend pas la main.

| Ce qui marche | Ce qui ne marche pas |
|---|---|
| `print(..., flush=True)` et `print(..., file=sys.stderr)` | `breakpoint()`, `pdb.set_trace()`, `input()` |
| `assert` pour localiser l'étape fautive | points d'arrêt VS Code, rechargement à chaud |
| `try/except` + `traceback.print_exc()` autour du passage suspect | déboguer « en avançant » dans un programme long |
| rejouer le plus petit cas qui échoue, à la main | compter sur le temps : la sandbox tue à 15 s |

Le réflexe de test : reproduire l'échec sur un cas minuscule, poser un `assert` à l'endroit
suspect, puis remplacer l'assert par le code correct. C'est plus rapide que n'importe quel debugger
quand on n'en a pas.
