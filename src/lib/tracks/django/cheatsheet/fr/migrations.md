# Migrations

Une migration est un fichier Python qui décrit un changement de schéma. Django
l'écrit à partir de la différence entre tes modèles et l'historique des
migrations, puis l'exécute en SQL. Les deux étapes sont séparées, et c'est là
que vivent les pièges.

## Le cycle

```bash
python manage.py makemigrations app    # écrit 0002_….py, n'exécute rien
python manage.py migrate               # exécute le SQL des migrations non appliquées
python manage.py showmigrations app    # [X] appliquée, [ ] en attente
python manage.py sqlmigrate app 0002   # le SQL prévu, sans l'exécuter
```

| Commande | Ce qu'elle touche |
|---|---|
| `makemigrations` | les fichiers, jamais la base |
| `migrate` | la base et la table `django_migrations` |
| `showmigrations` | rien, elle lit |
| `sqlmigrate` | rien, elle affiche le SQL pour la base configurée |

Un modèle modifié sans migration laisse le code et la base en désaccord : la
première requête qui touche la colonne manquante lève `OperationalError`.

## Ce qui est enregistré, c'est le nom

`migrate` coche une ligne dans `django_migrations` : il ne relit jamais le
contenu d'un fichier déjà appliqué. Corriger une migration appliquée ne rejoue
rien ; il faut une nouvelle migration.

```bash
python manage.py migrate app 0001   # revient en arrière : 0002 est désappliquée
python manage.py migrate app 0002   # remonte jusqu'à 0002
```

Une cible est un point d'arrivée : les migrations plus récentes sont exécutées à
l'envers, donc leur `reverse` doit exister.

## Écrire une migration à la main

```python
from django.db import migrations


def forwards(apps, schema_editor):
    Book = apps.get_model('shop', 'Book')
    Book.objects.filter(pages=0).update(pages=1)


def backwards(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [('shop', '0001_initial')]
    operations = [migrations.RunPython(forwards, backwards)]
```

Deux règles : `apps.get_model` plutôt qu'un import du modèle (l'état du modèle
change au fil des migrations), et un `reverse` toujours fourni, même vide
(`migrations.RunPython.noop`), sinon la migration est irréversible.

## Les opérations qui coûtent

| Opération | Ce qu'il faut savoir |
|---|---|
| `AddField` avec `null=False` | `makemigrations` demande une valeur unique pour les lignes existantes |
| `RenameField` | à confirmer à la main : un renommage ressemble à une suppression + un ajout, donc à une perte de données |
| `RemoveField` | la colonne disparaît, les données avec |
| `AlterField` | souvent un `ALTER TABLE` complet selon le moteur |
| `RunPython` | exécute du Python dans la migration : à garder idempotent |

## Le graphe, pas les noms

L'ordre d'exécution suit les `dependencies` déclarées, y compris entre apps. Le
préfixe numérique donne un ordre indicatif à l'intérieur d'une app, rien de plus.

```python
class Migration(migrations.Migration):
    dependencies = [
        ('shop', '0001_initial'),
        ('auth', '0012_alter_user_first_name_max_length'),
    ]
```

## Faker, c'est savoir ce qu'on fait

```bash
python manage.py migrate --fake app 0002        # coche sans exécuter
python manage.py migrate --fake-initial         # tolère des tables déjà là
python manage.py migrate --plan                 # l'ordre prévu
```

`--fake` sert quand la base a été créée à la main et qu'elle est déjà au bon
schéma. Utilisé pour éviter une erreur, il laisse une base dont personne ne
connaît l'état.

## Ce que la base de test révèle

`manage.py test` rejoue **toutes** les migrations sur une base vide : une
migration oubliée casse les tests alors que le serveur de développement marche
encore. C'est le contrôle qui compte, et il est automatique.

Pour une app sans dossier `migrations/`, c'est `migrate --run-syncdb` qui crée
les tables depuis les modèles — le même mécanisme que la base de test utilise
pour ces apps.
