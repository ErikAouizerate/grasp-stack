# Écritures et transactions

Lire, c'est choisir un queryset. Écrire, c'est choisir *quelle porte* : `save()`,
`QuerySet.update()`, `bulk_create()` et `get_or_create()` ne passent pas par le
même code, donc n'appellent ni les mêmes signaux ni les mêmes champs.

## Les portes d'écriture

| Écriture | `save()` | Signaux | `auto_now` | Requêtes |
|---|---|---|---|---|
| `obj.save()` | oui | oui | oui | 1 `UPDATE` de toutes les colonnes |
| `Model.objects.create(...)` | oui | oui | oui | 1 `INSERT` |
| `qs.update(...)` | non | non | non | 1 `UPDATE` |
| `bulk_create([...])` | non | non | partiel | 1 `INSERT` par lot |
| `get_or_create` | oui | oui | oui | 1 `SELECT` + 0 ou 1 `INSERT` |
| `update_or_create` | oui | oui | oui | 1 `SELECT` + 1 `UPDATE` |

`save()` ne compare rien : il réécrit toutes les colonnes. Sur une table large ou
avec un trigger, c'est `save(update_fields=['pages'])`.

```python
book.save()                                   # UPDATE toutes les colonnes
book.save(update_fields=['pages'])            # UPDATE pages seulement
Book.objects.filter(pk=1).update(pages=10)    # UPDATE direct, sans signaux
Book.objects.bulk_create([...])               # un INSERT par lot, sans save()
```

## Les agrégats ne sont pas des `Decimal`

```python
Book.objects.aggregate(total=Sum('price'))['total']
# sqlite: Decimal('58.4000000000000')
```

sqlite n'a pas de type décimal : la somme passe par un flottant, que Django
reconvertit. Un montant s'écrit donc `total.quantize(Decimal('0.01'))` avant
d'être affiché ou enregistré.

## Transactions

```python
from django.db import transaction

with transaction.atomic():
    order = Order.objects.create(...)
    Line.objects.bulk_create([...])
```

Une exception qui sort du bloc annule tout. Une erreur SQL **attrapée à
l'intérieur** du bloc casse la transaction : la requête suivante lève
`TransactionManagementError`.

```python
with transaction.atomic():
    try:
        Tag.objects.create(name='sf')     # IntegrityError
    except IntegrityError:
        pass
    Book.objects.count()                  # TransactionManagementError
```

La sortie propre est un `atomic()` imbriqué, qui crée un point de reprise :

```python
with transaction.atomic():
    try:
        with transaction.atomic():        # savepoint
            Tag.objects.create(name='sf')
    except IntegrityError:
        pass
    Book.objects.count()                  # 6
```

## Concurrence

```python
Book.objects.filter(pk=1).update(pages=F('pages') + 10)   # atomique en base
Book.objects.select_for_update().get(pk=1)                # verrou de ligne
```

`F` fait l'arithmétique côté SQL : deux écritures concurrentes s'additionnent au
lieu de s'écraser. `select_for_update` exige une transaction, et **sqlite
l'ignore** : il n'y a pas de verrou de ligne dans ce moteur.

## Suppression

```python
book.delete()      # (2, {'shop.Book_tags': 1, 'shop.Book': 1})
```

Le premier nombre est le total des lignes supprimées, le dict détaille par
table — la ligne de jointure many-to-many compte, donc deux lignes pour un livre
qui porte un tag. Un `Book.objects.all().delete()` ne passe pas par
`Model.delete()` sur chaque objet, mais il émet bien `pre_delete` et
`post_delete` pour les objets qu'il a récupérés.
