import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Tu ajoutes un champ au modèle, tu lances `makemigrations` seul, puis `Book.objects.create(...)`. Que se passe-t-il ?',
			en: 'You add a field to the model, run `makemigrations` alone, then `Book.objects.create(...)`. What happens?'
		},
		[
			{ fr: '`OperationalError` : la colonne n’existe pas encore en base', en: '`OperationalError`: the column does not exist in the database yet' },
			{ fr: 'La ligne est écrite sans le nouveau champ', en: 'The row is written without the new field' },
			{ fr: 'Django crée la colonne à la volée', en: 'Django creates the column on the fly' },
			{ fr: '`makemigrations` applique aussi la migration', en: '`makemigrations` also applies the migration' }
		],
		0,
		{
			fr: '`makemigrations` écrit un fichier Python ; `migrate` exécute le SQL. Entre les deux, le modèle et la base ne parlent plus du même schéma.',
			en: '`makemigrations` writes a Python file; `migrate` runs the SQL. In between, the model and the database no longer describe the same schema.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une migration déjà appliquée contient un `RunPython` faux. Tu corriges le fichier et tu relances `migrate`. Que se passe-t-il ?',
			en: 'An already-applied migration holds a wrong `RunPython`. You fix the file and run `migrate` again. What happens?'
		},
		[
			{ fr: 'Rien : une migration appliquée n’est jamais rejouée', en: 'Nothing: an applied migration is never replayed' },
			{ fr: 'Le `RunPython` corrigé tourne à nouveau', en: 'The fixed `RunPython` runs again' },
			{ fr: 'Django compare les fichiers et rejoue la différence', en: 'Django compares the files and replays the difference' },
			{ fr: '`migrate` échoue : le fichier ne correspond plus', en: '`migrate` fails: the file no longer matches' }
		],
		0,
		{
			fr: 'Le nom de la migration est enregistré dans la table `django_migrations` : l’outil ne regarde pas le contenu, il vérifie qu’il a déjà coché cette ligne.',
			en: 'The migration name is recorded in `django_migrations`: the tool does not look at the content, it checks that this row is already ticked.'
		}
	),
	q(
		'moyen',
		{
			fr: '`migrate app 0002` alors que `0003` est appliquée : que fait la commande ?',
			en: '`migrate app 0002` while `0003` is applied: what does the command do?'
		},
		[
			{ fr: 'Elle désapplique `0003` par son `reverse`, puis s’arrête', en: 'It unapplies `0003` through its `reverse`, then stops' },
			{ fr: 'Elle rejoue `0001` et `0002`', en: 'It replays `0001` and `0002`' },
			{ fr: 'Elle échoue : on ne revient pas en arrière', en: 'It fails: there is no going back' },
			{ fr: 'Elle marque `0002` comme la seule appliquée, sans SQL', en: 'It marks `0002` as the only applied one, without SQL' }
		],
		0,
		{
			fr: 'Une cible nommée est un point d’arrivée : migrations plus récentes exécutées à l’envers, et un `reverse` absent (`RunPython.noop` non fourni) bloque la commande.',
			en: 'A named target is a destination: later migrations run backwards, and a missing `reverse` (no `RunPython.noop`) blocks the command.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Quel est l’effet de `migrate --fake app 0002` ?',
			en: 'What does `migrate --fake app 0002` do?'
		},
		[
			{ fr: 'Il coche la migration sans exécuter son SQL', en: 'It ticks the migration without running its SQL' },
			{ fr: 'Il exécute le SQL sans le cocher', en: 'It runs the SQL without ticking it' },
			{ fr: 'Il annule les effets de `0002`', en: 'It undoes the effects of `0002`' },
			{ fr: 'Il ignore les dépendances des autres apps', en: 'It ignores the other apps’ dependencies' }
		],
		0,
		{
			fr: '`--fake` ment sur l’état : utile quand le schéma a été créé à la main, dangereux dès que la base et le fichier divergent pour de vrai.',
			en: '`--fake` lies about the state: useful when the schema was built by hand, dangerous as soon as the database and the file really diverge.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une `AddField` sur un champ `null=False` sans `default` : que demande `makemigrations` ?',
			en: 'An `AddField` on a `null=False` field without a `default`: what does `makemigrations` ask for?'
		},
		[
			{ fr: 'Une valeur unique pour remplir les lignes existantes', en: 'A single value to fill the existing rows' },
			{ fr: 'Rien : la colonne est ajoutée vide', en: 'Nothing: the column is added empty' },
			{ fr: 'Un `RunPython` à écrire à la main', en: 'A `RunPython` you have to write' },
			{ fr: 'Rien, mais `migrate` échoue plus tard', en: 'Nothing, but `migrate` fails later' }
		],
		0,
		{
			fr: 'Le SQL doit remplir une colonne `NOT NULL` : Django demande une valeur ponctuelle, l’écrit dans la migration, et le `default` du modèle ne sert qu’aux nouveaux objets.',
			en: 'The SQL has to fill a `NOT NULL` column: Django asks for a one-off value, writes it into the migration, and the model’s `default` only serves new objects.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle commande affiche le SQL qu’une migration va exécuter, sans rien appliquer ?',
			en: 'Which command prints the SQL a migration will run, without applying anything?'
		},
		['sqlmigrate app 0002', 'showmigrations app', 'makemigrations --dry-run', 'migrate --plan'],
		0,
		{
			fr: '`sqlmigrate` traduit les opérations en SQL pour la base configurée ; `--plan` liste l’ordre, `--dry-run` liste les fichiers, `showmigrations` liste les cases cochées.',
			en: '`sqlmigrate` turns the operations into SQL for the configured database; `--plan` lists the order, `--dry-run` lists the files, `showmigrations` lists the ticked boxes.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une migration `RunPython` sert à migrer des données. Que faut-il fournir en plus de la fonction aller ?',
			en: 'A `RunPython` migration migrates data. What must be provided besides the forward function?'
		},
		[
			{ fr: 'Un `reverse_code`, sinon la migration n’est pas réversible', en: 'A `reverse_code`, otherwise the migration is not reversible' },
			{ fr: 'Rien, Django inverse la fonction', en: 'Nothing, Django inverts the function' },
			{ fr: 'Un `atomic = False`', en: 'An `atomic = False`' },
			{ fr: 'Un index sur la table visée', en: 'An index on the target table' }
		],
		0,
		{
			fr: 'Sans `reverse_code` (ou `migrations.RunPython.noop`), la migration est marquée irréversible et `migrate app 0001` refuse de revenir en arrière.',
			en: 'Without `reverse_code` (or `migrations.RunPython.noop`), the migration is marked irreversible and `migrate app 0001` refuses to go back.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Tu renommes un champ dans le modèle, puis `makemigrations`. Que produit Django par défaut ?',
			en: 'You rename a field in the model, then run `makemigrations`. What does Django produce by default?'
		},
		[
			{ fr: 'Rien sans réponse : il demande si c’est un renommage ou une suppression', en: 'Nothing without an answer: it asks whether this is a rename or a deletion' },
			{ fr: 'Un `RenameField` silencieux', en: 'A silent `RenameField`' },
			{ fr: '`RemoveField` puis `AddField`, sans rien demander', en: '`RemoveField` then `AddField`, without asking' },
			{ fr: 'Une erreur : le renommage est interdit', en: 'An error: renaming is forbidden' }
		],
		0,
		{
			fr: 'Un champ renommé est indiscernable d’un champ remplacé : Django pose la question, et répondre « non » produit une perte de données.',
			en: 'A renamed field is indistinguishable from a replaced one: Django asks, and answering “no” loses the data.'
		}
	),
	q(
		'facile',
		{
			fr: '`python manage.py migrate` sans argument : quelles migrations applique-t-il ?',
			en: '`python manage.py migrate` without an argument: which migrations does it apply?'
		},
		[
			{ fr: 'Toutes celles qui ne sont pas encore cochées, toutes apps confondues', en: 'Every migration not yet ticked, across all apps' },
			{ fr: 'Celles de l’app du dernier `makemigrations`', en: 'Those of the app from the last `makemigrations`' },
			{ fr: 'Celles listées dans `INSTALLED_APPS`, une app par commande', en: 'Those listed in `INSTALLED_APPS`, one app per command' },
			{ fr: 'Aucune : il faut nommer l’app', en: 'None: the app must be named' }
		],
		0,
		{
			fr: '`migrate` parcourt le graphe entier de toutes les apps installées : c’est ce qui applique aussi les migrations des apps de `django.contrib`.',
			en: '`migrate` walks the whole graph of every installed app: that is how the migrations of `django.contrib` apps get applied too.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une app n’a aucun dossier `migrations/`. Comment créer ses tables ?',
			en: 'An app has no `migrations/` folder. How do you create its tables?'
		},
		[
			{ fr: '`migrate --run-syncdb`, qui lit les modèles directement', en: '`migrate --run-syncdb`, which reads the models directly' },
			{ fr: '`migrate` : les apps sans migrations sont ignorées', en: '`migrate`: apps without migrations are skipped' },
			{ fr: '`makemigrations` crée le dossier puis applique', en: '`makemigrations` creates the folder then applies' },
			{ fr: 'Rien à faire : sqlite crée les tables à la première requête', en: 'Nothing: sqlite creates the tables on the first query' }
		],
		0,
		{
			fr: '`--run-syncdb` est ce que la base de test utilise pour les apps sans migrations : les tables sont créées depuis `_meta`, sans aucune migration.',
			en: '`--run-syncdb` is what the test database uses for apps without migrations: tables are created from `_meta`, with no migration at all.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux migrations du même dossier : `0002_b.py` dépend de `0001_a.py`, et `0003_c.py` déclare `dependencies = [(\'other\', \'0005_x\')]`. Dans quel ordre `migrate` les exécute-t-il ?',
			en: 'Two migrations in the same folder: `0002_b.py` depends on `0001_a.py`, and `0003_c.py` declares `dependencies = [(\'other\', \'0005_x\')]`. In what order does `migrate` run them?'
		},
		[
			{ fr: 'Selon le graphe de dépendances, pas selon le nom des fichiers', en: 'By the dependency graph, not by file name' },
			{ fr: 'Toujours `0001`, `0002`, `0003`', en: 'Always `0001`, `0002`, `0003`' },
			{ fr: 'Alphabétique, puis par app', en: 'Alphabetically, then by app' },
			{ fr: 'Dans l’ordre de `INSTALLED_APPS`', en: 'In `INSTALLED_APPS` order' }
		],
		0,
		{
			fr: 'Le nom donne un ordre indicatif dans une app : ce qui décide, c’est le graphe `dependencies`, y compris quand la dépendance traverse les apps.',
			en: 'The name gives an indicative order inside an app: what decides is the `dependencies` graph, including when the dependency crosses apps.'
		}
	),
	q(
		'moyen',
		{
			fr: 'La table de test est construite pour chaque exécution. À partir de quoi ?',
			en: 'The test database is built on every run. From what?'
		},
		[
			{ fr: 'Des migrations, pas de ton fichier sqlite de développement', en: 'From the migrations, not from your development sqlite file' },
			{ fr: 'D’une copie de ta base de développement', en: 'From a copy of your development database' },
			{ fr: 'Des modèles, sans passer par les migrations', en: 'From the models, bypassing the migrations' },
			{ fr: 'D’un dump livré avec `manage.py test`', en: 'From a dump shipped with `manage.py test`' }
		],
		0,
		{
			fr: '`test` rejoue toutes les migrations sur une base vide : une migration manquante casse les tests alors que le serveur de dev, lui, marche encore.',
			en: '`test` replays every migration on an empty database: a missing migration breaks the tests while the dev server still works.'
		}
	)
];
