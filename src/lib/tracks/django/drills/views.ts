import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Une vue qui répond', en: 'A view that answers' },
		signature: 'def hello(request):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Rends une `HttpResponse` qui dit `bonjour ` suivi du paramètre `name` de l’URL, ou `bonjour toi` quand il manque.',
			en: 'Return an `HttpResponse` saying `bonjour ` followed by the URL’s `name` parameter, or `bonjour toi` when it is missing.'
		},
		examples: [
			['hello(RequestFactory().get("/?name=Ada")).content', "b'bonjour Ada'"],
			['hello(RequestFactory().get("/")).content', "b'bonjour toi'"]
		],
		solution: "return HttpResponse(f\"bonjour {request.GET.get('name', 'toi')}\")",
		hints: [
			{
				fr: 'Le paramètre manque souvent : c’est le défaut de `get()` qui évite l’exception, pas un `try`.',
				en: 'The parameter is often missing: `get()`’s default avoids the exception, not a `try`.'
			},
			{
				fr: '`request.GET.get("name", "toi")` rend la valeur ou le défaut ; `HttpResponse` prend une chaîne.',
				en: '`request.GET.get("name", "toi")` returns the value or the default; `HttpResponse` takes a string.'
			}
		],
		why: {
			fr: '`.content` est un `bytes` : la réponse sérialise la chaîne en UTF-8, et c’est ce corps-là que le client reçoit — d’où le `b` dans l’attendu.',
			en: '`.content` is `bytes`: the response encodes the string as UTF-8, and that body is what the client receives — hence the `b` in the expected value.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une vue JSON', en: 'A JSON view' },
		signature: 'def counts(request):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Rends une `JsonResponse` de la forme `{"books": <nombre de livres>, "authors": <nombre d’auteurs>}`, dans cet ordre de clés.',
			en: 'Return a `JsonResponse` shaped `{"books": <number of books>, "authors": <number of authors>}`, with that key order.'
		},
		examples: [
			['counts(RequestFactory().get("/")).content', 'b\'{"books": 6, "authors": 4}\''],
			['counts(RequestFactory().get("/")).status_code', '200']
		],
		solution:
			'return JsonResponse({"books": Book.objects.count(), "authors": Author.objects.count()})',
		hints: [
			{
				fr: 'Deux comptes, un seul corps : chaque `count()` est une requête, et le dict garde l’ordre d’écriture.',
				en: 'Two counts, one body: each `count()` is a query, and the dict keeps insertion order.'
			},
			{
				fr: '`JsonResponse({...})` suffit pour un dict ; `json.dumps` et `content_type` sont déjà pris en charge.',
				en: '`JsonResponse({...})` is enough for a dict; `json.dumps` and `content_type` are already handled.'
			}
		],
		why: {
			fr: '`JsonResponse` pose `Content-Type: application/json`, un statut 200 et l’espacement par défaut de `json.dumps` (`{"books": 6}`) : l’ordre des clés suit le dict, rien n’est trié.',
			en: '`JsonResponse` sets `Content-Type: application/json`, a 200 status and `json.dumps`’ default spacing (`{"books": 6}`): key order follows the dict, nothing is sorted.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Détail ou 404', en: 'Detail or 404' },
		signature: 'def detail(request, pk):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Rends une `HttpResponse` avec le titre du livre `pk`, et laisse le raccourci lever quand il n’existe pas. Rends l’exception attendue dans le second exemple.',
			en: 'Return an `HttpResponse` with the title of book `pk`, and let the shortcut raise when it does not exist. Expect that exception in the second example.'
		},
		examples: [
			['detail(RequestFactory().get("/"), 2).content', "b'La Main gauche de la nuit'"],
			['detail(RequestFactory().get("/"), 99)', 'Http404']
		],
		solution: 'book = get_object_or_404(Book, pk=pk)\nreturn HttpResponse(book.title)',
		hints: [
			{
				fr: 'Un raccourci existe pour « objet ou 404 » : il lève une exception que Django traduit en page d’erreur.',
				en: 'A shortcut exists for “object or 404”: it raises an exception Django turns into an error page.'
			},
			{
				fr: '`get_object_or_404(Book, pk=pk)` remplace le `get` et l’`except Book.DoesNotExist`.',
				en: '`get_object_or_404(Book, pk=pk)` replaces the `get` and the `except Book.DoesNotExist`.'
			}
		],
		why: {
			fr: 'Le raccourci traduit `DoesNotExist` en `Http404`, et c’est `django.views` qui répond : dans un drill, l’exception remonte donc au lieu de produire une page.',
			en: 'The shortcut turns `DoesNotExist` into `Http404`, and it is `django.views` that answers: inside a drill the exception surfaces instead of producing a page.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Verbe refusé', en: 'Refused verb' },
		signature: 'def write_only(request):',
		setup: ['from django.test import RequestFactory'],
		prompt: {
			fr: 'Rends une `HttpResponse` qui contient la méthode reçue, et réponds 405 à tout verbe autre que `POST` — sans décorateur.',
			en: 'Return an `HttpResponse` holding the received method, and answer 405 to any verb other than `POST` — with no decorator.'
		},
		examples: [
			['write_only(RequestFactory().post("/")).content', "b'POST'"],
			['write_only(RequestFactory().get("/")).status_code', '405']
		],
		solution:
			'if request.method != "POST":\n    return HttpResponse(status=405)\nreturn HttpResponse(request.method)',
		hints: [
			{
				fr: 'Le refus est une réponse comme une autre : c’est un `return`, pas une exception.',
				en: 'A refusal is a response like any other: it is a `return`, not an exception.'
			},
			{
				fr: '`HttpResponse(status=405)` construit une réponse vide, et `request.method` est déjà en majuscules.',
				en: '`HttpResponse(status=405)` builds an empty response, and `request.method` is already upper case.'
			}
		],
		why: {
			fr: 'Le corps de la vue décide du verbe avec `request.method` ; dans un vrai projet c’est `@require_POST` qui répond 405 avant d’entrer dans la vue.',
			en: 'The view body decides the verb on `request.method`; in a real project `@require_POST` answers 405 before entering the view.'
		}
	})
];
