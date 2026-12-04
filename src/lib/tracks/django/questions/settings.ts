import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`DEBUG = True` et `ALLOWED_HOSTS = []` : quels hôtes le serveur de développement accepte-t-il ?',
			en: '`DEBUG = True` and `ALLOWED_HOSTS = []`: which hosts does the development server accept?'
		},
		[
			{ fr: '`localhost`, `127.0.0.1` et `[::1]` seulement', en: '`localhost`, `127.0.0.1` and `[::1]` only' },
			{ fr: 'Tous : `DEBUG` désactive la vérification', en: 'All of them: `DEBUG` disables the check' },
			{ fr: 'Aucun : la liste vide refuse tout', en: 'None: the empty list refuses everything' },
			{ fr: 'Le nom de la machine tel que `socket.gethostname()` le donne', en: 'The machine name as `socket.gethostname()` returns it' }
		],
		0,
		{
			fr: 'Avec `DEBUG=True` et une liste vide, Django complète avec les trois adresses locales : en production, `DEBUG=False` et une liste réelle, sinon `DisallowedHost`.',
			en: 'With `DEBUG=True` and an empty list, Django fills in the three local addresses: in production, `DEBUG=False` and a real list, otherwise `DisallowedHost`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un projet met `django.contrib.admin` dans `INSTALLED_APPS` sans `contenttypes` ni `auth`. Que se passe-t-il ?',
			en: 'A project puts `django.contrib.admin` in `INSTALLED_APPS` without `contenttypes` or `auth`. What happens?'
		},
		[
			{ fr: 'Le démarrage échoue : l’admin dépend de ces deux apps', en: 'Startup fails: the admin depends on those two apps' },
			{ fr: 'L’admin démarre sans comptes', en: 'The admin starts without accounts' },
			{ fr: 'Django ajoute les deux apps tout seul', en: 'Django adds both apps on its own' },
			{ fr: 'L’admin démarre mais aucune page ne s’affiche', en: 'The admin starts but no page shows' }
		],
		0,
		{
			fr: 'Une app déclare ses dépendances dans son `AppConfig` : `admin` exige `contenttypes` (`admin.E401`) et `auth` (`admin.E405`), et le contrôle système le dit au démarrage.',
			en: 'An app declares its dependencies in its `AppConfig`: `admin` requires `contenttypes` (`admin.E401`) and `auth` (`admin.E405`), and the system check says so at startup.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une équipe veut remplacer le modèle utilisateur par le sien. Quand doit se décider `AUTH_USER_MODEL` ?',
			en: 'A team wants to replace the user model with its own. When must `AUTH_USER_MODEL` be decided?'
		},
		[
			{ fr: 'Avant la première migration : après, le changement est une opération lourde', en: 'Before the first migration: afterwards the change is a heavy operation' },
			{ fr: 'À tout moment : `migrate` s’en occupe', en: 'At any time: `migrate` handles it' },
			{ fr: 'Après la création des tables d’auth, par une migration de données', en: 'After the auth tables exist, through a data migration' },
			{ fr: 'Jamais : le modèle fourni est définitif', en: 'Never: the shipped model is final' }
		],
		0,
		{
			fr: 'Les clés étrangères vers `AUTH_USER_MODEL` sont figées par les migrations : changer de modèle après coup casse le graphe, la documentation le dit explicitement.',
			en: 'Foreign keys to `AUTH_USER_MODEL` are frozen by migrations: swapping the model afterwards breaks the graph, and the documentation says so explicitly.'
		}
	),
	q(
		'moyen',
		{
			fr: '`USE_TZ = True` et `TIME_ZONE = "Europe/Paris"` : comment une date est-elle stockée et affichée ?',
			en: '`USE_TZ = True` and `TIME_ZONE = "Europe/Paris"`: how is a date stored and displayed?'
		},
		[
			{ fr: 'Stockée en UTC, affichée en heure de Paris au rendu d’un template', en: 'Stored in UTC, shown in Paris time when a template renders it' },
			{ fr: 'Stockée en heure de Paris', en: 'Stored in Paris time' },
			{ fr: 'Stockée en heure locale du serveur', en: 'Stored in the server’s local time' },
			{ fr: 'Stockée en UTC, affichée en UTC quoi qu’il arrive', en: 'Stored in UTC, shown in UTC whatever happens' }
		],
		0,
		{
			fr: '`USE_TZ` choisit le stockage (UTC, `datetime` conscient), `TIME_ZONE` choisit l’heure d’affichage : deux réglages, deux rôles.',
			en: '`USE_TZ` picks the storage (UTC, aware `datetime`), `TIME_ZONE` picks the display hour: two settings, two roles.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle écriture lit un réglage absent sans planter ?',
			en: 'Which spelling reads a missing setting without crashing?'
		},
		['getattr(settings, "MON_REGLAGE", False)', 'settings.MON_REGLAGE', 'settings["MON_REGLAGE"]', 'settings.get("MON_REGLAGE")'],
		0,
		{
			fr: 'L’objet `settings` n’a pas de `get` : un réglage optionnel se lit avec `getattr` et un défaut, sinon c’est `AttributeError` au démarrage.',
			en: 'The `settings` object has no `get`: an optional setting is read through `getattr` with a default, otherwise it is an `AttributeError` at startup.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`STATIC_URL` et `STATIC_ROOT` : lequel sert au développement et lequel à la collecte ?',
			en: '`STATIC_URL` and `STATIC_ROOT`: which one serves development and which one the collection?'
		},
		[
			{ fr: '`STATIC_URL` est le préfixe public, `STATIC_ROOT` la cible de `collectstatic`', en: '`STATIC_URL` is the public prefix, `STATIC_ROOT` the target of `collectstatic`' },
			{ fr: 'L’inverse', en: 'The other way round' },
			{ fr: 'Les deux sont des chemins de fichiers', en: 'Both are filesystem paths' },
			{ fr: 'Aucun des deux ne sert en production', en: 'Neither is used in production' }
		],
		0,
		{
			fr: 'En `DEBUG`, Django sert les fichiers statiques des apps ; en production c’est le serveur web qui les sert, depuis `STATIC_ROOT` rempli par `collectstatic`.',
			en: 'With `DEBUG`, Django serves the apps’ static files; in production the web server serves them, from `STATIC_ROOT` filled by `collectstatic`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un modèle est créé sans `DEFAULT_AUTO_FIELD` et sans `AppConfig.default_auto_field`. Que signale `makemigrations` ?',
			en: 'A model is created without `DEFAULT_AUTO_FIELD` and without `AppConfig.default_auto_field`. What does `makemigrations` report?'
		},
		[
			{ fr: 'Un avertissement `models.W042` et des migrations qui changent avec le réglage', en: 'A `models.W042` warning and migrations that change with the setting' },
			{ fr: 'Une erreur : le réglage est obligatoire', en: 'An error: the setting is mandatory' },
			{ fr: 'Rien du tout', en: 'Nothing at all' },
			{ fr: 'Une clé primaire UUID par défaut', en: 'A UUID primary key by default' }
		],
		0,
		{
			fr: 'Le type de clé implicite est un choix de projet : sans réglage, Django avertit (`W042`) et dépend d’une valeur globale, ce qui casse les migrations au premier changement.',
			en: 'The implicit key type is a project decision: without a setting Django warns (`W042`) and depends on a global value, which breaks migrations on the first change.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un script veut utiliser l’ORM hors de `manage.py`. Que faut-il faire avant d’importer un modèle ?',
			en: 'A script wants to use the ORM outside `manage.py`. What must happen before importing a model?'
		},
		[
			{ fr: 'Pointer `DJANGO_SETTINGS_MODULE` puis appeler `django.setup()`', en: 'Point `DJANGO_SETTINGS_MODULE` then call `django.setup()`' },
			{ fr: 'Rien : importer le modèle suffit', en: 'Nothing: importing the model is enough' },
			{ fr: 'Appeler `migrate` à la main', en: 'Call `migrate` by hand' },
			{ fr: 'Définir `INSTALLED_APPS` dans le script', en: 'Define `INSTALLED_APPS` in the script' }
		],
		0,
		{
			fr: '`django.setup()` remplit le registre des apps et configure les connexions : sans lui, un modèle importé lève `AppRegistryNotReady`.',
			en: '`django.setup()` fills the app registry and configures the connections: without it an imported model raises `AppRegistryNotReady`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un test utilise `@override_settings(LANGUAGE_CODE="en")`. Que se passe-t-il à la fin du test ?',
			en: 'A test uses `@override_settings(LANGUAGE_CODE="en")`. What happens at the end of the test?'
		},
		[
			{ fr: 'Le réglage d’origine revient : le décorateur restaure l’état', en: 'The original setting comes back: the decorator restores the state' },
			{ fr: 'Le réglage reste à `en` pour la suite', en: 'The setting stays `en` afterwards' },
			{ fr: 'Une nouvelle connexion est créée', en: 'A new connection is created' },
			{ fr: 'Le réglage est refusé hors d’un test', en: 'The setting is refused outside a test' }
		],
		0,
		{
			fr: '`override_settings` sauvegarde puis restaure les valeurs, et émet `setting_changed` pour que les caches concernés se vident — sans ce signal, un cache garde l’ancienne valeur.',
			en: '`override_settings` saves then restores the values, and emits `setting_changed` so the relevant caches clear — without that signal a cache keeps the old value.'
		}
	),
	q(
		'moyen',
		{
			fr: '`DATABASES["default"]["ENGINE"] = "django.db.backends.sqlite3"` et `NAME = ":memory:"` : quelle conséquence ?',
			en: '`DATABASES["default"]["ENGINE"] = "django.db.backends.sqlite3"` and `NAME = ":memory:"`: what follows?'
		},
		[
			{ fr: 'La base vit en mémoire et disparaît avec la connexion', en: 'The database lives in memory and disappears with the connection' },
			{ fr: 'sqlite écrit un fichier nommé `:memory:`', en: 'sqlite writes a file named `:memory:`' },
			{ fr: 'Le nom est invalide', en: 'The name is invalid' },
			{ fr: 'La base est partagée entre processus', en: 'The database is shared between processes' }
		],
		0,
		{
			fr: '`:memory:` est une base par connexion : rien n’est écrit sur disque, et fermer la connexion efface tout — pratique en test, inutilisable pour un serveur.',
			en: '`:memory:` is one database per connection: nothing hits the disk, and closing the connection wipes it — handy in tests, useless for a server.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un projet commité expose `SECRET_KEY = "django-insecure-…"` en clair. Quel est le risque principal ?',
			en: 'A committed project exposes `SECRET_KEY = "django-insecure-…"` in plain text. What is the main risk?'
		},
		[
			{ fr: 'Les signatures (sessions, jetons, mots de passe réinitialisés) deviennent forgeables', en: 'Signatures (sessions, tokens, password resets) become forgeable' },
			{ fr: 'La base de données est lisible', en: 'The database becomes readable' },
			{ fr: 'Django refuse de démarrer en production', en: 'Django refuses to start in production' },
			{ fr: 'Aucun : la clé `django-insecure-` est prévue pour ça', en: 'None: the `django-insecure-` key is meant for that' }
		],
		0,
		{
			fr: 'La clé signe les cookies et les jetons : la lire permet d’en fabriquer. Le préfixe `django-insecure-` est un avertissement, pas une sécurité.',
			en: 'The key signs cookies and tokens: reading it lets one forge them. The `django-insecure-` prefix is a warning, not a protection.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle commande liste les réglages dangereux pour un déploiement ?',
			en: 'Which command lists the settings that are dangerous for a deployment?'
		},
		['check --deploy', 'migrate --plan', 'showmigrations', 'shell --check'],
		0,
		{
			fr: '`check --deploy` ajoute les contrôles de production : `DEBUG`, `ALLOWED_HOSTS`, cookies sécurisés, redirection HTTPS.',
			en: '`check --deploy` adds the production checks: `DEBUG`, `ALLOWED_HOSTS`, secure cookies, HTTPS redirection.'
		},
		{ mono: true }
	)
];
