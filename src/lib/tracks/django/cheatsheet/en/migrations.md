# Migrations

A migration is a Python file describing a schema change. Django writes it from
the difference between your models and the migration history, then runs it as
SQL. The two steps are separate, and that is where the traps live.

## The cycle

```bash
python manage.py makemigrations app    # writes 0002_….py, runs nothing
python manage.py migrate               # runs the SQL of unapplied migrations
python manage.py showmigrations app    # [X] applied, [ ] pending
python manage.py sqlmigrate app 0002   # the planned SQL, without running it
```

| Command | What it touches |
|---|---|
| `makemigrations` | the files, never the database |
| `migrate` | the database and the `django_migrations` table |
| `showmigrations` | nothing, it reads |
| `sqlmigrate` | nothing, it prints the SQL for the configured database |

A modified model with no migration leaves code and database disagreeing: the
first query touching the missing column raises `OperationalError`.

## What is recorded is the name

`migrate` ticks a row in `django_migrations`: it never re-reads the content of an
applied file. Fixing an applied migration replays nothing; you need a new one.

```bash
python manage.py migrate app 0001   # goes back: 0002 is unapplied
python manage.py migrate app 0002   # goes up to 0002
```

A target is a destination: later migrations run backwards, so their `reverse`
has to exist.

## Writing a migration by hand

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

Two rules: `apps.get_model` rather than importing the model (the model’s state
changes as migrations go by), and always a `reverse`, even empty
(`migrations.RunPython.noop`), otherwise the migration is irreversible.

## The operations that cost

| Operation | What to know |
|---|---|
| `AddField` with `null=False` | `makemigrations` asks for one value for the existing rows |
| `RenameField` | confirm it by hand: a rename looks like a removal plus an addition, hence like data loss |
| `RemoveField` | the column goes, the data with it |
| `AlterField` | often a full `ALTER TABLE` depending on the engine |
| `RunPython` | runs Python inside the migration: keep it idempotent |

## The graph, not the names

Execution order follows the declared `dependencies`, across apps included. The
numeric prefix gives an indicative order inside one app, nothing more.

```python
class Migration(migrations.Migration):
    dependencies = [
        ('shop', '0001_initial'),
        ('auth', '0012_alter_user_first_name_max_length'),
    ]
```

## Faking is knowing what you do

```bash
python manage.py migrate --fake app 0002        # ticks without running
python manage.py migrate --fake-initial         # tolerates tables already there
python manage.py migrate --plan                 # the planned order
```

`--fake` is for a database built by hand that already has the right schema. Used
to dodge an error, it leaves a database nobody knows the state of.

## What the test database reveals

`manage.py test` replays **every** migration on an empty database: a forgotten
migration breaks the tests while the development server still works. That is the
check that matters, and it is automatic.

For an app with no `migrations/` folder, `migrate --run-syncdb` creates the
tables from the models — the same mechanism the test database uses for those
apps.
