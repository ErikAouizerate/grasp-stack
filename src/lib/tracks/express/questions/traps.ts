import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une route est déclarée `app.get("/health", h)`. Que répond `GET /HEALTH` ?',
			en: 'A route is declared `app.get("/health", h)`. What does `GET /HEALTH` answer?'
		},
		[
			{
				fr: 'La même réponse : la casse ne compte pas par défaut',
				en: 'The same answer: case does not count by default'
			},
			'404',
			{ fr: 'Une redirection 301 vers `/health`', en: 'A 301 redirect to `/health`' },
			{ fr: '400 : chemin invalide', en: '400: invalid path' }
		],
		0,
		{
			fr: 'Sans `case sensitive routing`, Express compare les chemins en ignorant la casse : c’est ce réglage qui distingue `/health` de `/HEALTH`.',
			en: 'Without `case sensitive routing`, Express compares paths ignoring case: that setting is what tells `/health` from `/HEALTH`.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.sendFile("logo.png")`, sans option `root` : que fait Express ?',
			en: '`res.sendFile("logo.png")`, with no `root` option: what does Express do?'
		},
		[
			{
				fr: 'Il lève une `TypeError` : le chemin doit être absolu ou avoir un `root`',
				en: 'It throws a `TypeError`: the path must be absolute or carry a `root`'
			},
			{
				fr: 'Il sert le fichier depuis le dossier du projet',
				en: 'It serves the file from the project directory'
			},
			{ fr: 'Il répond 404', en: 'It answers 404' },
			{ fr: 'Il répond 500 sans lever d’exception', en: 'It answers 500 without throwing' }
		],
		0,
		{
			fr: 'Un chemin relatif est refusé avant toute lecture : `sendFile` veut un chemin absolu, ou l’option `root` qui dit depuis où résoudre le relatif.',
			en: 'A relative path is refused before any read: `sendFile` wants an absolute path, or the `root` option that says where to resolve the relative one from.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`res.end("ok")` contre `res.send("ok")` : quelle différence sur le réseau ?',
			en: '`res.end("ok")` versus `res.send("ok")`: what differs on the wire?'
		},
		[
			{
				fr: '`end` n’ajoute ni `Content-Type` ni `ETag`',
				en: '`end` adds neither `Content-Type` nor `ETag`'
			},
			{ fr: '`end` envoie le corps sans statut', en: '`end` sends the body without a status' },
			{ fr: '`send` n’envoie rien pour une chaîne', en: '`send` sends nothing for a string' },
			{
				fr: 'Aucune : `send` appelle `end` à l’identique',
				en: 'None: `send` calls `end` unchanged'
			}
		],
		0,
		{
			fr: '`send` choisit un type, un charset, un `Content-Length` et un `ETag` avant d’appeler `end` ; `res.end` écrit les octets bruts, sans rien en-têter.',
			en: '`send` picks a type, a charset, a `Content-Length` and an `ETag` before calling `end`; `res.end` writes the raw bytes, with no header around them.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Une app déclare `app.get("/p", h)` et `app.post("/p", h2)`, aucun `OPTIONS`. Que répond `OPTIONS /p` ?',
			en: 'An app declares `app.get("/p", h)` and `app.post("/p", h2)`, no `OPTIONS`. What does `OPTIONS /p` answer?'
		},
		[
			{ fr: '200 avec `Allow: GET, HEAD, POST`', en: '200 with `Allow: GET, HEAD, POST`' },
			{ fr: '404 : rien ne gère `OPTIONS`', en: '404: nothing handles `OPTIONS`' },
			{ fr: '405 avec `Allow`', en: '405 with `Allow`' },
			{ fr: '200 sans en-tête `Allow`', en: '200 with no `Allow` header' }
		],
		0,
		{
			fr: 'Le routeur répond lui-même aux `OPTIONS` quand une route correspond : il liste les méthodes de ce chemin dans `Allow`, et `app.get` y compte aussi `HEAD`.',
			en: 'The router answers `OPTIONS` itself when a route matches: it lists that path’s methods in `Allow`, and `app.get` counts `HEAD` too.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.cookie("sid", "a b")`, sans option : quel en-tête part ?',
			en: '`res.cookie("sid", "a b")`, with no options: what header leaves?'
		},
		['`sid=a%20b; Path=/`', '`sid=a b`', '`sid=a%20b; Path=/; HttpOnly`', '`sid=a+b; Path=/`'],
		0,
		{
			fr: 'La valeur passe par `encodeURIComponent` et `Path=/` est le défaut : `HttpOnly` ne s’ajoute que si l’option est écrite.',
			en: 'The value goes through `encodeURIComponent` and `Path=/` is the default: `HttpOnly` is only added when the option is written.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Deux routes déclarent `/u/:id`, la première sort par `next("route")`, et `app.param("id", h)` compte ses appels. Combien de fois `h` tourne-t-il pour une requête ?',
			en: 'Two routes declare `/u/:id`, the first leaves with `next("route")`, and `app.param("id", h)` counts its calls. How many times does `h` run for one request?'
		},
		[
			{
				fr: 'Une fois : le routeur charge le paramètre pour la requête',
				en: 'Once: the router loads the parameter once per request'
			},
			{ fr: 'Deux fois : une par route', en: 'Twice: once per route' },
			{
				fr: 'Aucune : `next("route")` saute le chargement',
				en: 'None: `next("route")` skips the load'
			},
			{ fr: 'Deux fois, puis la seconde route est sautée', en: 'Twice, then the second route is skipped' }
		],
		0,
		{
			fr: 'Un crochet de paramètre tourne une fois par requête, même quand plusieurs routes déclarent ce `:id` : le routeur garde la valeur qu’il a déjà chargée.',
			en: 'A parameter callback runs once per request, even when several routes declare that `:id`: the router keeps the value it already loaded.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un routeur est monté, puis une route lui est ajoutée : `app.use("/r", r); r.get("/x", h);`. Que répond `GET /r/x` ?',
			en: 'A router is mounted, then a route is added to it: `app.use("/r", r); r.get("/x", h);`. What does `GET /r/x` answer?'
		},
		[
			{
				fr: 'La réponse de `h` : le montage garde une référence, il ne copie rien',
				en: '`h`’s answer: mounting keeps a reference, it copies nothing'
			},
			{ fr: '404 : la route est arrivée après le montage', en: '404: the route came after the mount' },
			{ fr: 'Une erreur à la première requête', en: 'An error on the first request' },
			{ fr: '200 avec un corps vide', en: '200 with an empty body' }
		],
		0,
		{
			fr: '`app.use` enregistre une référence au routeur, pas une copie de ses routes : celles ajoutées après le montage sont dans la pile dès la requête suivante.',
			en: '`app.use` records a reference to the router, not a copy of its routes: the ones added after the mount are in the stack from the next request on.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un code écrit pour Express 4 fait `res.json(500, { error: "boom" })`. Que reçoit le client en Express 5 ?',
			en: 'Code written for Express 4 runs `res.json(500, { error: "boom" })`. What does the client receive in Express 5?'
		},
		[
			{ fr: '200 avec le corps `500`', en: '200 with the body `500`' },
			{ fr: '500 avec `{"error":"boom"}`', en: '500 with `{"error":"boom"}`' },
			{ fr: '200 avec `{"error":"boom"}`', en: '200 with `{"error":"boom"}`' },
			{ fr: 'Une `TypeError` : deux arguments sont refusés', en: 'A `TypeError`: two arguments are refused' }
		],
		0,
		{
			fr: 'En Express 5, `json` et `send` ne lisent qu’un argument : l’objet est ignoré, le nombre devient le corps, et le statut reste `200` tant que `res.status` ne l’a pas posé.',
			en: 'In Express 5, `json` and `send` read one argument only: the object is ignored, the number becomes the body, and the status stays `200` until `res.status` sets it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un middleware écrit `try { next(); } catch (e) { res.status(418).send("caught"); }` et la route qui suit lève. Que reçoit le client ?',
			en: 'A middleware writes `try { next(); } catch (e) { res.status(418).send("caught"); }` and the route after it throws. What does the client receive?'
		},
		['500', '418', { fr: 'Rien : la requête reste ouverte', en: 'Nothing: the request stays open' }, '200'],
		0,
		{
			fr: 'Express appelle le gestionnaire dans son propre `try` et transforme l’exception en `next(err)` : elle ne remonte jamais jusqu’au `catch` posé autour de `next()`.',
			en: 'Express calls the handler inside its own `try` and turns the exception into `next(err)`: it never travels back up to the `catch` wrapped around `next()`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`req.param("id")`, qu’on trouve encore dans du code Express 4 : que fait-il en Express 5 ?',
			en: '`req.param("id")`, still found in Express 4 code: what does it do in Express 5?'
		},
		[
			{ fr: 'Une `TypeError` : la méthode n’existe plus', en: 'A `TypeError`: the method is gone' },
			{ fr: 'Il rend `req.params.id`', en: 'It returns `req.params.id`' },
			{ fr: 'Il rend `req.query.id`', en: 'It returns `req.query.id`' },
			{ fr: 'Un avertissement de dépréciation, puis la valeur', en: 'A deprecation warning, then the value' }
		],
		0,
		{
			fr: 'Express 5 a retiré `req.param` : la lecture passe par `req.params` ou `req.query`, et un appel oublié lève avant que la route n’ait répondu.',
			en: 'Express 5 removed `req.param`: reading goes through `req.params` or `req.query`, and a forgotten call throws before the route has answered.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`app.get("/ab?cd", h)` dans une app Express 5 : que se passe-t-il au démarrage ?',
			en: '`app.get("/ab?cd", h)` in an Express 5 app: what happens at startup?'
		},
		[
			{ fr: '`TypeError: Unexpected ? at index 3`', en: '`TypeError: Unexpected ? at index 3`' },
			{
				fr: 'La route couvre `/abcd` et `/abd`',
				en: 'The route covers `/abcd` and `/abd`'
			},
			{
				fr: '`?` devient un caractère littéral du chemin',
				en: '`?` becomes a literal character of the path'
			},
			{ fr: 'Rien : la chaîne est compilée en expression régulière', en: 'Nothing: the string is compiled as a regular expression' }
		],
		0,
		{
			fr: 'path-to-regexp 8 a retiré les modificateurs `?` et `+` d’Express 4 : un segment optionnel s’écrit entre accolades, `/:id{/:format}`, et la forme `?` lève au lieu de correspondre.',
			en: 'path-to-regexp 8 dropped the `?` and `+` modifiers of Express 4: an optional segment is written between braces, `/:id{/:format}`, and the `?` form throws instead of matching.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un gestionnaire planifie `setTimeout(() => { throw new Error("late"); }, 10)` et ne répond pas. Que fait Express 5 ?',
			en: 'A handler schedules `setTimeout(() => { throw new Error("late"); }, 10)` and never answers. What does Express 5 do?'
		},
		[
			{
				fr: 'Rien : l’exception sort de la boucle et tue le process',
				en: 'Nothing: the exception leaves the loop and kills the process'
			},
			{ fr: 'Il l’attrape et répond 500', en: 'It catches it and answers 500' },
			{
				fr: 'Il l’attrape et la journalise, la réponse reste ouverte',
				en: 'It catches and logs it, the response stays open'
			},
			{ fr: 'Il répond 500 et le process continue', en: 'It answers 500 and the process keeps running' }
		],
		0,
		{
			fr: 'Express n’attrape que ce qu’un gestionnaire lève pendant son appel, ou rejette dans la promesse qu’il rend : un `throw` dans un rappel de minuteur n’est plus sur cette pile, et le process tombe.',
			en: 'Express only catches what a handler throws during its call, or rejects in the promise it returns: a `throw` inside a timer callback is no longer on that stack, and the process dies.'
		},
		{ mono: true }
	)
];
