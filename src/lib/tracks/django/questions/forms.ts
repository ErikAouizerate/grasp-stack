import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`form = SearchForm()` puis `form.is_valid()`. Que rend-il, et que contient `form.errors` ?',
			en: '`form = SearchForm()` then `form.is_valid()`. What does it return, and what does `form.errors` hold?'
		},
		[
			{ fr: '`False`, et `errors` est vide : le formulaire n’est pas lié', en: '`False`, and `errors` is empty: the form is not bound' },
			{ fr: '`True` : rien à valider', en: '`True`: nothing to validate' },
			{ fr: '`False`, avec une erreur par champ requis', en: '`False`, with one error per required field' },
			{ fr: '`ValueError` : il faut appeler `is_bound` d’abord', en: '`ValueError`: `is_bound` has to be checked first' }
		],
		0,
		{
			fr: 'Un formulaire sans `data` n’est pas lié : `is_valid()` rend `False` sans rien valider, et `errors` reste vide — ce n’est pas la même chose qu’un formulaire invalide.',
			en: 'A form without `data` is not bound: `is_valid()` returns `False` without validating anything, and `errors` stays empty — that is not the same as an invalid form.'
		}
	),
	q(
		'facile',
		{
			fr: '`form = SearchForm({})` : `form.is_bound` vaut quoi ?',
			en: '`form = SearchForm({})`: what is `form.is_bound`?'
		},
		[
			{ fr: '`True` : un dict passé rend le formulaire lié, même vide', en: '`True`: a passed dict binds the form, even when empty' },
			{ fr: '`False` : le dict est vide', en: '`False`: the dict is empty' },
			{ fr: '`None`', en: '`None`' },
			{ fr: '`True` seulement si une clé est présente', en: '`True` only when a key is present' }
		],
		0,
		{
			fr: 'C’est la présence de `data` qui lie, pas son contenu : `{}` est un `POST` vide, donc un formulaire lié et invalide.',
			en: 'Presence of `data` is what binds, not its content: `{}` is an empty `POST`, hence a bound and invalid form.'
		}
	),
	q(
		'moyen',
		{
			fr: '`form = SearchForm({"q": "nuit"})` puis `form.cleaned_data` sans appeler `is_valid()`. Que se passe-t-il ?',
			en: '`form = SearchForm({"q": "nuit"})` then `form.cleaned_data` without calling `is_valid()`. What happens?'
		},
		['`AttributeError` : `cleaned_data` n’existe pas encore', 'Un dict vide', 'Les valeurs brutes', 'Les valeurs nettoyées quand même'],
		0,
		{
			fr: '`cleaned_data` est posé par la validation : sans `is_valid()` (ou `errors`), l’attribut n’existe pas — Django préfère l’erreur à une valeur non nettoyée.',
			en: '`cleaned_data` is set by validation: without `is_valid()` (or `errors`), the attribute does not exist — Django prefers an error to an unclean value.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un `SearchForm` reçoit `{"q": "  nuit ", "pages": "12"}`. Que contient `cleaned_data` ?',
			en: 'A `SearchForm` receives `{"q": "  nuit ", "pages": "12"}`. What does `cleaned_data` hold?'
		},
		[
			{ fr: "`{'q': 'nuit', 'pages': 12}` : espaces retirés, entier converti", en: "`{'q': 'nuit', 'pages': 12}`: spaces stripped, integer converted" },
			{ fr: "`{'q': '  nuit ', 'pages': '12'}` : les valeurs brutes", en: "`{'q': '  nuit ', 'pages': '12'}`: the raw values" },
			{ fr: "`{'q': 'nuit'}` : `pages` est écarté", en: "`{'q': 'nuit'}`: `pages` is dropped" },
			{ fr: 'Une erreur : `\"12\"` n’est pas un entier', en: 'An error: `"12"` is not an integer' }
		],
		0,
		{
			fr: 'Le nettoyage fait le travail : `CharField` retire les espaces autour, `IntegerField` convertit la chaîne — et une conversion impossible devient une erreur de champ.',
			en: 'Cleaning does the work: `CharField` strips surrounding spaces, `IntegerField` converts the string — and an impossible conversion becomes a field error.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `ModelForm` déclare `class Meta: model = Book` sans `fields` ni `exclude`. Que fait Django ?',
			en: 'A `ModelForm` declares `class Meta: model = Book` with neither `fields` nor `exclude`. What does Django do?'
		},
		['`ImproperlyConfigured` : la liste des champs est obligatoire', 'Il prend tous les champs du modèle', 'Il prend les champs éditables sauf la clé', 'Il lève à la validation seulement'],
		0,
		{
			fr: '`fields` est une décision explicite depuis Django 1.8 : un formulaire qui expose tout le modèle est une faille, pas un défaut.',
			en: '`fields` is an explicit decision since Django 1.8: a form exposing the whole model is a hole, not a default.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un formulaire déclare `pages = forms.IntegerField(required=False)`. Que vaut `cleaned_data["pages"]` pour un champ vide ?',
			en: 'A form declares `pages = forms.IntegerField(required=False)`. What is `cleaned_data["pages"]` for an empty field?'
		},
		['`None`', "`''`", '`0`', 'La clé est absente'],
		0,
		{
			fr: '`IntegerField` rend `None` sur une valeur vide non requise, parce que la conversion impossible sur `\'\'` ne vaut que par l’absence — `CharField`, lui, rend `\'\'`.',
			en: '`IntegerField` returns `None` for an empty non-required value, because an impossible conversion of `\'\'` means absence — `CharField` returns `\'\'`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`form.save(commit=False)` sur un `ModelForm` qui contient un many-to-many : que manque-t-il ?',
			en: '`form.save(commit=False)` on a `ModelForm` holding a many-to-many: what is missing?'
		},
		[
			{ fr: '`save_m2m()`, après avoir enregistré l’instance', en: '`save_m2m()`, after saving the instance' },
			{ fr: 'Rien : `save(commit=False)` écrit aussi les relations', en: 'Nothing: `save(commit=False)` writes the relations too' },
			{ fr: 'Un second `is_valid()`', en: 'A second `is_valid()`' },
			{ fr: '`form.full_clean()`', en: '`form.full_clean()`' }
		],
		0,
		{
			fr: '`commit=False` rend une instance non enregistrée et laisse la main : les données many-to-many ne peuvent être écrites qu’une fois l’objet en base, d’où `save_m2m()`.',
			en: '`commit=False` returns an unsaved instance and hands over: many-to-many data can only be written once the object is in the database, hence `save_m2m()`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `ModelForm` reçoit un `title` plus long que le `max_length` du modèle. Que fait `form.is_valid()` ?',
			en: 'A `ModelForm` receives a `title` longer than the model’s `max_length`. What does `form.is_valid()` do?'
		},
		[
			{ fr: 'Il rend `False` : le formulaire applique les validateurs du modèle', en: 'It returns `False`: the form applies the model validators' },
			{ fr: 'Il rend `True`, et `save()` échoue', en: 'It returns `True`, and `save()` fails' },
			{ fr: 'Il tronque la valeur', en: 'It truncates the value' },
			{ fr: 'Il rend `True`, et la base tronque', en: 'It returns `True`, and the database truncates' }
		],
		0,
		{
			fr: '`ModelForm.is_valid()` passe par `full_clean()` du modèle : `max_length` et `blank` comptent enfin, ce que `create()` n’a jamais fait.',
			en: '`ModelForm.is_valid()` goes through the model’s `full_clean()`: `max_length` and `blank` finally count, which `create()` never did.'
		}
	),
	q(
		'moyen',
		{
			fr: '`initial={"q": "nuit"}` contre `data={"q": "nuit"}` : quelle différence ?',
			en: '`initial={"q": "nuit"}` versus `data={"q": "nuit"}`: what differs?'
		},
		[
			{ fr: '`initial` pré-remplit et rend `bound` faux, `data` lie et valide', en: '`initial` pre-fills and leaves `is_bound` false, `data` binds and validates' },
			{ fr: 'Aucune : les deux se valident pareil', en: 'None: both validate the same way' },
			{ fr: '`initial` lie, `data` seulement affiche', en: '`initial` binds, `data` only displays' },
			{ fr: '`data` ne sert qu’aux formulaires de modèle', en: '`data` is only for model forms' }
		],
		0,
		{
			fr: '`initial` est une valeur d’affichage, `data` est une soumission : un formulaire avec `initial` seul n’est pas lié, donc `is_valid()` rend `False` sans erreur.',
			en: '`initial` is a display value, `data` is a submission: a form with `initial` alone is not bound, so `is_valid()` returns `False` with no error.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `POST` arrive sans jeton CSRF sur une vue de formulaire. Quelle réponse ?',
			en: 'A `POST` arrives without a CSRF token on a form view. Which response?'
		},
		['403 Forbidden', '400 Bad Request', '405 Method Not Allowed', 'La vue s’exécute normalement'],
		0,
		{
			fr: 'Le middleware CSRF rejette la requête avant la vue : c’est `{% csrf_token %}` dans le formulaire qui fournit le jeton, et `@csrf_exempt` qui le retire — jamais l’oubli.',
			en: 'The CSRF middleware rejects the request before the view: `{% csrf_token %}` in the form supplies the token, and `@csrf_exempt` removes the check — never forgetfulness.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`def clean_pages(self)` dans un `Form` : que fait la valeur rendue ?',
			en: '`def clean_pages(self)` inside a `Form`: what does the returned value do?'
		},
		[
			{ fr: 'Elle remplace la valeur nettoyée du champ dans `cleaned_data`', en: 'It replaces the field’s cleaned value in `cleaned_data`' },
			{ fr: 'Elle est ignorée : seule l’exception compte', en: 'It is ignored: only the exception matters' },
			{ fr: 'Elle est ajoutée en plus de la valeur d’origine', en: 'It is added on top of the original value' },
			{ fr: 'Elle valide le formulaire entier', en: 'It validates the whole form' }
		],
		0,
		{
			fr: '`clean_<champ>()` s’exécute après la validation du champ : rendre une valeur la remplace, lever `ValidationError` attache l’erreur à ce champ.',
			en: '`clean_<field>()` runs after the field’s validation: returning a value replaces it, raising `ValidationError` attaches the error to that field.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle balise de gabarit est obligatoire dans un formulaire `POST` ?',
			en: 'Which template tag is mandatory inside a `POST` form?'
		},
		['{% csrf_token %}', '{% form %}', '{% method %}', '{% action %}'],
		0,
		{
			fr: 'Le jeton CSRF est le seul des quatre qui existe : il est vérifié par le middleware, et son absence donne un 403 — pas un formulaire invalide.',
			en: 'The CSRF token is the only one of the four that exists: the middleware checks it, and its absence gives a 403 — not an invalid form.'
		},
		{ mono: true }
	)
];
