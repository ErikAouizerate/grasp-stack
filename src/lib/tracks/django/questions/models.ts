import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un champ est déclaré `title = models.CharField(max_length=120, blank=True)`, sans `null=True`. Que contient la colonne pour un livre créé sans titre ?',
			en: 'A field is declared `title = models.CharField(max_length=120, blank=True)`, without `null=True`. What does the column hold for a book created without a title?'
		},
		["''", 'NULL', 'NULL ou \'\' au choix', 'La ligne est refusée'],
		0,
		{
			fr: '`blank` est une règle de formulaire, `null` une règle de base : sans `null=True`, un champ texte vide vaut `\'\'`, jamais `NULL`.',
			en: '`blank` is a form rule, `null` is a database rule: without `null=True`, an empty text field is `\'\'`, never `NULL`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`tags = models.JSONField(default=[])` est déclaré sur le modèle. Deux objets créés sans `tags` : que partagent-ils ?',
			en: '`tags = models.JSONField(default=[])` is declared on the model. Two objects created without `tags`: what do they share?'
		},
		[
			{ fr: 'La même liste, évaluée une fois à l’import', en: 'The same list, evaluated once at import' },
			{ fr: 'Deux listes vides distinctes', en: 'Two distinct empty lists' },
			{ fr: 'Rien : Django lève une erreur au démarrage', en: 'Nothing: Django raises at startup' },
			{ fr: 'Une liste recopiée à chaque `save()`', en: 'A list copied on every `save()`' }
		],
		0,
		{
			fr: 'Un `default` est une valeur, pas une usine : une liste écrite en dur est la même pour tous les objets, et une mutation se propage.',
			en: 'A `default` is a value, not a factory: a hard-written list is the same for every object, and a mutation leaks.'
		}
	),
	q(
		'difficile',
		{
			fr: '`Book.objects.create(title="", pages=-3)` sur un modèle dont `title` est `blank=False` : que se passe-t-il ?',
			en: '`Book.objects.create(title="", pages=-3)` on a model whose `title` is `blank=False`: what happens?'
		},
		[
			{ fr: 'La ligne est écrite : `create()` ne valide pas', en: 'The row is written: `create()` does not validate' },
			{ fr: '`ValidationError` sur `title`', en: '`ValidationError` on `title`' },
			{ fr: '`IntegrityError` : `blank=False` est un `NOT NULL`', en: '`IntegrityError`: `blank=False` is a `NOT NULL`' },
			{ fr: 'La ligne est écrite après un `full_clean()` implicite', en: 'The row is written after an implicit `full_clean()`' }
		],
		0,
		{
			fr: '`blank` et `max_length` ne vivent que dans la validation, et `save()` ne l’appelle jamais : seul `full_clean()` les fait parler.',
			en: '`blank` and `max_length` live in validation only, and `save()` never calls it: only `full_clean()` makes them speak.'
		}
	),
	q(
		'difficile',
		{
			fr: '`updated_at = models.DateTimeField(auto_now=True)`. Que vaut la colonne après `Book.objects.filter(pk=1).update(pages=10)` ?',
			en: '`updated_at = models.DateTimeField(auto_now=True)`. What does the column hold after `Book.objects.filter(pk=1).update(pages=10)`?'
		},
		[
			{ fr: 'Son ancienne valeur : `update()` contourne `save()`', en: 'Its old value: `update()` bypasses `save()`' },
			{ fr: 'La date de la requête', en: 'The date of the query' },
			{ fr: '`NULL`', en: '`NULL`' },
			{ fr: 'La requête échoue : `auto_now` est en lecture seule', en: 'The query fails: `auto_now` is read-only' }
		],
		0,
		{
			fr: '`auto_now` est du code de `Model.save()` : `update()`, `bulk_create()` et `bulk_update()` écrivent le SQL eux-mêmes et laissent la colonne intacte.',
			en: '`auto_now` is code inside `Model.save()`: `update()`, `bulk_create()` and `bulk_update()` write the SQL themselves and leave the column untouched.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un modèle `Book` n’a pas de `__str__`. Que montre l’admin (ou `print(book)`) pour l’objet de clé 1 ?',
			en: 'A `Book` model has no `__str__`. What does the admin (or `print(book)`) show for the object with key 1?'
		},
		['Book object (1)', 'Les Villes invisibles', 'Une erreur : `__str__` est requis', '1'],
		0,
		{
			fr: 'Sans `__str__`, Python retombe sur `object.__repr__` : la classe et la clé, et l’admin l’affiche tel quel.',
			en: 'Without `__str__`, Python falls back to `object.__repr__`: the class and the key, which the admin shows as is.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Le modèle déclare `class Meta: ordering = [\'title\']`. Que renvoie `Book.objects.all()` ?',
			en: 'The model declares `class Meta: ordering = [\'title\']`. What does `Book.objects.all()` return?'
		},
		[
			{ fr: 'Les livres triés par titre, même sans `order_by()`', en: 'Books sorted by title, even without `order_by()`' },
			{ fr: 'Les livres triés par clé primaire', en: 'Books sorted by primary key' },
			{ fr: 'L’ordre du moteur : aucun tri n’est ajouté', en: 'The engine order: no sort is added' },
			{ fr: 'Une erreur : `ordering` exige un `order_by()` explicite', en: 'An error: `ordering` requires an explicit `order_by()`' }
		],
		0,
		{
			fr: '`Meta.ordering` est injecté dans chaque requête du modèle : c’est un `ORDER BY` permanent, que seul `order_by()` remplace ou annule.',
			en: '`Meta.ordering` is injected into every query on the model: a permanent `ORDER BY` that only `order_by()` replaces or cancels.'
		}
	),
	q(
		'facile',
		{
			fr: '`price = models.DecimalField(max_digits=6, decimal_places=2)` vaut `9.50` en base. Que vaut `repr(book.price)` ?',
			en: '`price = models.DecimalField(max_digits=6, decimal_places=2)` is `9.50` in the database. What is `repr(book.price)`?'
		},
		["Decimal('9.50')", '9.5', "'9.50'", 'Decimal(950)'],
		0,
		{
			fr: 'Un `DecimalField` rend un `Decimal` : `repr` garde la classe et les deux décimales, et `== 9.5` est faux.',
			en: 'A `DecimalField` returns a `Decimal`: `repr` keeps the class and both decimals, and `== 9.5` is false.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un `CharField(max_length=120)` reçoit une chaîne de 200 caractères, puis `save()`. Que contient la colonne en sqlite ?',
			en: 'A `CharField(max_length=120)` receives a 200-character string, then `save()`. What does the column hold in sqlite?'
		},
		[
			{ fr: 'Les 200 caractères : sqlite n’applique pas la longueur', en: 'All 200 characters: sqlite does not enforce the length' },
			{ fr: 'Les 120 premiers caractères', en: 'The first 120 characters' },
			{ fr: '`ValidationError`', en: '`ValidationError`' },
			{ fr: '`DataError` renvoyé par sqlite', en: '`DataError` raised by sqlite' }
		],
		0,
		{
			fr: '`max_length` n’existe que côté Django, pour les formulaires et l’introspection : sqlite stocke ce qu’on lui donne, sans troncature ni erreur.',
			en: '`max_length` exists on Django’s side only, for forms and introspection: sqlite stores what it is given, with no truncation and no error.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un modèle a `id = models.BigAutoField(primary_key=True)`. Que cible `Book.objects.get(pk=2)` ?',
			en: 'A model has `id = models.BigAutoField(primary_key=True)`. What does `Book.objects.get(pk=2)` target?'
		},
		[
			{ fr: 'La clé primaire, quel que soit son nom', en: 'The primary key, whatever its name' },
			{ fr: 'Le champ nommé `pk`', en: 'The field named `pk`' },
			{ fr: 'Rien : `pk` n’existe que si le champ s’appelle `pk`', en: 'Nothing: `pk` exists only when the field is named `pk`' },
			{ fr: '`id` seulement, mais pas `pk`', en: '`id` only, not `pk`' }
		],
		0,
		{
			fr: '`pk` est un alias de la clé primaire, ajouté à chaque modèle : renommer la clé (ou en choisir une naturelle) ne casse pas les requêtes écrites avec `pk`.',
			en: '`pk` is an alias of the primary key, added to every model: renaming the key (or choosing a natural one) does not break queries written with `pk`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`Tag.name` est `unique=True`. Un second `Tag.objects.create(name="sf")` déclenche quoi ?',
			en: '`Tag.name` is `unique=True`. What does a second `Tag.objects.create(name="sf")` raise?'
		},
		[
			{ fr: '`IntegrityError`, levée par la base', en: '`IntegrityError`, raised by the database' },
			{ fr: '`ValidationError`, levée par le modèle', en: '`ValidationError`, raised by the model' },
			{ fr: 'Rien : la ligne est fusionnée', en: 'Nothing: the row is merged' },
			{ fr: '`MultipleObjectsReturned`', en: '`MultipleObjectsReturned`' }
		],
		0,
		{
			fr: '`unique=True` devient un index unique : la violation est détectée par sqlite au moment de l’`INSERT`, donc en `IntegrityError`, pas en validation.',
			en: '`unique=True` becomes a unique index: the violation is detected by sqlite on `INSERT`, so as an `IntegrityError`, not as validation.'
		}
	),
	q(
		'moyen',
		{
			fr: '`created_at` est déclaré `AutoField`-style : `auto_now_add=True`. Peut-on créer un objet avec une date passée ?',
			en: '`created_at` is declared with `auto_now_add=True`. Can you create an object with a past date?'
		},
		[
			{ fr: 'Non : `auto_now_add` écrase la valeur fournie', en: 'No: `auto_now_add` overwrites the value you pass' },
			{ fr: 'Oui : la valeur fournie gagne', en: 'Yes: the value you pass wins' },
			{ fr: 'Oui, si le champ a aussi un `default`', en: 'Yes, if the field also has a `default`' },
			{ fr: 'Seulement avec `update()`', en: 'Only with `update()`' }
		],
		0,
		{
			fr: '`auto_now_add` pose la date à la création et ignore l’argument ; `default=timezone.now` la pose par défaut, donc une valeur explicite gagne.',
			en: '`auto_now_add` sets the date on creation and ignores the argument; `default=timezone.now` only proposes it, so an explicit value wins.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un modèle n’a ni `Meta.ordering` ni `order_by()` dans la requête. Dans quel ordre `Book.objects.all()` rend-il les lignes ?',
			en: 'A model has neither `Meta.ordering` nor an `order_by()` in the query. In what order does `Book.objects.all()` return the rows?'
		},
		[
			{ fr: 'Aucun ordre garanti : sqlite rend souvent l’ordre d’insertion', en: 'No guaranteed order: sqlite usually returns insertion order' },
			{ fr: 'L’ordre des clés primaires, garanti', en: 'Primary-key order, guaranteed' },
			{ fr: 'L’ordre alphabétique du premier champ', en: 'Alphabetical order of the first field' },
			{ fr: 'Une erreur : `order_by()` est obligatoire', en: 'An error: `order_by()` is mandatory' }
		],
		0,
		{
			fr: 'Sans `ORDER BY`, le moteur ne promet rien : l’ordre observé est un détail d’implémentation, qui change avec un index ou une version.',
			en: 'Without an `ORDER BY`, the engine promises nothing: the order you observe is an implementation detail that moves with an index or a version.'
		}
	)
];
