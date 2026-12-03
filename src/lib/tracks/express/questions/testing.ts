import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un test envoie sa requête en mémoire plutôt que par `app.listen` sur un port. Pourquoi ?',
			en: 'A test sends its request in memory instead of through `app.listen` on a port. Why?'
		},
		[
			{
				fr: 'Aucun port à réserver, aucune attente réseau : la promesse résout quand la réponse est finie',
				en: 'No port to reserve, no network wait: the promise resolves when the answer is complete'
			},
			{ fr: 'Un test n’a pas le droit d’ouvrir de port', en: 'A test is not allowed to open a port' },
			{ fr: 'Ça retire les middleware de la pile', en: 'It removes middleware from the stack' },
			{ fr: '`app.listen` ne fonctionne pas sous Node', en: '`app.listen` does not work under Node' }
		],
		0,
		{
			fr: 'Un port est une ressource partagée qu’il faut libérer et une attente qui dépend de la machine ; une requête en mémoire n’a ni l’un ni l’autre.',
			en: 'A port is a shared resource to release and a wait that depends on the machine; an in-memory request has neither.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un gestionnaire fait seulement `res.send("ok")`, sans `res.status`. Quel statut le test lit-il ?',
			en: 'A handler only does `res.send("ok")`, with no `res.status`. What status does the test read?'
		},
		['200', '204', '404', '500'],
		0,
		{
			fr: 'Le statut de départ d’une réponse est `200` : l’absence de `res.status` ne se voit pas, elle se lit comme une réussite.',
			en: 'A response starts at `200`: a missing `res.status` is invisible, it reads as a success.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`res.redirect("/login")`, et le test ne suit pas la redirection. Que lit-il ?',
			en: '`res.redirect("/login")`, and the test does not follow the redirect. What does it read?'
		},
		[
			{ fr: 'Un statut 302 et un en-tête `Location` valant `/login`', en: 'A 302 status and a `Location` header set to `/login`' },
			{ fr: 'Un statut 301 et un en-tête `Location` valant `/login`', en: 'A 301 status and a `Location` header set to `/login`' },
			{ fr: 'Un 200 avec `/login` dans le corps', en: 'A 200 with `/login` in the body' },
			{ fr: 'Un 302 sans `Location`', en: 'A 302 with no `Location`' }
		],
		0,
		{
			fr: '`res.redirect` répond `302` par défaut et met la cible dans `Location` : c’est cette réponse que le test lit, pas la page visée.',
			en: '`res.redirect` answers `302` by default and puts the target in `Location`: that response is what the test reads, not the page aimed at.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un test vérifie que `x-powered-by` est absent. Que faut-il faire pour que ce soit vrai ?',
			en: 'A test checks that `x-powered-by` is absent. What makes that true?'
		},
		[
			{ fr: '`app.disable("x-powered-by")` sur l’app testée', en: '`app.disable("x-powered-by")` on the app under test' },
			{ fr: 'Rien : Express n’envoie pas cet en-tête', en: 'Nothing: Express does not send that header' },
			{
				fr: '`res.setHeader("x-powered-by", "")` dans un middleware',
				en: '`res.setHeader("x-powered-by", "")` in a middleware'
			},
			{ fr: '`app.set("env", "test")`', en: '`app.set("env", "test")`' }
		],
		0,
		{
			fr: 'Express ajoute `X-Powered-By: Express` à toute réponse, et le poser à vide laisse l’en-tête en place : seule l’option de l’app le coupe.',
			en: 'Express adds `X-Powered-By: Express` to every response, and setting it empty keeps the header there: only the app option removes it.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.json({ ok: true })` : un test compare `headers["content-type"] === "application/json"`. Que se passe-t-il ?',
			en: '`res.json({ ok: true })`: a test compares `headers["content-type"] === "application/json"`. What happens?'
		},
		[
			{
				fr: 'L’assertion échoue : la valeur est `application/json; charset=utf-8`',
				en: 'The assertion fails: the value is `application/json; charset=utf-8`'
			},
			{ fr: 'Elle passe', en: 'It passes' },
			{ fr: 'Elle échoue : la valeur est `text/json`', en: 'It fails: the value is `text/json`' },
			{ fr: 'Le corps est du texte, pas du JSON', en: 'The body is text, not JSON' }
		],
		0,
		{
			fr: '`res.json` annonce le type avec son charset : une égalité stricte sur `application/json` est fausse, il faut chercher le préfixe.',
			en: '`res.json` announces the type with its charset: a strict equality against `application/json` is false, the prefix has to be matched.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un test envoie `{ name: "ada" }` sans en-tête `content-type`, et l’app monte `express.json()`. Que vaut `req.body` ?',
			en: 'A test sends `{ name: "ada" }` with no `content-type` header, and the app mounts `express.json()`. What is `req.body`?'
		},
		[
			{ fr: '`undefined` : le parseur ne lit qu’un corps annoncé JSON', en: '`undefined`: the parser only reads a body announced as JSON' },
			{ fr: '`{ name: "ada" }`', en: '`{ name: "ada" }`' },
			{ fr: '`{}`', en: '`{}`' },
			{ fr: 'Une erreur `400` du parseur', en: 'A `400` error from the parser' }
		],
		0,
		{
			fr: '`express.json()` se déclenche sur le `Content-Type` : un test qui oublie l’en-tête n’envoie pas du JSON, il envoie du texte que rien ne lit.',
			en: '`express.json()` triggers on `Content-Type`: a test that forgets the header does not send JSON, it sends text nothing reads.'
		}
	),
	q(
		'moyen',
		{
			fr: '`res.type("text/csv").send("a,b")` : que vaut `(await request(routes, { url: "/r" })).json` ?',
			en: '`res.type("text/csv").send("a,b")`: what is `(await request(routes, { url: "/r" })).json`?'
		},
		[
			{ fr: '`null` : le type ne dit pas JSON', en: '`null`: the type does not say JSON' },
			{ fr: '`"a,b"`', en: '`"a,b"`' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: '`["a", "b"]`', en: '`["a", "b"]`' }
		],
		0,
		{
			fr: 'Le helper ne parse que ce que le `Content-Type` annonce comme JSON : le corps d’un CSV se lit dans `text`, et `json` reste `null`.',
			en: 'The helper only parses what `Content-Type` announces as JSON: a CSV body is read from `text`, and `json` stays `null`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`res.set("X-Total", "2")` : comment un test lit-il cet en-tête dans `headers` ?',
			en: '`res.set("X-Total", "2")`: how does a test read that header from `headers`?'
		},
		[
			{ fr: '`headers["x-total"]`, en minuscules', en: '`headers["x-total"]`, lowercased' },
			{ fr: '`headers["X-Total"]`, tel qu’il a été posé', en: '`headers["X-Total"]`, as it was set' },
			{ fr: 'Il n’y est pas : seuls les en-têtes reçus se lisent', en: 'It is not there: only received headers can be read' },
			{ fr: 'Il faut passer par `res.getHeader` sur la réponse', en: 'It takes `res.getHeader` on the response' }
		],
		0,
		{
			fr: 'Le protocole ne garde pas la casse : les noms d’en-têtes de réponse sortent en minuscules, et la valeur reste une chaîne.',
			en: 'The protocol does not keep the case: response header names come out lowercased, and the value stays a string.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un middleware pose `X-Total` puis appelle `next()`, et le chemin demandé n’a aucune route. Le test lit-il l’en-tête ?',
			en: 'A middleware sets `X-Total` then calls `next()`, and the requested path has no route. Does the test read the header?'
		},
		[
			{ fr: 'Oui : le 404 par défaut conclut la requête avec les en-têtes déjà posés', en: 'Yes: the default 404 ends the request with the headers already set' },
			{ fr: 'Non : une réponse d’erreur repart de zéro', en: 'No: an error response starts over' },
			{ fr: 'Non : sans route, la requête ne traverse aucun middleware', en: 'No: with no route the request crosses no middleware' },
			{ fr: 'Oui, mais seulement sur un 500', en: 'Yes, but only on a 500' }
		],
		0,
		{
			fr: 'Le `finalhandler` répond après toute la pile, sur la même réponse : les en-têtes posés par un middleware partent avec son 404.',
			en: 'The `finalhandler` answers after the whole stack, on the same response: the headers a middleware set leave with its 404.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une route `async` rejette après un `await`. Que lit le test ?',
			en: 'An `async` route rejects after an `await`. What does the test read?'
		},
		[
			{ fr: 'Un 500 : Express 5 attend la promesse et transmet le rejet', en: 'A 500: Express 5 awaits the promise and forwards the rejection' },
			{ fr: 'Une promesse rejetée, sans réponse', en: 'A rejected promise, with no response' },
			{ fr: 'Un 200 avec un corps vide', en: 'A 200 with an empty body' },
			{ fr: 'Un 400 : rejet de la route', en: 'A 400: the route rejected' }
		],
		0,
		{
			fr: 'Express 5 attend la promesse rendue par le gestionnaire : un rejet suit le chemin de `next(err)` et finit en 500 quand personne ne le traite.',
			en: 'Express 5 awaits the promise a handler returns: a rejection follows the `next(err)` path and ends as a 500 when nobody handles it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un compteur est déclaré au niveau du module et la route l’incrémente. Deux appels de `request` plus tard, que lit le test ?',
			en: 'A counter is declared at module level and the route increments it. Two `request` calls later, what does the test read?'
		},
		[
			{ fr: 'La valeur a continué de monter : le module n’est chargé qu’une fois', en: 'The value kept climbing: the module is loaded once' },
			{ fr: 'Elle repart de zéro : l’app est neuve à chaque appel', en: 'It starts over at zero: the app is new on every call' },
			{ fr: 'Une erreur : une app ne se construit pas deux fois', en: 'An error: an app cannot be built twice' },
			{ fr: 'La valeur du premier appel, gardée en cache', en: 'The first call’s value, cached' }
		],
		0,
		{
			fr: '`request` refait l’app mais pas le module : ce qui vit hors de l’app survit d’un exemple à l’autre, alors qu’`app.locals` repart à neuf.',
			en: '`request` rebuilds the app but not the module: what lives outside the app survives from one example to the next, while `app.locals` starts fresh.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un gestionnaire envoie deux fois, sans `return` : `res.send("a"); res.send("b");`. Que lit le test ?',
			en: 'A handler sends twice with no `return`: `res.send("a"); res.send("b");`. What does the test read?'
		},
		[
			{
				fr: 'Un 200 avec `a` : le second envoi échoue après le départ des en-têtes',
				en: 'A 200 with `a`: the second send fails after the headers left'
			},
			{ fr: '`ab` : les deux corps se suivent', en: '`ab`: both bodies follow each other' },
			{ fr: 'Un 500 : Express attrape la seconde erreur', en: 'A 500: Express catches the second error' },
			{ fr: 'Un 200 avec `b` : le dernier envoi gagne', en: 'A 200 with `b`: the last send wins' }
		],
		0,
		{
			fr: '`res.send` termine la réponse : le second appel lève `ERR_HTTP_HEADERS_SENT`, et une réponse partie ne peut plus changer de corps ni de statut.',
			en: '`res.send` ends the response: the second call raises `ERR_HTTP_HEADERS_SENT`, and a response already sent can change neither body nor status.'
		}
	)
];
