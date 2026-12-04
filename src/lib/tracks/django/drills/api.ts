import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Une liste JSON', en: 'A JSON list' },
		signature: 'def listing():',
		prompt: {
			fr: 'Rends une `JsonResponse` avec le nombre de livres sous la clé `count` et leurs titres sous `titles`, dans l’ordre par défaut du modèle.',
			en: 'Return a `JsonResponse` with the number of books under `count` and their titles under `titles`, in the model’s default order.'
		},
		examples: [
			['json.loads(listing().content)["count"]', '6'],
			[
				'json.loads(listing().content)["titles"][:2]',
				"['La Main gauche de la nuit', 'Les Dépossédés']"
			]
		],
		solution:
			'return JsonResponse(\n    {\n        "count": Book.objects.count(),\n        "titles": list(Book.objects.values_list("title", flat=True)),\n    }\n)',
		hints: [
			{
				fr: 'Deux valeurs dans un seul corps : un compte et une liste, chacun avec sa requête ou son queryset.',
				en: 'Two values in one body: a count and a list, each with its own query or queryset.'
			},
			{
				fr: '`JsonResponse({...})` suffit pour un dict ; la liste des titres vient de `values_list("title", flat=True)`.',
				en: '`JsonResponse({...})` is enough for a dict; the title list comes from `values_list("title", flat=True)`.'
			}
		],
		why: {
			fr: '`json.dumps` échappe tout ce qui n’est pas ASCII : le corps contient `\\u00e9`, et c’est `json.loads` côté client qui restitue « Dépossédés » — les exemples décodent donc le corps avant de le juger.',
			en: '`json.dumps` escapes everything non-ASCII: the body holds `\\u00e9`, and it is `json.loads` on the client side that restores “Dépossédés” — the examples therefore decode the body before grading it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Créer depuis un corps JSON', en: 'Create from a JSON body' },
		signature: 'def create(request):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Lis le corps JSON de la requête. S’il n’a pas de clé `title`, rends une `JsonResponse` 400 avec `{"error": "title"}` ; sinon une `JsonResponse` 201 avec `{"title": <valeur reçue>}`.',
			en: 'Read the request’s JSON body. When it has no `title` key, return a 400 `JsonResponse` with `{"error": "title"}`; otherwise a 201 `JsonResponse` with `{"title": <received value>}`.'
		},
		examples: [
			[
				'create(RequestFactory().post("/", data=\'{"title": "Dune"}\', content_type="application/json")).status_code',
				'201'
			],
			[
				'create(RequestFactory().post("/", data="{}", content_type="application/json")).content',
				'b\'{"error": "title"}\''
			]
		],
		solution:
			'payload = json.loads(request.body or b"{}")\nif "title" not in payload:\n    return JsonResponse({"error": "title"}, status=400)\nreturn JsonResponse({"title": payload["title"]}, status=201)',
		hints: [
			{
				fr: '`request.POST` est vide pour du JSON : le corps brut se lit sur `request.body`, pas sur le dict de formulaire.',
				en: '`request.POST` is empty for JSON: the raw body is read from `request.body`, not from the form dict.'
			},
			{
				fr: '`json.loads(request.body)` décode, `status=` porte le code, et `in` teste la clé sans lever.',
				en: '`json.loads(request.body)` decodes, `status=` carries the code, and `in` tests the key without raising.'
			}
		],
		why: {
			fr: 'Un corps JSON n’est pas un formulaire : c’est `request.body` et `json.loads` qui le lisent, et c’est la vue qui décide du code — 400 pour une entrée incomplète, 201 pour une création.',
			en: 'A JSON body is not a form: `request.body` and `json.loads` read it, and the view decides the code — 400 for an incomplete input, 201 for a creation.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une page de résultats', en: 'A page of results' },
		signature: 'def page(number, size):',
		prompt: {
			fr: 'Rends le dict `{"count": <total>, "results": [<titres de la page>]}` pour la page `number` (à partir de 1) de `size` livres, dans l’ordre par défaut du modèle.',
			en: 'Return the dict `{"count": <total>, "results": [<titles of the page>]}` for page `number` (starting at 1) of `size` books, in the model’s default order.'
		},
		examples: [
			[
				'page(1, 2)',
				"{'count': 6, 'results': ['La Main gauche de la nuit', 'Les Dépossédés']}"
			],
			['page(4, 2)', "{'count': 6, 'results': []}"]
		],
		solution:
			"start = (number - 1) * size\ntitles = list(Book.objects.values_list('title', flat=True)[start:start + size])\nreturn {'count': Book.objects.count(), 'results': titles}",
		hints: [
			{
				fr: 'Une pagination, c’est deux nombres : un décalage calculé depuis la page, et une limite qui est la taille.',
				en: 'Pagination is two numbers: an offset computed from the page, and a limit that is the size.'
			},
			{
				fr: 'Le découpage `[start:start + size]` devient `LIMIT/OFFSET`, et `count()` reste le total de la table.',
				en: 'The `[start:start + size]` slice becomes `LIMIT/OFFSET`, and `count()` stays the table total.'
			}
		],
		why: {
			fr: 'La dernière page rend moins de lignes que `size`, sans erreur : un découpage hors bornes est vide, ce qui est exactement le comportement attendu d’une page.',
			en: 'The last page returns fewer rows than `size`, without an error: an out-of-range slice is empty, which is exactly what a page should do.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Verbe et corps', en: 'Verb and body' },
		signature: 'def handle(request):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Réponds 405 avec `{"error": "method"}` à tout verbe autre que `POST`, 400 avec `{"error": "json"}` à un corps qui n’est pas du JSON, et 201 avec `{"ok": true}` sinon.',
			en: 'Answer 405 with `{"error": "method"}` to any verb other than `POST`, 400 with `{"error": "json"}` to a body that is not JSON, and 201 with `{"ok": true}` otherwise.'
		},
		examples: [
			[
				'handle(RequestFactory().get("/")).content',
				'b\'{"error": "method"}\''
			],
			[
				'handle(RequestFactory().post("/", data="{pas du json", content_type="application/json")).status_code',
				'400'
			]
		],
		solution:
			'if request.method != "POST":\n    return JsonResponse({"error": "method"}, status=405)\ntry:\n    json.loads(request.body)\nexcept json.JSONDecodeError:\n    return JsonResponse({"error": "json"}, status=400)\nreturn JsonResponse({"ok": True}, status=201)',
		hints: [
			{
				fr: 'Trois issues, donc deux sorties anticipées : le verbe d’abord, le décodage ensuite.',
				en: 'Three outcomes, hence two early returns: the verb first, the decoding next.'
			},
			{
				fr: '`json.loads` lève `json.JSONDecodeError` sur un corps invalide : c’est cette exception précise qu’il faut attraper.',
				en: '`json.loads` raises `json.JSONDecodeError` on an invalid body: that is the precise exception to catch.'
			}
		],
		why: {
			fr: 'Un décodage raté est une erreur du client, donc 400 ; un verbe inattendu est une erreur de contrat, donc 405 — les deux codes disent des choses différentes, et aucun n’est un 500.',
			en: 'A failed decode is a client error, hence 400; an unexpected verb is a contract error, hence 405 — the two codes say different things, and neither is a 500.'
		}
	})
];
