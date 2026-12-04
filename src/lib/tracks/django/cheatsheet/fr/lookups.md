# Filtres et lookups

Un lookup est un suffixe collé au nom du champ avec `__`. Sans lui, la valeur est
comparée telle quelle ; avec lui, c'est l'ORM qui décide de l'opérateur SQL.

## Les lookups qu'on écrit vraiment

| Écriture | SQL | Piège |
|---|---|---|
| `title__exact="x"` | `= 'x'` | la casse compte |
| `title__iexact="x"` | `LIKE 'x'` insensible | `i` = insensible à la casse |
| `title__contains="x"` | `LIKE '%x%'` | sqlite ignore la casse ASCII, PostgreSQL non |
| `title__icontains="x"` | `LIKE '%x%'` insensible | |
| `title__startswith="x"` | `LIKE 'x%'` | `endswith` pour l'autre bout |
| `pages__gt=300` | `> 300` | `gte`, `lt`, `lte` |
| `pk__in=[1, 2]` | `IN (1, 2)` | liste vide → aucun résultat, sans erreur |
| `birth_year__isnull=True` | `IS NULL` | `=None` est traduit pareil |

```python
Book.objects.filter(title__contains="nuit")      # sqlite : « NUIT » passe
Book.objects.filter(pk__in=[])                    # queryset vide
Book.objects.filter(published_on__range=(a, b))   # BETWEEN, bornes incluses
Book.objects.filter(published_on__year=1972)      # extrait l'année en SQL
```

`__contains` échappe lui-même les jokers `%` et `_` : la valeur est cherchée
littéralement, sans que l'appelant ait à s'en occuper.

## `exclude` n'est pas `filter`

```python
Book.objects.exclude(a=1, b=2)              # NOT (a AND b)
Book.objects.exclude(a=1).exclude(b=2)      # NOT a AND NOT b
Book.objects.filter(a=1).exclude(b=2)       # a AND NOT b
```

Les arguments d'un même `exclude` partagent une seule négation. C'est la
différence qui produit le plus de requêtes fausses dans une revue de code.

## `Q` pour composer

```python
from django.db.models import Q

Book.objects.filter(Q(pages__lt=250) | Q(in_print=False))
Book.objects.filter(~Q(tags__name="sf"))
Book.objects.filter(Q(a=1) & Q(b=2) | Q(c=3))   # (a ET b) OU c
```

`&` lie plus fort que `|`, comme en Python : une intention différente s'écrit
avec des parenthèses.

Deux conditions sur **la même** relation dans un seul `filter` partagent une
jointure, donc ne peuvent pas être satisfaites par deux lignes différentes :

```python
Book.objects.filter(tags__name="sf", tags__name__startswith="class")         # []
Book.objects.filter(tags__name="sf").filter(tags__name__startswith="class")  # 1 livre
```

## `F` pour comparer deux colonnes

```python
from django.db.models import F

Book.objects.filter(price__gt=F("pages") / 100)
Book.objects.update(pages=F("pages") + 10)
```

`F` désigne une colonne dans l'expression : le calcul se fait en base, sans
aller-retour et sans écraser une valeur lue avant.

## Les exceptions de `get`

| Appel | Sur zéro ligne | Sur plusieurs |
|---|---|---|
| `get(pk=1)` | `Book.DoesNotExist` | `Book.MultipleObjectsReturned` |
| `filter(...).first()` | `None` | la première |
| `get_object_or_404` | `Http404` | `MultipleObjectsReturned` |
| `qs[0]` | `IndexError` | la première |

`get()` suppose l'unicité : sur un champ non unique, il faut `filter` et un
choix explicite.
