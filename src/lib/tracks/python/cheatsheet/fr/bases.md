# Types, opérateurs, vérité

Tout ce qui se paie comptant dans un QCM : conversions, division, arrondis,
comparaisons et valeurs falsy.

## Les types de base

| Type | Littéral | Mutable | Hashable | À retenir |
|---|---|---|---|---|
| `int` | `42`, `-7`, `1_000` | non | oui | précision arbitraire, pas de débordement |
| `float` | `3.14`, `1e-3`, `float("inf")` | non | oui | binaire IEEE 754, jamais exact pour 0.1 |
| `complex` | `3 + 4j` | non | oui | `.real`, `.imag`, `abs(z)` = module |
| `bool` | `True`, `False` | non | oui | **sous-classe de `int`** : `True == 1` |
| `NoneType` | `None` | non | oui | singleton, tester avec `is None` |
| `str` | `"abc"` | non | oui | séquence de caractères Unicode |
| `bytes` | `b"abc"` | non | oui | octets bruts, indexation → `int` |
| `bytearray` | `bytearray(b"ab")` | oui | non | comme `bytes` mais modifiable |
| `list` | `[1, 2]` | oui | non | séquence ordonnée |
| `tuple` | `(1, 2)` | non | oui* | *si tous les éléments le sont |
| `dict` | `{"a": 1}` | oui | non | clés hashables, ordre d'insertion |
| `set` | `{1, 2}` | oui | non | unicité, `in` en O(1) |
| `frozenset` | `frozenset({1})` | non | oui | utilisable comme clé de dict |

`type(x)` donne le type exact, `isinstance(x, T)` accepte les sous-classes.
`bool` étant une sous-classe de `int`, `isinstance(True, int)` vaut `True`.

## Nombres : les opérateurs qui piègent

| Expression | Résultat | Pourquoi |
|---|---|---|
| `7 / 2` | `3.5` | `/` renvoie **toujours** un float |
| `4 / 2` | `2.0` | même quand la division tombe juste |
| `7 // 2` | `3` | division entière = **plancher** |
| `-7 // 2` | `-4` | le plancher descend, pas vers zéro |
| `7 % 3` | `1` | reste, signe du **diviseur** |
| `-7 % 3` | `2` | `a % b == a - b * (a // b)` |
| `7 % -3` | `-2` | diviseur négatif → reste négatif |
| `2 ** 10` | `1024` | puissance, associative à droite |
| `2 ** 3 ** 2` | `512` | `2 ** (3 ** 2)`, pas `(2 ** 3) ** 2` |
| `-1 ** 2` | `-1` | la puissance lie plus fort que le moins |
| `10 ** -1` | `0.1` | exposant négatif → float |
| `7 // 0` | `ZeroDivisionError` | comme `/` |
| `divmod(7, 2)` | `(3, 1)` | quotient et reste en une fois |

Règles de précédence utiles : `**` > unaire `-` > `* / // %` > `+ -` >
comparaisons > `not` > `and` > `or`. En cas de doute, parenthèses.

Les littéraux acceptent `_` comme séparateur (`1_000_000`), `0x`/`0o`/`0b`
pour les bases, et `int("ff", 16)` pour parser avec une base.

### Conversions

```python
int("42")          # 42
int(" 42 ")        # 42 (les espaces autour sont ignorés)
int("3.7")         # ValueError : pas de conversion implicite
int(3.7)           # 3   — troncature vers zéro
int(-3.7)          # -3  — toujours vers zéro
float("3.7")       # 3.7
float("1e-3")      # 0.001
float("nan")       # nan
str(3.0)           # "3.0"
bool("False")      # True — toute chaîne non vide est vraie
bool(0.0)          # False
```

## Arrondis : trois comportements différents

```python
round(2.5)     # 2   — au pair le plus proche (banker's rounding)
round(3.5)     # 4
round(-2.5)    # -2
round(1.2345, 2)  # 1.23
int(2.9)       # 2   — troncature vers zéro
int(-2.9)      # -2
math.floor(-1.5)  # -2 — plancher
math.ceil(-1.5)   # -1 — plafond
```

Pour de l'argent ou des comparaisons exactes : `Decimal("0.1")`, jamais `float`.
Pour tester l'égalité de floats : `math.isclose(a, b)`, jamais `a == b`.

## Booléens et vérité

Falsy (8 valeurs de base) : `False`, `None`, `0`, `0.0`, `0j`, `""`, `[]`,
`()`, `{}`, `set()`, `range(0)`. **Tout le reste est truthy**, y compris
`"0"`, `"False"`, `[0]`, `(0,)` et `float("nan")`.

| Expression | Résultat | Piège |
|---|---|---|
| `bool("0")` | `True` | seule `""` est fausse |
| `bool("False")` | `True` | ce n'est pas le booléen `False` |
| `[] == False` | `False` | `==` compare les valeurs, pas la vérité |
| `None == False` | `False` | `None` n'est égal qu'à `None` |
| `True + True` | `2` | les booléens sont des entiers |
| `isinstance(True, int)` | `True` | `bool` hérite de `int` |
| `type(True) is int` | `False` | le type exact est `bool` |

`and` / `or` renvoient un **opérande**, pas un booléen :

```python
0 or "défaut"      # 'défaut'
"a" and "b"        # 'b'
x = value or 0     # attention : remplace aussi 0, "", []
```

## Comparaisons

```python
1 == 1.0           # True  — égalité de valeurs
1 is 1.0           # False — identité d'objet
2 < 3 < 1          # False — comparaison chaînée : (2<3) and (3<1)
1 in [1.0]         # True
```

`is` ne sert que pour les singletons : `None`, `True`, `False`, et quelques
sentinelles (`Ellipsis`). Sur les entiers ou les chaînes, `is` dépend du cache
d'interpréteur : c'est un piège, pas une optimisation.

`float("nan")` n'est égal à rien, pas même à lui-même : `math.isnan(x)`.
Les tuples et listes se comparent élément par élément ; comparer un `int` et
une `str` lève `TypeError` (Python 3).

## `min`, `max`, `sum`, `any`, `all`

```python
min([])                    # ValueError
min([], default=0)         # 0
max("bca")                 # 'c'  — comparaison caractère par caractère
sum([])                    # 0
sum([[1], [2]], [])        # [1, 2] — aplatit une liste de listes
any([])                    # False
all([])                    # True  — aucun contre-exemple
min(xs, key=abs)           # l'élément d'origine, pas la clé
```

`sum` accepte une valeur de départ : `sum(xs, 0)`. Pour des floats, préférer
`math.fsum(xs)` qui compense les erreurs d'arrondi.

## Le piège des objets immuables

Les types immuables ne se modifient pas sur place : toute opération renvoie un
nouvel objet. `s.upper()` sans réaffectation ne fait rien. En revanche
`xs += [1]` sur une liste est une mutation en place (`__iadd__`), alors que
`xs = xs + [1]` crée une nouvelle liste.
