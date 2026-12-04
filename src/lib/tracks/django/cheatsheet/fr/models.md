# Modèles et champs

Un modèle est une classe qui décrit une table, ses colonnes et ses règles. Le
cadre en déduit le SQL, mais presque rien de ce qu'il en déduit n'est une
contrainte : le modèle décrit ce que Django sait, pas ce que sqlite applique.

## Le modèle de travail

```python
class Book(models.Model):
    title = models.CharField(max_length=120)
    pages = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    published_on = models.DateField()
    in_print = models.BooleanField(default=True)
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')

    class Meta:
        ordering = ['title']

    def __str__(self):
        return self.title
```

| Pièce | Ce qu'elle fait | Ce qu'elle ne fait pas |
|---|---|---|
| `CharField(max_length=…)` | une colonne texte, une longueur connue de Django | pas de `VARCHAR(n)` en sqlite : rien n'est tronqué |
| `null=True` | autorise `NULL` en base | ne valide rien dans les formulaires |
| `blank=True` | autorise la valeur vide dans un formulaire | n'autorise pas `NULL` en base |
| `default=…` | une valeur quand le champ est omis | n'est pas une colonne `DEFAULT` côté SQL |
| `unique=True` | un index unique en base | pas une validation : l'erreur est `IntegrityError` |
| `Meta.ordering` | un `ORDER BY` ajouté à chaque requête | pas un ordre de stockage |
| `__str__` | la représentation lisible (admin, shell) | rien d'autre : `repr()` n'en dépend pas |

## La validation n'est pas automatique

`save()` et `create()` écrivent. Ils n'appellent jamais `full_clean()` : un
`CharField(blank=False)` vide part en base sans un mot.

```python
Book.objects.create(title='', pages=-3)   # accepté : la base ne juge pas
book.full_clean()                          # ValidationError, ici seulement
```

Les exceptions attendues sont donc en base, pas en Python : `IntegrityError`
pour une contrainte que sqlite applique (`NOT NULL`, `UNIQUE`), rien du tout
pour les longueurs et les `choices`.

## `null` et le vide

Deux vides différents, et les confondre coûte une requête fausse :

```python
title = models.CharField(max_length=120, blank=True)      # '' en base
birth_year = models.IntegerField(null=True, blank=True)   # NULL en base
```

`filter(title__isnull=True)` ne trouve jamais un `CharField` : la valeur est
`''`, pas `NULL`. Sur un champ texte, `null=True` crée deux vides qui ne se
comparent pas comme on croit.

## Valeurs par défaut

`default=[]` est évalué une fois, à l'import : tous les objets qui n'ont pas de
valeur partagent la même liste. Une valeur mutable s'écrit toujours en fonction.

```python
tags = models.JSONField(default=list)     # correct
tags = models.JSONField(default=[])       # une liste pour tout le monde
```

`auto_now=True` et `auto_now_add=True` sont posés par `pre_save`, donc par
`save()` **et** par `bulk_create()`. Ce sont `QuerySet.update()` et
`bulk_update()` qui écrivent le SQL eux-mêmes : la colonne garde son ancienne
valeur, sans erreur.

```python
book.save()                                  # updated_at bouge
Book.objects.filter(pk=1).update(pages=10)   # updated_at ne bouge pas
```

## Le type d'un champ est le type de la valeur

L'ORM ne rend pas de chaînes : il rend le type du champ, et `repr()` le montre.

| Champ | Valeur rendue | `repr()` |
|---|---|---|
| `IntegerField` | `int` | `224` |
| `DecimalField` | `Decimal` | `Decimal('9.50')` |
| `DateField` | `date` | `datetime.date(1972, 11, 1)` |
| `DateTimeField` (`USE_TZ`) | `datetime` UTC | `datetime.datetime(2024, 5, 1, 12, 0, tzinfo=datetime.timezone.utc)` |
| `BooleanField` | `bool` | `True` |

Un `price == 9.5` est faux avec un `Decimal('9.50')` — il faut
`Decimal('9.50')`, ou `str(price)` si le but est d'afficher.

## Ordre

`Meta.ordering` s'applique à **toute** requête sur le modèle, y compris un
`Book.objects.all()` nu, et se paie d'un tri. `order_by()` le remplace,
`order_by()` sans argument l'annule.

```python
Book.objects.all()            # ORDER BY title
Book.objects.order_by('-pk')  # ORDER BY id DESC
Book.objects.order_by()       # aucun ORDER BY : l'ordre devient celui du moteur
```

Sans `Meta.ordering` et sans `order_by()`, l'ordre n'est pas garanti : sqlite
rend souvent l'ordre d'insertion, ce qui n'est pas une promesse.

## Identité

Chaque modèle a une clé primaire. Par défaut Django ajoute un champ `id`
(`AutoField`), et `pk` est un alias qui pointe toujours sur la clé primaire,
quel que soit son nom.

```python
Book.objects.get(pk=2)   # équivaut à get(id=2) ici
Book._meta.pk.name       # 'id'
```
