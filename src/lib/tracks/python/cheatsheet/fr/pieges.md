# Les pièges

La liste à relire la veille du test. Chaque ligne est un point perdu.

## 1. Mutation vs valeur de retour

```python
xs.sort()       # None — xs est trié
xs.reverse()    # None
xs.append(1)    # None
xs.extend(ys)   # None
xs.insert(0, 1) # None
xs.update(...)  # None (dict)
xs.add(1)       # None (set)
random.shuffle(xs)  # None
```

Seules exceptions utiles : `dict.pop`, `list.pop`, `set.pop`, `dict.setdefault`,
`list.copy` renvoient une valeur.

`sorted(xs)` renvoie une nouvelle liste, `list.sort()` trie sur place.
`reversed(xs)` renvoie un itérateur, `list.reverse()` inverse sur place.

## 2. Alias, copies superficielles, copies profondes

```python
ys = xs            # alias
ys = xs[:]         # copie superficielle
ys = copy.copy(xs) # copie superficielle
ys = copy.deepcopy(xs)  # copie profonde

[[0] * 2] * 2      # les deux lignes sont le MÊME objet
[[0] * 2 for _ in range(2)]   # deux listes distinctes

dict.fromkeys(keys, [])       # une seule liste partagée
{k: [] for k in keys}         # une liste par clé
```

## 3. `+=` et `+` ne se comportent pas pareil

```python
a = [1]; b = a
b += [2]     # en place : a vaut [1, 2]
b = b + [3]  # nouvelle liste : a reste [1, 2]

s = "a"; t = s
t += "b"     # les str sont immuables : s reste "a"
```

## 4. Valeurs par défaut et portée

```python
def f(x, acc=[]):      # la liste est créée UNE fois
    acc.append(x)
    return acc

def f(x, acc=None):    # correct
    acc = [] if acc is None else acc
```

```python
class C:
    items = []         # attribut de CLASSE partagé

def outer():
    n = 0
    def inner():
        nonlocal n     # sans nonlocal : UnboundLocalError
        n += 1
```

Fermetures tardives : `[lambda: i for i in range(3)]` donne trois fonctions qui
renvoient toutes `2`. Figer avec `lambda i=i: i`.

## 5. Vérité, égalité, identité

```python
bool("0")        # True
bool("False")    # True
bool([])         # False
[] == False      # False
None == False    # False
0 == False       # True
1 == True        # True
```

`is` ne sert que pour `None`, `True`, `False` et les sentinelles.
`==` compare les valeurs. `float("nan") != float("nan")`.

`and`/`or` renvoient un opérande : `x or 0` remplace aussi `""` et `[]`.

## 6. Bornes et itérables

```python
range(5)          # 0..4
xs[1:3]           # indices 1 et 2
range(5)[::-1]    # 4..0
zip([1, 2], ["a"])  # s'arrête au plus court
len(zip(a, b))    # TypeError : pas de len sur un itérateur
list(zip(*m))     # transposée
```

Une tranche hors bornes ne lève pas ; un index hors bornes lève `IndexError`.

## 7. Arrondis et division

```python
round(2.5)        # 2  (au pair)
round(-2.5)       # -2
int(-3.7)         # -3 (troncature)
math.floor(-3.7)  # -4
-7 // 2           # -4
-7 % 3            # 2
7 % -3            # -2
4 / 2             # 2.0
0.1 + 0.2 == 0.3  # False
```

`Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` vaut `True`.
`math.isclose` pour comparer des floats.

## 8. Texte

```python
"3" + 3          # TypeError
"3" * 3          # '333'
int("3.0")       # ValueError
" a b\n".rstrip()  # ' a b'
"a,b,,c".split(",")  # ['a','b','','c']
"  a  b  ".split()   # ['a','b']
"".split()       # []
"abc".find("z")  # -1
"abc".index("z") # ValueError
"abc".replace("", "-")  # '-a-b-c-'
```

`str` est immuable : `s.upper()` sans réaffectation ne change rien.
`$` en regex correspond aussi avant un `\n` final ; `re.fullmatch` est strict.

## 9. Structures

```python
{} == set()      # False : {} est un DICT vide
{(1, 2): "x"}    # OK : tuple hashable
{[1, 2]: "x"}    # TypeError : liste non hashable
d["absent"]      # KeyError
d.get("absent")  # None
d.setdefault("absent", [])  # insère
len({1: "a", 1.0: "b"})     # 1
1 in {True: "x"}            # True
```

Modifier un dict pendant son itération lève `RuntimeError`.
`Counter("ab")["z"]` vaut `0` sans insérer. `deque` n'accepte pas le slicing.

## 10. Fichiers et IO

```python
open("f").read()          # mode 'r', dépend de la locale
open("f").read()          # 2e appel : ''
json.dumps({1: "a"})      # '{"1": "a"}'
csv.reader(f)             # toutes les valeurs sont des str
datetime.strptime(s, fmt) # ValueError si le format ne correspond pas
```

`with` pour fermer, `encoding="utf-8"` explicite, `newline=""` pour le CSV,
`rstrip("\r\n")` sur les lignes lues.

## 11. NumPy / pandas

```python
a[1:3]          # VUE, pas copie
a[[1, 2]]       # copie
bool(np.array([1, 2]))  # ValueError : vérité ambiguë
np.std(xs)      # ddof=0, statistics.stdev : ddof=1
df.loc[0:2]     # inclusif
df.iloc[0:2]    # exclusif
df.astype(int)  # ValueError si NaN
```

`and`/`or` sur des Series ne marchent pas : `&`/`|` avec parenthèses.
`df[df.a > 1]["b"] = 0` peut écrire dans une copie : `df.loc[mask, "b"] = 0`.

## 12. Exceptions

```python
try:
    ...
except ValueError:   # précis
    ...
except Exception:    # filet de sécurité
    ...
finally:             # toujours
    ...
```

`except:` nu attrape aussi `KeyboardInterrupt` et `SystemExit`.
`else` s'exécute si aucune exception ; `finally` dans tous les cas.
Un `return` dans `finally` écrase la valeur de retour du `try`.

## 13. Ce que Python ne fait pas

- pas de conversion implicite `"3" + 3` ;
- pas d'auto-vivification : `d["a"]["b"] = 1` échoue si `d["a"]` manque ;
- pas de `switch` (utiliser `match` 3.10+ ou un dict de fonctions) ;
- pas de surcharge de méthodes par type d'argument ;
- pas de types à l'exécution : les annotations sont décoratives ;
- pas de copie automatique à l'affectation, à l'appel de fonction ou au retour.

## 14. Le test lui-même

- lire l'énoncé deux fois : bornes incluses/exclues, arrondi, ordre de sortie ;
- tester vide, un élément, doublons, valeurs négatives, zéros ;
- vérifier le format exact de sortie (pas de texte en trop) ;
- soumettre une version qui marche avant d'optimiser ;
- ne pas laisser une question bloquer : le temps partiel compte.
