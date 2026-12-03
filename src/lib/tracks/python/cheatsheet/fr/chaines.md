# Chaînes de caractères

`str` est une séquence **immuable** de caractères Unicode. Toute méthode
renvoie une nouvelle chaîne ; aucune ne modifie l'originale.

## Indexation et tranches

```python
s = "abcdef"
s[0]        # 'a'
s[-1]       # 'f'
s[1:3]      # 'bc'    fin exclue
s[:3]       # 'abc'
s[3:]       # 'def'
s[::2]      # 'ace'
s[::-1]     # 'fedcba'
s[10]       # IndexError
s[10:20]    # ''      une tranche hors bornes ne lève pas
len(s)      # 6       caractères, pas octets
```

Un pas négatif parcourt à l'envers. `s[5:1:-1]` renvoie `'fedc'`.

## Méthodes essentielles

| Méthode | Effet |
|---|---|
| `s.split()` | découpe sur les blancs, **jette les vides** |
| `s.split(",")` | découpe sur le séparateur, **garde les vides** |
| `s.split(",", 2)` | au plus 2 découpes (3 morceaux) |
| `s.rsplit(",", 2)` | idem depuis la droite |
| `s.splitlines()` | découpe sur les fins de ligne, sans les garder |
| `sep.join(iterable)` | colle — méthode du **séparateur** |
| `s.strip()` / `lstrip()` / `rstrip()` | enlève les blancs (ou les caractères donnés) |
| `s.replace(a, b, n)` | remplace, éventuellement n fois |
| `s.removeprefix(p)` / `removesuffix(s)` | 3.9+, enlève si présent |
| `s.upper()` / `lower()` / `casefold()` / `title()` | casse |
| `s.startswith(p)` / `endswith(p)` | accepte un tuple de préfixes |
| `s.find(x)` / `rfind(x)` | position ou **-1** |
| `s.index(x)` / `rindex(x)` | position ou **ValueError** |
| `s.count(x)` | occurrences ; `s.count("")` vaut `len(s) + 1` |
| `s.partition(sep)` / `rpartition(sep)` | tuple `(avant, sep, après)` |
| `s.ljust(n, c)` / `rjust(n, c)` / `center(n, c)` | alignement, remplissage |
| `s.zfill(n)` | complète à gauche avec des zéros (signe préservé) |
| `s.isdigit()` / `isdecimal()` / `isnumeric()` | tests numériques, du plus strict au plus large |
| `s.isalpha()` / `isalnum()` / `isspace()` / `isupper()` / `islower()` | tests de contenu |
| `s.encode("utf-8")` | `str` → `bytes` |

```python
"  a  b  ".split()        # ['a', 'b']
"a  b".split(" ")         # ['a', '', 'b']
"".split()                # []
"".split(",")             # ['']
"abc".find("z")           # -1
"abc".index("z")          # ValueError
"42".zfill(5)             # '00042'
"-42".zfill(5)            # '-0042'
"ab".ljust(4, "-")        # 'ab--'
"ab".center(6, "*")       # '**ab**'
"abc".strip("ac")         # 'b'
"aaa".replace("aa", "b")  # 'ba'  (non chevauchant)
"abc".replace("", "-")    # '-a-b-c-'
"abc".count("")           # 4
```

## Formatage : f-strings

```python
name, temp = "Paris", 31.44
f"{name}: {temp:.1f} °C"    # 'Paris: 31.4 °C'
f"{temp:8.2f}|"             # '   31.44|'  largeur 8, aligné à droite
f"{name:<10}|"              # 'Paris     |'  aligné à gauche
f"{42:05d}"                 # '00042'
f"{255:x}" / f"{255:X}"     # 'ff' / 'FF'
f"{255:b}"                  # '11111111'
f"{1234567:,}"              # '1,234,567'
f"{0.253:.1%}"              # '25.3%'
f"{42:+d}"                  # '+42'
f"{3.7:4.1f}"               # ' 3.7'
f"{name!r}"                 # "'Paris'"
```

| Spécificateur | Sens |
|---|---|
| `.2f` | 2 décimales, arrondi |
| `8.2f` | largeur totale 8 |
| `<` `>` `^` | gauche, droite, centré |
| `0` | remplissage par zéros |
| `,` | séparateur de milliers |
| `%` | multiplie par 100 et ajoute `%` |
| `d` `x` `b` `o` | entier décimal / hexa / binaire / octal |
| `e` `g` | notation scientifique / compacte |

Le formatage utilise l'arrondi au pair : `f"{0.5:.0f}"` vaut `"0"`,
`f"{1.5:.0f}"` vaut `"2"`.

L'ancien formatage `"%05.1f" % 3.14` fonctionne toujours mais les f-strings
sont la norme.

## Chaînes et regex

`str` ne comprend pas les expressions régulières : `"a1b2".split(r"\d")`
renvoie `['a1b2']`. Il faut `re.split(r"\d", "a1b2")` → `['a', 'b', '']`.

De même, `s.replace()` est littéral : pour remplacer un motif, `re.sub`.

## Encodage

```python
"é".encode("utf-8")        # b'\xc3\xa9'  → len 2
b"\xc3\xa9".decode("utf-8")  # 'é'
len("é")                   # 1  (caractères)
"é".isascii()              # False
```

Un `str` est une suite de points de code, un `bytes` une suite d'octets. Une
lecture de fichier sans `encoding` utilise la locale du système : préciser
`encoding="utf-8"` évite bien des surprises.

## Idiomes

```python
";".join(map(str, values))            # coller des non-chaînes
s.strip().lower()                     # normaliser une entrée
" ".join(s.split())                   # réduire les blancs
s.startswith(("http://", "https://"))  # tuple de préfixes
text.removeprefix("INFO: ")           # 3.9+
parts = line.split(";", 3)            # limiter les découpes
```

Pour construire beaucoup de texte, accumuler dans une liste puis `"".join(list)`
est bien plus efficace que `chaine += ...` dans une boucle (chaque `+=` recopie
la chaîne).
