# Réglages et apps

Les réglages sont un module Python lu une fois au démarrage. Trois choses y
décident du comportement de tout le reste : les apps installées, `DEBUG`, et les
fuseaux.

## La liste des apps

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "shop",
]
```

Une app déclare ses dépendances dans son `AppConfig` : `admin` exige
`contenttypes` et `auth`, et les contrôles système le disent au démarrage
(`admin.E401`, `admin.E405`). Les modèles d'une app absente de cette liste
n'existent pas pour l'ORM.

```python
class ShopConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "shop"
    verbose_name = "Boutique"
```

## `DEBUG`

| Richesse | `DEBUG = True` | `DEBUG = False` |
|---|---|---|
| pages d'erreur détaillées | oui | non (500.html) |
| fichiers statiques servis par Django | oui | non (le serveur web) |
| `ALLOWED_HOSTS` vide | tolère `localhost`, `127.0.0.1`, `[::1]` | refuse tout |
| requêtes SQL gardées en mémoire | oui, `connection.queries` | non |

Un `DEBUG=True` en production expose le code, les réglages et les requêtes.

## Fuseaux

```python
USE_TZ = True
TIME_ZONE = "Europe/Paris"
```

| Réglage | Rôle |
|---|---|
| `USE_TZ=True` | stocke en UTC, `datetime` conscients |
| `TIME_ZONE` | heure d'affichage, et celle des formulaires |
| `timezone.now()` | l'instant courant, conscient |
| `timezone.localdate()` | la date locale du projet |
| `date.today()` | la date du serveur, sans fuseau |

Avec `USE_TZ=True`, enregistrer un `datetime` naïf produit un `RuntimeWarning` :
la valeur n'a pas de fuseau, ce n'est donc pas minuit local.

## Ce qui se lit et ce qui se protège

```python
from django.conf import settings

settings.DEBUG                              # AttributeError si absent du module
getattr(settings, "MON_REGLAGE", False)     # lecture sûre d'un réglage optionnel
```

`settings` n'a pas de `.get()` : un réglage optionnel se lit avec `getattr` et un
défaut.

| Réglage | Ce qu'il protège |
|---|---|
| `SECRET_KEY` | signatures des sessions et des jetons |
| `ALLOWED_HOSTS` | en-tête `Host`, donc le rebinding DNS |
| `AUTH_USER_MODEL` | modèle utilisateur, à fixer **avant** la première migration |
| `STATIC_ROOT` | cible de `collectstatic` en production |
| `DEFAULT_AUTO_FIELD` | type de clé implicite (sinon `models.W042`) |

```bash
python manage.py check --deploy   # les contrôles de production
```

## Hors de `manage.py`

```python
import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "projet.settings")

import django

django.setup()

from shop.models import Book
```

`django.setup()` remplit le registre des apps : sans lui, importer un modèle lève
`AppRegistryNotReady`.

## Tests

```python
from django.test import TestCase, override_settings


@override_settings(LANGUAGE_CODE="en")
class EnglishTest(TestCase):
    ...
```

`override_settings` sauvegarde puis restaure les valeurs, et émet
`setting_changed` pour que les caches concernés se vident.
