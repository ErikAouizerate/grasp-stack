# QuerySet et paresse

Un `QuerySet` est une requête décrite, pas exécutée. Tout le reste en découle :
ce qui déclenche le SQL, ce qui se met en cache, et pourquoi une boucle anodine
envoie trente requêtes.

## Ce qui évalue, ce qui n'évalue pas

| Écriture | Requête ? |
|---|---|
| `Book.objects.all()` | non, l'objet est construit |
| `Book.objects.filter(...)` | non, un nouveau queryset |
| `list(qs)`, `for x in qs` | oui, toutes les lignes |
| `len(qs)` | oui, toutes les lignes, puis comptées en Python |
| `qs.count()` | oui, un `SELECT COUNT(*)` |
| `qs.exists()` | oui, un `SELECT 1 … LIMIT 1` |
| `if qs:` | oui, tout le queryset |
| `qs[0]`, `qs[:3]` | oui, borné par `LIMIT`/`OFFSET` |
| `print(qs)`, f-string | oui : `repr` évalue |

```python
qs = Book.objects.all()          # rien
qs = qs.filter(pages__gt=300)    # rien, et qs d'origine intact
if qs:                            # une requête, toutes les lignes
    qs.exists()                   # encore une requête, mais une seule ligne
```

## Le cache vit sur l'objet

```python
qs = Book.objects.all()
list(qs)        # 1 requête, résultat mis en cache
len(qs)         # 0 requête : le cache répond
Book.objects.create(...)
list(qs)        # toujours la photo d'avant
```

Un queryset réutilisé longtemps après son évaluation rend une photo. Pour
l'état courant, il faut un nouveau queryset — c'est la source la plus fréquente
des listes périmées dans une vue.

`count()` ne lit jamais le cache : il repart en base pour un chiffre à jour.

## Découper et ordonner

```python
Book.objects.order_by('-published_on')[:3]     # LIMIT 3, tri en base
Book.objects.all()[5]                          # LIMIT 1 OFFSET 5
Book.objects.all()[-1]                         # TypeError : ordre inverse non supporté
Book.objects.all()[:3].filter(in_print=True)   # TypeError : slice déjà pris
Book.objects.order_by()                        # annule le Meta.ordering
```

Une fois découpé, un queryset est figé : on filtre d'abord, on découpe ensuite.

## Colonnes au lieu d'objets

```python
Book.objects.values('title', 'pages')      # [{'title': …, 'pages': …}, …]
Book.objects.values_list('title', flat=True)  # ['…', '…']
Book.objects.only('title')                 # objets partiels, accès aux autres = requête
```

`values()` évite d'instancier les modèles et ne remonte que les colonnes
demandées : c'est le choix par défaut pour un tableau ou une réponse JSON.

## Mesurer

```python
from django.test.utils import CaptureQueriesContext

with CaptureQueriesContext(connection) as captured:
    list(Book.objects.all())
len(captured.captured_queries)   # 1
```

Le nombre de requêtes est la seule mesure honnête d'une vue : un `len(qs)` dans
une boucle se voit tout de suite, une paresse oubliée ne se voit pas.
