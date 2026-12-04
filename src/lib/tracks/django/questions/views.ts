import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une vue `def detail(request, pk)` retourne un dict au lieu d’une `HttpResponse`. Que se passe-t-il ?',
			en: 'A view `def detail(request, pk)` returns a dict instead of an `HttpResponse`. What happens?'
		},
		[
			{ fr: '`ValueError` : la vue doit renvoyer une réponse', en: '`ValueError`: the view must return a response' },
			{ fr: 'Django sérialise le dict en JSON', en: 'Django serialises the dict as JSON' },
			{ fr: 'Django le passe au template du même nom', en: 'Django passes it to the template of the same name' },
			{ fr: 'Le dict est converti en `HttpResponse` par `str()`', en: 'The dict is turned into an `HttpResponse` by `str()`' }
		],
		0,
		{
			fr: 'Une vue rend toujours un objet de réponse : `render(request, nom, contexte)` est ce qui transforme un contexte en `HttpResponse`. Un `None` est refusé (`ValueError`), un dict casse plus loin sur l’objet qui n’a pas les attributs d’une réponse.',
			en: 'A view always returns a response object: `render(request, name, context)` is what turns a context into `HttpResponse`. A `None` is refused (`ValueError`); a dict fails later, on an object missing a response’s attributes.'
		}
	),
	q(
		'facile',
		{
			fr: '`request.GET["page"]` quand l’URL ne contient pas `page` : que se passe-t-il ?',
			en: '`request.GET["page"]` when the URL holds no `page`: what happens?'
		},
		['`KeyError`, parce que `GET` est un `QueryDict`', '`None`', 'Une chaîne vide', '`IndexError`'],
		0,
		{
			fr: '`request.GET` est un `QueryDict` : l’accès par crochets lève sur une clé absente, `get("page")` rend `None`, `get("page", "1")` rend le défaut.',
			en: '`request.GET` is a `QueryDict`: bracket access raises on a missing key, `get("page")` returns `None`, `get("page", "1")` returns the default.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`get_object_or_404(Book, pk=99)` sur une clé absente : que lève cette fonction ?',
			en: '`get_object_or_404(Book, pk=99)` on a missing key: what does this function raise?'
		},
		['`Http404`, que Django traduit en réponse 404', '`Book.DoesNotExist`', '`ObjectDoesNotExist`', 'Une réponse 404 en retour normal'],
		0,
		{
			fr: 'Le raccourci traduit `DoesNotExist` en `Http404` : c’est la levée de `Http404` dans une vue qui devient une page 404, pas un retour.',
			en: 'The shortcut turns `DoesNotExist` into `Http404`: it is raising `Http404` inside a view that becomes a 404 page, not a return.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`JsonResponse({"ok": True})` : que contient le corps envoyé ?',
			en: '`JsonResponse({"ok": True})`: what does the sent body hold?'
		},
		[
			{ fr: '`{"ok": true}` avec un `Content-Type: application/json`', en: '`{"ok": true}` with a `Content-Type: application/json`' },
			{ fr: '`{"ok": True}` : le JSON de Python', en: '`{"ok": True}`: Python’s JSON' },
			{ fr: 'Une chaîne vide tant que `content_type` n’est pas passé', en: 'An empty string until `content_type` is passed' },
			{ fr: 'Du JSON seulement si l’objet est une liste', en: 'JSON only when the object is a list' }
		],
		0,
		{
			fr: '`JsonResponse` sérialise avec `json.dumps` et pose l’en-tête : un dict nu suffit, une liste demande `safe=False`.',
			en: '`JsonResponse` serialises with `json.dumps` and sets the header: a bare dict is enough, a list needs `safe=False`.'
		}
	),
	q(
		'difficile',
		{
			fr: '`JsonResponse([1, 2, 3])` : que se passe-t-il ?',
			en: '`JsonResponse([1, 2, 3])`: what happens?'
		},
		[
			{ fr: '`TypeError` : une liste exige `safe=False`', en: '`TypeError`: a list requires `safe=False`' },
			{ fr: 'La liste part en JSON', en: 'The list leaves as JSON' },
			{ fr: 'La liste est enveloppée dans un dict', en: 'The list is wrapped in a dict' },
			{ fr: '`ValueError` : seuls les dicts sont sérialisables', en: '`ValueError`: only dicts are serialisable' }
		],
		0,
		{
			fr: 'Le garde-fou `safe=True` par défaut date d’avant le JSON top-level : passer `safe=False` est explicite, et c’est la seule façon d’envoyer une liste.',
			en: 'The `safe=True` default predates top-level JSON: passing `safe=False` is explicit, and it is the only way to send a list.'
		}
	),
	q(
		'facile',
		{
			fr: '`reverse("book-detail", kwargs={"pk": 2})` : à quoi sert cette fonction dans une vue ?',
			en: '`reverse("book-detail", kwargs={"pk": 2})`: what is this function for in a view?'
		},
		[
			{ fr: 'Construire une URL depuis le nom de route, sans l’écrire', en: 'Building a URL from the route name, without writing it' },
			{ fr: 'Résoudre une URL entrante vers une vue', en: 'Resolving an incoming URL to a view' },
			{ fr: 'Recharger la page courante', en: 'Reloading the current page' },
			{ fr: 'Rediriger vers l’URL courante', en: 'Redirecting to the current URL' }
		],
		0,
		{
			fr: '`reverse` va du nom vers l’URL, `resolve` va de l’URL vers la vue : changer le motif d’URL ne casse alors que `urls.py`.',
			en: '`reverse` goes from the name to the URL, `resolve` from the URL to the view: changing the URL pattern then only touches `urls.py`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une vue par classe : comment une requête `POST` atteint-elle le code ?',
			en: 'A class-based view: how does a `POST` request reach the code?'
		},
		[
			{ fr: '`as_view()` appelle la méthode dont le nom est la méthode en minuscules', en: '`as_view()` calls the method named after the lowercase verb' },
			{ fr: '`dispatch()` appelle toujours `get()`', en: '`dispatch()` always calls `get()`' },
			{ fr: 'Le routeur appelle `post()` directement', en: 'The router calls `post()` directly' },
			{ fr: 'Il faut écrire un `if request.method == "POST"` dans `get()`', en: 'You must write `if request.method == "POST"` inside `get()`' }
		],
		0,
		{
			fr: '`View.dispatch()` cherche `self.post`, `self.get`… : une méthode absente produit un 405, ce qui est la façon normale de refuser un verbe.',
			en: '`View.dispatch()` looks for `self.post`, `self.get`…: a missing method produces a 405, which is the normal way to refuse a verb.'
		}
	),
	q(
		'facile',
		{
			fr: '`@require_POST` sur une vue appelée en `GET` : quelle réponse ?',
			en: '`@require_POST` on a view called with `GET`: which response?'
		},
		['405 Method Not Allowed', '404 Not Found', '403 Forbidden', '400 Bad Request'],
		0,
		{
			fr: 'Les décorateurs `require_*` répondent 405 : la route existe, c’est le verbe qui ne convient pas — 404 dirait que la ressource n’existe pas.',
			en: 'The `require_*` decorators answer 405: the route exists, it is the verb that does not fit — 404 would say the resource is missing.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`GET /livres/?page=2&page=3` : que rend `request.GET.getlist("page")` ?',
			en: '`GET /livres/?page=2&page=3`: what does `request.GET.getlist("page")` return?'
		},
		[
			{ fr: '`["2", "3"]`', en: '`["2", "3"]`' },
			{ fr: '`"3"`', en: '`"3"`' },
			{ fr: '`"2"`', en: '`"2"`' },
			{ fr: '`{"page": ["2", "3"]}`', en: '`{"page": ["2", "3"]}`' }
		],
		0,
		{
			fr: 'Un `QueryDict` garde toutes les valeurs d’une clé : `get()` rend la dernière, `getlist()` les rend toutes.',
			en: 'A `QueryDict` keeps every value of a key: `get()` returns the last one, `getlist()` returns them all.'
		}
	),
	q(
		'moyen',
		{
			fr: '`request.POST` dans une vue qui reçoit un corps JSON (`Content-Type: application/json`) : que contient-il ?',
			en: '`request.POST` in a view receiving a JSON body (`Content-Type: application/json`): what does it hold?'
		},
		[
			{ fr: 'Un `QueryDict` vide : le JSON n’est pas un formulaire', en: 'An empty `QueryDict`: JSON is not a form' },
			{ fr: 'Les clés du JSON', en: 'The JSON keys' },
			{ fr: 'Le corps brut', en: 'The raw body' },
			{ fr: '`None`', en: '`None`' }
		],
		0,
		{
			fr: '`POST` n’est peuplé que pour un formulaire urlencodé ou multipart : un corps JSON se lit dans `request.body` puis se décode avec `json.loads`.',
			en: '`POST` is only populated for a urlencoded or multipart form: a JSON body is read from `request.body` then decoded with `json.loads`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle réponse redirige proprement vers une URL construite par `reverse` ?',
			en: 'Which response redirects cleanly to a URL built by `reverse`?'
		},
		['HttpResponseRedirect(reverse("book-list"))', 'HttpResponse(status=301)', 'JsonResponse({"url": …})', 'HttpResponseRedirect(request.path)'],
		0,
		{
			fr: 'Une redirection est un 302 avec un en-tête `Location` : `HttpResponseRedirect` (ou `redirect`, qui accepte un nom de route) le construit pour vous.',
			en: 'A redirect is a 302 with a `Location` header: `HttpResponseRedirect` (or `redirect`, which accepts a route name) builds it for you.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Deux vues déclarent le même `name` dans `urls.py` : que se passe-t-il ?',
			en: 'Two views declare the same `name` in `urls.py`: what happens?'
		},
		[
			{ fr: '`reverse` rend la dernière déclarée, sans erreur', en: '`reverse` returns the last one declared, without an error' },
			{ fr: 'Django refuse de démarrer', en: 'Django refuses to start' },
			{ fr: '`reverse` lève `NoReverseMatch`', en: '`reverse` raises `NoReverseMatch`' },
			{ fr: 'Les deux motifs deviennent interchangeables', en: 'Both patterns become interchangeable' }
		],
		0,
		{
			fr: 'Les noms ne sont pas uniques aux yeux de Django : le dernier gagne silencieusement, et un `reverse` renvoie une URL qui n’est pas celle qu’on croit.',
			en: 'Names are not unique to Django: the last one wins silently, and a `reverse` returns a URL that is not the one you think.'
		}
	),
	q(
		'moyen',
		{
			fr: '`render(request, "detail.html", {"book": book})` : que fait vraiment `render` ?',
			en: '`render(request, "detail.html", {"book": book})`: what does `render` really do?'
		},
		[
			{ fr: 'Il charge le template, le rend avec le contexte et renvoie une `HttpResponse`', en: 'It loads the template, renders it with the context and returns an `HttpResponse`' },
			{ fr: 'Il renvoie le nom du template au navigateur', en: 'It returns the template name to the browser' },
			{ fr: 'Il redirige vers le template', en: 'It redirects to the template' },
			{ fr: 'Il sérialise le contexte en JSON', en: 'It serialises the context as JSON' }
		],
		0,
		{
			fr: '`render` est un raccourci : `loader.get_template(...).render(context, request)` puis `HttpResponse` — rien de magique, et le contexte doit être un dict.',
			en: '`render` is a shortcut: `loader.get_template(...).render(context, request)` then `HttpResponse` — nothing magic, and the context must be a dict.'
		}
	)
];
