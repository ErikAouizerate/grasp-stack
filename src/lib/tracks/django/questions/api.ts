import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un `ModelSerializer` déclare `class Meta: model = Book` sans `fields`. Que fait DRF ?',
			en: 'A `ModelSerializer` declares `class Meta: model = Book` without `fields`. What does DRF do?'
		},
		['`AssertionError` : `fields` (ou `exclude`) est obligatoire', 'Il expose tous les champs', 'Il n’expose que `id`', 'Il lève au premier `save()` seulement'],
		0,
		{
			fr: 'Depuis DRF 3.3, `fields` (ou `exclude`) est obligatoire, refusé par un `assert` : exposer tout un modèle par accident est une fuite, donc ce n’est pas un défaut.',
			en: 'Since DRF 3.3, `fields` (or `exclude`) is mandatory, refused by an `assert`: accidentally exposing a whole model is a leak, so it is not a default.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`serializer.is_valid(raise_exception=True)` sur des données invalides : que rend la vue ?',
			en: '`serializer.is_valid(raise_exception=True)` on invalid data: what does the view return?'
		},
		[
			{ fr: 'Une 400 avec le détail des erreurs par champ', en: 'A 400 with the per-field error detail' },
			{ fr: 'Une 500 : l’exception remonte', en: 'A 500: the exception surfaces' },
			{ fr: '`False`, et la vue continue', en: '`False`, and the view continues' },
			{ fr: 'Une 422', en: 'A 422' }
		],
		0,
		{
			fr: '`raise_exception=True` lève une `ValidationError` que DRF attrape pour répondre 400 : sans l’option, c’est à la vue de tester le booléen.',
			en: '`raise_exception=True` raises a `ValidationError` DRF catches to answer 400: without the option the view has to test the boolean.'
		}
	),
	q(
		'moyen',
		{
			fr: '`serializer.validated_data` contre `serializer.data` : quelle différence ?',
			en: '`serializer.validated_data` versus `serializer.data`: what differs?'
		},
		[
			{ fr: 'Les données nettoyées en entrée contre la représentation en sortie', en: 'The cleaned input data versus the output representation' },
			{ fr: 'Les données brutes contre les données typées', en: 'The raw data versus the typed data' },
			{ fr: 'Rien : les deux sont le même dict', en: 'Nothing: both are the same dict' },
			{ fr: 'Les données validées contre les données brutes', en: 'The validated data versus the raw data' }
		],
		0,
		{
			fr: '`validated_data` sort de la validation (dict Python, types convertis) ; `data` sérialise l’instance, et passe par `to_representation`.',
			en: '`validated_data` comes out of validation (a Python dict, converted types); `data` serialises the instance, through `to_representation`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `PATCH` partiel arrive sur un sérialiseur dont trois champs sont requis, sans `partial=True`. Que se passe-t-il ?',
			en: 'A partial `PATCH` arrives on a serializer with three required fields, without `partial=True`. What happens?'
		},
		[
			{ fr: 'Les champs absents sont signalés comme requis', en: 'The missing fields are reported as required' },
			{ fr: 'Rien : `PATCH` implique le partiel', en: 'Nothing: `PATCH` implies partial' },
			{ fr: 'Les champs absents sont mis à `None`', en: 'The missing fields are set to `None`' },
			{ fr: 'La requête est refusée en 405', en: 'The request is refused with 405' }
		],
		0,
		{
			fr: 'La validation ne regarde pas la méthode HTTP : `ModelViewSet` passe `partial=True` pour un `PATCH`, et un sérialiseur construit à la main doit le faire lui-même.',
			en: 'Validation does not look at the HTTP method: `ModelViewSet` passes `partial=True` for a `PATCH`, and a hand-built serializer has to do it itself.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un champ est déclaré `read_only=True` : que devient une valeur envoyée par le client ?',
			en: 'A field is declared `read_only=True`: what happens to a value sent by the client?'
		},
		[
			{ fr: 'Elle est ignorée, sans erreur', en: 'It is ignored, without an error' },
			{ fr: 'Elle est enregistrée quand même', en: 'It is saved anyway' },
			{ fr: 'Elle produit une 400', en: 'It produces a 400' },
			{ fr: 'Elle produit une 403', en: 'It produces a 403' }
		],
		0,
		{
			fr: '`read_only` retire le champ de la validation d’entrée : le client peut l’envoyer, il ne sera jamais écrit — c’est `write_only` qui cache un champ en sortie.',
			en: '`read_only` removes the field from input validation: the client may send it, it will never be written — `write_only` is what hides a field in the output.'
		}
	),
	q(
		'moyen',
		{
			fr: '`SerializerMethodField` : que faut-il écrire pour qu’il fonctionne ?',
			en: '`SerializerMethodField`: what must be written for it to work?'
		},
		[
			{ fr: 'Une méthode `get_<nom>` sur le sérialiseur, et le champ reste en lecture', en: 'A `get_<name>` method on the serializer, and the field stays read-only' },
			{ fr: 'Une propriété sur le modèle', en: 'A property on the model' },
			{ fr: 'Un champ `source=`', en: 'A `source=` field' },
			{ fr: 'Rien : DRF devine la valeur', en: 'Nothing: DRF guesses the value' }
		],
		0,
		{
			fr: 'Le champ ne sait que lire : il appelle `get_<nom>(self, obj)`, donc il est toujours `read_only`, et l’écriture doit passer par `create()` ou `update()`.',
			en: 'The field can only read: it calls `get_<name>(self, obj)`, so it is always `read_only`, and writing has to go through `create()` or `update()`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `ViewSet` enregistré sur un routeur, avec `@action(detail=True, methods=["post"])` : quelle URL obtient cette action ?',
			en: 'A `ViewSet` registered on a router, with `@action(detail=True, methods=["post"])`: which URL does that action get?'
		},
		[
			{ fr: '`/books/{pk}/{nom_de_l_action}/`', en: '`/books/{pk}/{action_name}/`' },
			{ fr: '`/books/{nom_de_l_action}/`', en: '`/books/{action_name}/`' },
			{ fr: '`/books/{pk}/` en `POST`', en: '`/books/{pk}/` in `POST`' },
			{ fr: 'Aucune : une action ne s’expose pas', en: 'None: an action is not exposed' }
		],
		0,
		{
			fr: '`detail=True` place l’action derrière la clé, `detail=False` la met au niveau de la collection : c’est le routeur qui construit les deux motifs.',
			en: '`detail=True` puts the action behind the key, `detail=False` puts it at collection level: the router builds both patterns.'
		}
	),
	q(
		'facile',
		{
			fr: 'Aucune `permission_classes` déclarée, et rien dans `REST_FRAMEWORK` : qui peut appeler la vue ?',
			en: 'No `permission_classes` declared, nothing in `REST_FRAMEWORK`: who may call the view?'
		},
		[
			{ fr: 'Tout le monde : le défaut est `AllowAny`', en: 'Everyone: the default is `AllowAny`' },
			{ fr: 'Les utilisateurs authentifiés', en: 'Authenticated users' },
			{ fr: 'Personne', en: 'Nobody' },
			{ fr: 'Les administrateurs seulement', en: 'Administrators only' }
		],
		0,
		{
			fr: 'DRF est permissif par défaut (`AllowAny`) : c’est `DEFAULT_PERMISSION_CLASSES` qui change la règle du projet, et une vue sans réglage est ouverte.',
			en: 'DRF is permissive by default (`AllowAny`): `DEFAULT_PERMISSION_CLASSES` changes the project rule, and a view without one is open.'
		}
	),
	q(
		'facile',
		{
			fr: '`@api_view(["GET"])` sur une fonction appelée en `POST` : quelle réponse ?',
			en: '`@api_view(["GET"])` on a function called with `POST`: which response?'
		},
		['405 Method Not Allowed', '400 Bad Request', '403 Forbidden', '500 : la vue s’exécute'],
		0,
		{
			fr: 'Le décorateur déclare les verbes acceptés : les autres reçoivent un 405 avant que le corps de la vue ne s’exécute.',
			en: 'The decorator declares the accepted verbs: the others get a 405 before the view body runs.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un `ModelSerializer` imbrique un `AuthorSerializer()` et le client envoie ce champ. Que fait `create()` par défaut ?',
			en: 'A `ModelSerializer` nests an `AuthorSerializer()` and the client sends that field. What does `create()` do by default?'
		},
		[
			{ fr: 'Il lève une erreur explicite : l’imbriqué doit être géré à la main', en: 'It raises an explicit error: the nested part has to be handled by hand' },
			{ fr: 'Il crée l’auteur imbriqué', en: 'It creates the nested author' },
			{ fr: 'Il ignore le champ, sans erreur', en: 'It ignores the field, without an error' },
			{ fr: 'Il remplace l’auteur par son `id`', en: 'It replaces the author with its `id`' }
		],
		0,
		{
			fr: '`raise_errors_on_nested_writes` refuse l’écriture imbriquée par défaut : il faut `read_only=True` sur le champ, ou un `create()`/`update()` qui écrit les objets imbriqués lui-même.',
			en: '`raise_errors_on_nested_writes` refuses nested writes by default: either `read_only=True` on the field, or a `create()`/`update()` that writes the nested objects itself.'
		}
	),
	q(
		'moyen',
		{
			fr: '`serializer.save(owner=request.user)` : où arrive ce `owner` ?',
			en: '`serializer.save(owner=request.user)`: where does that `owner` land?'
		},
		[
			{ fr: 'Dans `validated_data`, donc dans `create(**validated_data)`', en: 'In `validated_data`, hence in `create(**validated_data)`' },
			{ fr: 'Dans un champ `owner` du modèle, écrit après coup', en: 'In an `owner` field of the model, written afterwards' },
			{ fr: 'Nulle part : `save()` n’accepte pas d’argument', en: 'Nowhere: `save()` takes no argument' },
			{ fr: 'Dans les en-têtes de la réponse', en: 'In the response headers' }
		],
		0,
		{
			fr: '`save(**kwargs)` fusionne les arguments dans `validated_data` avant d’appeler `create()` ou `update()` : c’est la façon propre d’injecter ce que le client ne doit pas choisir.',
			en: '`save(**kwargs)` merges the arguments into `validated_data` before calling `create()` or `update()`: it is the clean way to inject what the client must not choose.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une vue DRF répond `Response({"ok": True})`. Qui produit le corps final ?',
			en: 'A DRF view answers `Response({"ok": True})`. Who produces the final body?'
		},
		[
			{ fr: 'Le renderer négocié, choisi d’après l’en-tête `Accept`', en: 'The negotiated renderer, chosen from the `Accept` header' },
			{ fr: '`json.dumps`, comme `JsonResponse`', en: '`json.dumps`, like `JsonResponse`' },
			{ fr: 'Le template de la vue', en: 'The view’s template' },
			{ fr: 'Le middleware `CommonMiddleware`', en: 'The `CommonMiddleware` middleware' }
		],
		0,
		{
			fr: '`Response` garde des données Python : c’est le renderer (JSON, Browsable API…) qui sérialise, d’où un corps qui peut être du HTML quand le navigateur le demande.',
			en: '`Response` keeps Python data: the renderer (JSON, Browsable API…) serialises it, hence a body that can be HTML when the browser asks for it.'
		}
	)
];
