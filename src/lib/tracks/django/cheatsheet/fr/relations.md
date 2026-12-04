# Relations

Django connaît trois relations : la clé étrangère (`ForeignKey`), le un-à-un
(`OneToOneField`) et le many-to-many (`ManyToManyField`). Chacune a deux côtés,
et ce sont les deux qui piègent : le côté qui porte la colonne, et le côté qui
n'en porte pas.

## Les deux côtés

```python
class Book(models.Model):
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')


Book.objects.get(pk=1).author        # l'objet, une requête au premier accès
Book.objects.get(pk=1).author_id     # la colonne, déjà chargée
author.books.all()                   # côté inverse, via related_name
```

| Écriture | Requête | Note |
|---|---|---|
| `book.author_id` | aucune | la valeur de la colonne |
| `book.author` | une, si pas chargée | objet complet |
| `book.author.name` | une de plus | |
| `author.books.all()` | une | sans `related_name` : `book_set` |

`related_name` remplace `book_set`, il ne s'y ajoute pas.

## `on_delete`

| Valeur | Effet |
|---|---|
| `CASCADE` | supprime les lignes qui pointent |
| `PROTECT` | lève `ProtectedError`, rien n'est supprimé |
| `SET_NULL` | met la clé à `NULL` (exige `null=True`) |
| `SET_DEFAULT` | met la valeur par défaut (exige un `default`) |
| `DO_NOTHING` | laisse la base casser la contrainte |

C'est une règle du modèle, appliquée par Django en Python : `TRUNCATE` ou un
`DELETE` écrit à la main ne la déclenchent pas.

## Many-to-many

```python
book.tags.add(sf, essai)      # ajoute, sans doublon (contrainte sur la paire)
book.tags.set([sf])           # aligne sur la liste : enlève les autres
book.tags.remove(essai)       # enlève une entrée
book.tags.all()               # une requête
book.tags.count()             # une requête aussi
```

`set()` remplace, `add()` complète. La table de jointure (`shop_book_tags`) est
créée par le champ, et son nom n'apparaît nulle part dans le code.

Filtrer depuis l'autre côté marche symétriquement :

```python
Book.objects.filter(tags__name="sf")        # jointure vers shop_tag
Tag.objects.filter(books__in_print=False)   # depuis le tag, avec distinct() si besoin
```

## N+1 : le coût des relations

```python
for book in Book.objects.all():
    print(book.author.name)      # 1 + N requêtes
```

Deux outils, deux cas :

| Relation | Outil | Requêtes |
|---|---|---|
| clé étrangère, un-à-un | `select_related('author')` | 1 jointure |
| many-to-many, inverse | `prefetch_related('tags')` | 2 requêtes |
| clé étrangère inverse | `prefetch_related('books')` | 2 requêtes |

`select_related` refuse un many-to-many (`FieldError`) : une jointure ne peut pas
rendre plusieurs lignes par objet sans dupliquer l'objet.

```python
Book.objects.select_related('author')            # 1 requête, auteur dans la ligne
Book.objects.prefetch_related('tags')            # 1 + 1, tags en mémoire
Book.objects.prefetch_related(Prefetch('tags', queryset=Tag.objects.filter(name='sf')))
```

Un prefetch se lit par `book.tags.all()`. `book.tags.filter(...)` repart en base :
pour filtrer dans le prefetch, il faut un objet `Prefetch` avec son queryset.

## Compter les requêtes

```python
from django.test.utils import CaptureQueriesContext

with CaptureQueriesContext(connection) as captured:
    [book.author.name for book in Book.objects.all()]
len(captured.captured_queries)    # 7 avec 6 livres, 1 avec select_related
```

Une vue qui parcourt une relation sans mesure est une vue qui fait du N+1.
