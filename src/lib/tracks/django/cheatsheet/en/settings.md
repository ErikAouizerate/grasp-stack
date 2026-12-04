# Settings and apps

Settings are a Python module read once at startup. Three things in it decide the
behaviour of everything else: the installed apps, `DEBUG`, and time zones.

## The app list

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

An app declares its dependencies in its `AppConfig`: `admin` requires
`contenttypes` and `auth`, and the system checks say so at startup (`admin.E401`,
`admin.E405`). The models of an app missing from this list do not exist for the
ORM.

```python
class ShopConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "shop"
    verbose_name = "Bookshop"
```

## `DEBUG`

| Behaviour | `DEBUG = True` | `DEBUG = False` |
|---|---|---|
| detailed error pages | yes | no (500.html) |
| static files served by Django | yes | no (the web server) |
| empty `ALLOWED_HOSTS` | tolerates `localhost`, `127.0.0.1`, `[::1]` | refuses everything |
| SQL queries kept in memory | yes, `connection.queries` | no |

A `DEBUG=True` in production exposes the code, the settings and the queries.

## Time zones

```python
USE_TZ = True
TIME_ZONE = "Europe/Paris"
```

| Setting | Role |
|---|---|
| `USE_TZ=True` | stores UTC, aware `datetime`s |
| `TIME_ZONE` | displayed hour, and the one forms use |
| `timezone.now()` | the current instant, aware |
| `timezone.localdate()` | the project’s local date |
| `date.today()` | the server’s date, with no zone |

With `USE_TZ=True`, saving a naive `datetime` produces a `RuntimeWarning`: the
value carries no zone, so it is not local midnight.

## What is read, what is protected

```python
from django.conf import settings

settings.DEBUG                              # AttributeError when missing from the module
getattr(settings, "MY_SETTING", False)      # safe read of an optional setting
```

`settings` has no `.get()`: an optional setting is read with `getattr` and a
default.

| Setting | What it protects |
|---|---|
| `SECRET_KEY` | signatures of sessions and tokens |
| `ALLOWED_HOSTS` | the `Host` header, hence DNS rebinding |
| `AUTH_USER_MODEL` | the user model, to fix **before** the first migration |
| `STATIC_ROOT` | the target of `collectstatic` in production |
| `DEFAULT_AUTO_FIELD` | the implicit key type (otherwise `models.W042`) |

```bash
python manage.py check --deploy   # the production checks
```

## Outside `manage.py`

```python
import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "project.settings")

import django

django.setup()

from shop.models import Book
```

`django.setup()` fills the app registry: without it, importing a model raises
`AppRegistryNotReady`.

## Tests

```python
from django.test import TestCase, override_settings


@override_settings(LANGUAGE_CODE="en")
class EnglishTest(TestCase):
    ...
```

`override_settings` saves then restores the values, and emits `setting_changed`
so the relevant caches clear.
