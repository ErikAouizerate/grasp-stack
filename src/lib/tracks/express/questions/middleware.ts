import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un `app.use(h)` est déclaré après toutes les routes. Que fait `h` sur un chemin qu’une route traite ?',
			en: 'An `app.use(h)` is declared after every route. What does `h` do on a path a route handles?'
		},
		[
			{ fr: 'Rien : la route répond avant d’y arriver', en: 'Nothing: the route answers before reaching it' },
			{ fr: 'Il s’exécute avant la route', en: 'It runs before the route' },
			{ fr: 'Il s’exécute après, une fois la réponse partie', en: 'It runs after, once the response has left' },
			{ fr: 'Il répond une seconde fois', en: 'It answers a second time' }
		],
		0,
		{
			fr: 'La pile se parcourt dans l’ordre de déclaration et une route qui répond termine la requête : une couche déclarée après elle n’est jamais atteinte pour ce chemin.',
			en: 'The stack runs in declaration order and a route that answers ends the request: a layer declared after it is never reached for that path.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un `app.use((req, res) => res.status(401).send("stop"))` est déclaré avant une route qui correspond au chemin. Que reçoit le client ?',
			en: 'An `app.use((req, res) => res.status(401).send("stop"))` is declared before a route that matches the path. What does the client receive?'
		},
		[
			{ fr: 'Le 401 et `stop` : la route n’est jamais atteinte', en: 'The 401 and `stop`: the route is never reached' },
			{ fr: 'La réponse de la route', en: 'The route’s response' },
			{ fr: '404 : aucune route n’a correspondu', en: '404: no route matched' },
			{ fr: '500 : deux réponses sont parties', en: '500: two responses left' }
		],
		0,
		{
			fr: 'C’est `next()` qui rend la main : une couche qui répond sans l’appeler arrête la pile là, route comprise.',
			en: '`next()` is what hands over: a layer that answers without calling it stops the stack there, route included.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un middleware appelle `next()` et aucune couche n’est déclarée après lui. Que répond l’app sur une requête qu’aucune route ne traite ?',
			en: 'A middleware calls `next()` and no layer is declared after it. What does the app answer to a request no route handles?'
		},
		[
			{ fr: '404 avec `Cannot GET /x` dans le corps', en: '404 with `Cannot GET /x` in the body' },
			{ fr: '200 avec un corps vide', en: '200 with an empty body' },
			{ fr: '500 : la requête n’a pas été terminée', en: '500: the request was not ended' },
			{ fr: 'Rien : la connexion reste ouverte', en: 'Nothing: the connection stays open' }
		],
		0,
		{
			fr: '`next()` sans couche suivante rend la main au `finalhandler` d’Express, qui répond 404 en HTML : `next()` ne termine rien, il passe.',
			en: '`next()` with no next layer hands back to Express’ `finalhandler`, which answers 404 in HTML: `next()` ends nothing, it passes on.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que vaut `tag` sur `GET /x` ?\n\n```js\napp.use((req, res, next) => {\n  next();\n  res.locals.tag = "late";\n});\napp.get("/x", (req, res) => res.json({ tag: res.locals.tag ?? null }));\n```',
			en: 'What is `tag` on `GET /x`?\n\n```js\napp.use((req, res, next) => {\n  next();\n  res.locals.tag = "late";\n});\napp.get("/x", (req, res) => res.json({ tag: res.locals.tag ?? null }));\n```'
		},
		['null', '"late"', 'undefined', '500'],
		0,
		{
			fr: '`next()` rend la main de façon synchrone : la route a déjà formé la réponse quand la ligne d’après s’exécute, et son `tag` reste `null`.',
			en: '`next()` hands over synchronously: the route has already built its response when the next line runs, and its `tag` stays `null`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que couvre un `app.use(h)` monté sans chemin ?',
			en: 'What does an `app.use(h)` mounted without a path cover?'
		},
		[
			{ fr: 'Toutes les méthodes, tous les chemins', en: 'Every method, every path' },
			{ fr: '`GET` et `HEAD` seulement', en: '`GET` and `HEAD` only' },
			{ fr: 'Toutes les méthodes, mais la racine seulement', en: 'Every method, but the root only' },
			{ fr: 'Les chemins déclarés après lui seulement', en: 'Only the paths declared after it' }
		],
		0,
		{
			fr: 'Monté sans chemin, le middleware appartient à la pile entière : il voit les `POST` comme les `GET`, y compris quand aucune route ne correspond.',
			en: 'Mounted without a path, the middleware belongs to the whole stack: it sees `POST` as well as `GET`, including when no route matches.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.use("/search", h)` reçoit `GET /search?q=express`. Que valent `req.url` et `req.baseUrl` dans `h` ?',
			en: '`app.use("/search", h)` receives `GET /search?q=express`. What are `req.url` and `req.baseUrl` inside `h`?'
		},
		['`/?q=express` et `/search`', '`/search?q=express` et `""`', '`/search?q=express` et `/search`', '`/` et `/search?q=express`'],
		0,
		{
			fr: 'Le montage retire le préfixe de `req.url` et le garde dans `req.baseUrl` ; après `next()`, le routeur rend l’URL entière à la couche suivante.',
			en: 'Mounting strips the prefix from `req.url` and keeps it in `req.baseUrl`; after `next()`, the router gives the whole URL back to the next layer.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `GET /x` ?\n\n```js\napp.get("/x", (req, res, next) => next("route"), (req, res) => res.send("b"));\napp.get("/x", (req, res) => res.send("c"));\n```',
			en: 'What does `GET /x` return?\n\n```js\napp.get("/x", (req, res, next) => next("route"), (req, res) => res.send("b"));\napp.get("/x", (req, res) => res.send("c"));\n```'
		},
		['"c"', '"b"', '404', { fr: 'Une `Error` : `"route"` n’est pas une erreur', en: 'An `Error`: `"route"` is not an error' }],
		0,
		{
			fr: '`next("route")` sort de la route en cours, pas de la pile : le second gestionnaire du même `app.get` est sauté et la route déclarée après répond.',
			en: '`next("route")` leaves the current route, not the stack: the second handler of the same `app.get` is skipped and the route declared after answers.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une même fonction est montée deux fois : `app.use(h)` puis `app.use("/api", h)`. Combien de fois `h` s’exécute-t-il sur `GET /api/x` ?',
			en: 'One function is mounted twice: `app.use(h)` then `app.use("/api", h)`. How many times does `h` run on `GET /api/x`?'
		},
		[
			{ fr: 'Deux fois : chaque montage est une couche', en: 'Twice: each mount is a layer' },
			{ fr: 'Une fois : la première couche gagne', en: 'Once: the first layer wins' },
			{ fr: 'Une fois : le même gestionnaire n’est appelé qu’une fois par requête', en: 'Once: the same handler is called only once per request' },
			{ fr: 'Zéro fois : les deux montages se neutralisent', en: 'Zero: the two mounts cancel each other' }
		],
		0,
		{
			fr: 'Un montage est une couche : la même fonction traversée deux fois compte deux fois, et c’est `next()` qui la fait repasser.',
			en: 'A mount is a layer: the same function crossed twice counts twice, and `next()` is what makes it run again.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un middleware calcule une valeur pour le gestionnaire de la même requête. Où l’écrit-il ?',
			en: 'A middleware computes a value for the handler of the same request. Where does it write it?'
		},
		[
			{ fr: '`res.locals`, une réserve propre à la réponse', en: '`res.locals`, a store owned by the response' },
			{ fr: '`app.locals`, partagé par toutes les requêtes', en: '`app.locals`, shared by every request' },
			{ fr: '`req.body`, le corps de la requête', en: '`req.body`, the request body' },
			{ fr: '`req.locals`, la réserve de la requête', en: '`req.locals`, the request’s store' }
		],
		0,
		{
			fr: '`app.locals` vit avec l’app et fuit d’une requête à l’autre ; `res.locals` naît avec la réponse et suit `res` jusqu’au gestionnaire d’erreur.',
			en: '`app.locals` lives with the app and leaks between requests; `res.locals` is born with the response and follows `res` all the way to the error handler.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.use("/u/:id", h)` reçoit `GET /u/42/x`. Que vaut `req.params.id` dans `h` ?',
			en: '`app.use("/u/:id", h)` receives `GET /u/42/x`. What is `req.params.id` inside `h`?'
		},
		['"42"', 'undefined', '"42/x"', { fr: 'Une erreur : un `app.use` ne capture pas de paramètre', en: 'An error: an `app.use` captures no parameter' }],
		0,
		{
			fr: 'Un `app.use` monté sur un chemin capture ses paramètres pour la durée de sa couche, puis le routeur restaure `req.params` : la couche suivante le retrouve vide.',
			en: 'An `app.use` mounted on a path captures its parameters for the duration of its layer, then the router restores `req.params`: the next layer finds it empty.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`app.use((req, res, next) => next("route"))` est suivi d’une route qui correspond. Que fait ce `next("route")` ?',
			en: '`app.use((req, res, next) => next("route"))` is followed by a route that matches. What does that `next("route")` do?'
		},
		[
			{ fr: 'Il continue la pile comme `next()` : la route répond', en: 'It continues the stack like `next()`: the route answers' },
			{ fr: 'Il saute la route déclarée après', en: 'It skips the route declared after' },
			{ fr: 'Il termine la requête en 404', en: 'It ends the request with a 404' },
			{ fr: 'Il lève une erreur : `"route"` ne vaut que dans une route', en: 'It throws: `"route"` only works inside a route' }
		],
		0,
		{
			fr: '`"route"` est un signal que seule une route interprète : dans un `app.use`, le routeur l’efface et reprend à la couche suivante, exactement comme `next()`.',
			en: '`"route"` is a signal only a route interprets: in an `app.use`, the router erases it and resumes at the next layer, exactly like `next()`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un middleware répond `res.send("m")` puis appelle `next()`, et la route en dessous répond à son tour. Que reçoit le client ?',
			en: 'A middleware answers `res.send("m")` then calls `next()`, and the route below answers in turn. What does the client receive?'
		},
		[
			{ fr: '`m` en 200 : le second envoi lève, la réponse est déjà partie', en: '`m` in 200: the second send throws, the response has already left' },
			{ fr: 'La réponse de la route', en: 'The route’s response' },
			{ fr: 'Un 500 à la place de `m`', en: 'A 500 instead of `m`' },
			{ fr: '404 : les deux réponses s’annulent', en: '404: the two responses cancel out' }
		],
		0,
		{
			fr: 'Après `res.send`, les en-têtes sont partis : le second envoi lève, Express le passe aux gestionnaires d’erreur, et le client garde le `m` qu’il a déjà reçu.',
			en: 'After `res.send` the headers have left: the second send throws, Express hands it to the error handlers, and the client keeps the `m` it already received.'
		}
	)
];
