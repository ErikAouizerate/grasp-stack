# Fichiers, texte, dates

## `open` et les modes

```python
with open("data.txt", encoding="utf-8") as f:
    text = f.read()
```

| Mode | Effet |
|---|---|
| `"r"` | lecture (défaut), erreur si absent |
| `"w"` | écriture, **tronque** immédiatement |
| `"a"` | ajout à la fin |
| `"x"` | création exclusive, échoue si présent |
| `"r+"` | lecture et écriture |
| `"b"` | binaire (`"rb"`, `"wb"`) |
| `"t"` | texte (défaut) |

`with` garantit la fermeture, même en cas d'exception. Sans `with`, il faut un
`try/finally` et `f.close()`.

| Méthode | Effet |
|---|---|
| `f.read()` | tout le contenu en `str` |
| `f.read(n)` | n caractères |
| `f.readline()` | une ligne, avec `\n` |
| `f.readlines()` | toutes les lignes, avec `\n` |
| `f.write(s)` | écrit, renvoie le nombre de caractères |
| `f.writelines(xs)` | écrit une séquence de chaînes, **sans** ajouter de `\n` |
| `f.seek(0)` | revient au début |

Un second `f.read()` renvoie `""` : le curseur est à la fin.

Itérer un fichier est la façon la plus économe de le lire :

```python
with open(path, encoding="utf-8") as f:
    for line in f:
        line = line.rstrip("\n")
```

### Encodages et fins de ligne

- Toujours préciser `encoding="utf-8"` : le défaut est la locale du système
  (souvent cp1252 sous Windows).
- `line.rstrip("\n")` n'enlève que le saut de ligne ; `strip()` enlèverait aussi
  les espaces utiles. Pour être CRLF-safe : `line.rstrip("\r\n")`.
- En écriture CSV : `open(path, "w", newline="", encoding="utf-8")`.
- En binaire : `f.read()` renvoie `bytes`, à décoder avec `.decode("utf-8")`.

## `pathlib`

```python
from pathlib import Path

p = Path("data") / "obs.csv"      # data/obs.csv, portable
p.name                            # 'obs.csv'
p.stem                            # 'obs'
p.suffix                          # '.csv'
p.suffixes                        # ['.tar', '.gz']
p.parent                          # Path('data')
p.exists(), p.is_file(), p.is_dir()
p.read_text(encoding="utf-8")
p.write_text("abc", encoding="utf-8")
list(p.parent.glob("*.csv"))      # itérateur de Path
list(p.parent.rglob("*.csv"))     # récursif
p.mkdir(parents=True, exist_ok=True)
```

`pathlib` remplace `os.path.join`, `os.path.exists` et `glob` dans le code
moderne. Les chemins restent des objets, pas des chaînes : `str(p)` si besoin.

## JSON

```python
import json

json.load(f)          # depuis un fichier
json.loads(text)      # depuis une chaîne
json.dump(obj, f)     # vers un fichier
json.dumps(obj)       # vers une chaîne
```

| Option | Effet |
|---|---|
| `indent=2` | indentation lisible |
| `ensure_ascii=False` | garde les accents |
| `sort_keys=True` | clés triées |
| `default=str` | convertit les types non sérialisables |

- Les clés JSON sont **toujours des chaînes** : `{1: "a"}` devient `{"1": "a"}`.
- `set`, `datetime`, `Decimal` ne sont pas sérialisables : `TypeError`.
- `json.loads("{bad}")` lève `JSONDecodeError`, sous-classe de `ValueError`.
- JSON accepte les scalaires à la racine : `json.loads("1")` vaut `1`.

## CSV

```python
import csv

with open(path, newline="", encoding="utf-8") as f:
    rows = list(csv.reader(f))              # listes de str

with open(path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))          # dicts, en-têtes = première ligne

with open(path, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f, delimiter=";")
    writer.writerow(["date", "temp"])
    writer.writerows(rows)
```

Tout ce qui sort de `csv` est une **chaîne** : `int(row[0])`, `float(row[1])`.
`DictReader` garde les chaînes aussi. Pour les écritures, `newline=""` évite les
lignes vides sous Windows.

## `datetime`

```python
from datetime import date, datetime, timedelta, timezone

date(2024, 7, 1)                       # 2024-07-01
date.fromisoformat("2024-07-01")
datetime.fromisoformat("2024-07-01 14:30:00")
datetime.strptime("01/07/2024", "%d/%m/%Y")
datetime.now()                         # naïf, heure locale
datetime.now(timezone.utc)             # conscient du fuseau
d.strftime("%Y-%m-%d")                 # formatage
d.isoformat()
(d2 - d1).days                         # timedelta -> jours
d + timedelta(days=7, hours=2)
d.weekday()                            # lundi = 0
d.isoweekday()                         # lundi = 1
d.replace(day=1)                       # copie modifiée
```

| Directive | Sens |
|---|---|
| `%Y` `%m` `%d` | année, mois, jour |
| `%H` `%M` `%S` | heure, minute, seconde |
| `%d/%m/%Y` | format français |
| `%a` `%b` | jour et mois abrégés |
| `%j` | jour de l'année |
| `%z` `%Z` | fuseau |

`date(2024, 2, 30)` lève `ValueError` : la validation calendaire est faite à la
construction. La soustraction de deux `date` donne un `timedelta` ; `.days` en
fait un entier.

## Expressions régulières

```python
import re

re.match(r"\d+", "123abc")       # match au DÉBUT
re.search(r"\d+", "abc123")      # n'importe où
re.fullmatch(r"\d+", "123")      # toute la chaîne
re.findall(r"\d", "a1b2")        # ['1', '2']
re.findall(r"(\d)(\d)", "1234")  # [('1', '2'), ('3', '4')]
re.sub(r"\s+", " ", text)
re.split(r"[,;]", "a,b;c")       # ['a', 'b', 'c']
re.compile(r"\d+", re.IGNORECASE)
```

| Motif | Sens |
|---|---|
| `\d` `\w` `\s` | chiffre, mot, espace |
| `.` | tout sauf le saut de ligne |
| `*` `+` `?` | 0+, 1+, 0 ou 1 |
| `{2,4}` | entre 2 et 4 |
| `[abc]` `[^abc]` | classe, négation |
| `^` `$` | début, fin de chaîne (ou de ligne avec `MULTILINE`) |
| `(...)` | groupe capturant |
| `(?:...)` | groupe non capturant |
| `\|` | alternative |

**Pièges** : `$` correspond aussi **avant un `\n` final** ; `\Z` est strict.
`re.match` n'ancre qu'au début, pas à la fin. `str.split` ne comprend pas les
regex. Toujours utiliser des chaînes brutes (`r"\d+"`).

```python
m = re.search(r"(\d{4})-(\d{2})", "2024-07")
m.group(0)     # '2024-07'
m.group(1)     # '2024'
m.groups()     # ('2024', '07')
```

## Lire et écrire du texte : la checklist

1. `encoding="utf-8"` partout.
2. `newline=""` pour le CSV.
3. `rstrip("\r\n")` sur les lignes lues.
4. Ignorer les lignes vides : `if not line.strip(): continue`.
5. Convertir explicitement : `int`, `float`, `datetime.strptime`.
6. Gérer les manquants : `None`, `NaN`, `-999`.
7. Refermer via `with`.
8. Écrire sans index parasite : `to_csv(index=False)`.
