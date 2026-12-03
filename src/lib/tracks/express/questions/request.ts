import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une requête arrive sur `/a/b?x=1`. Que vaut `req.path` ?',
			en: 'A request arrives on `/a/b?x=1`. What is `req.path`?'
		},
		[`'/a/b'`, `'/a/b?x=1'`, `'a/b'`, `'/a'`],
		0,
		{
			fr: '`req.path` ne rend que le chemin : la query est à part, dans `req.query`, et `req.originalUrl` garde l’URL entière.',
			en: '`req.path` yields the path only: the query lives apart in `req.query`, and `req.originalUrl` keeps the whole URL.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "`req.get('x-trace')` est appelé sur une requête qui n’a pas cet en-tête. Que rend-il ?",
			en: "`req.get('x-trace')` is called on a request that does not carry that header. What does it return?"
		},
		['undefined', `''`, 'null', 'false'],
		0,
		{
			fr: 'Un en-tête absent vaut `undefined` ; la chaîne vide est la valeur d’un en-tête présent mais vide.',
			en: 'A missing header is `undefined`; the empty string is the value of a header that is present but empty.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "Un client envoie `Content-Type: text/plain`. Que rend `req.headers['Content-Type']` ?",
			en: "A client sends `Content-Type: text/plain`. What does `req.headers['Content-Type']` return?"
		},
		['undefined', `'text/plain'`, 'null', `'TEXT/PLAIN'`],
		0,
		{
			fr: "Node met les noms d’en-tête en minuscules : `req.headers['content-type']` lit la valeur, et `req.get()` est la lecture insensible à la casse.",
			en: "Node lowercases header names: `req.headers['content-type']` reads the value, and `req.get()` is the case-insensitive read."
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un `app.use((req, res) => res.json(req.params))` est déclaré sans chemin. Que rend-il pour `GET /users/7` ?',
			en: 'An `app.use((req, res) => res.json(req.params))` is declared with no path. What does it return for `GET /users/7`?'
		},
		['{}', 'undefined', 'null', '[]'],
		0,
		{
			fr: '`req.params` est reconstruit à chaque couche : une couche dont le chemin ne déclare pas de `:nom` reçoit un objet vide.',
			en: '`req.params` is rebuilt per layer: a layer whose path declares no `:name` gets an empty object.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`GET /?flag` : que vaut `req.query.flag` ?',
			en: '`GET /?flag`: what is `req.query.flag`?'
		},
		[`''`, 'undefined', 'true', '1'],
		0,
		{
			fr: "Une clé sans `=` est présente et vide : `''` n’est pas `undefined`, et le test `if (req.query.flag)` la rate.",
			en: "A key with no `=` is present and empty: `''` is not `undefined`, and `if (req.query.flag)` misses it."
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: "Dans un middleware monté par `app.use('/api', h)`, que vaut `req` pour `GET /api/users` ?",
			en: "Inside a middleware mounted with `app.use('/api', h)`, what does `req` hold for `GET /api/users`?"
		},
		[
			`{ baseUrl: '/api', path: '/users' }`,
			`{ baseUrl: '', path: '/api/users' }`,
			`{ baseUrl: '/api/users', path: '/users' }`,
			`{ baseUrl: '/api', path: '/api/users' }`
		],
		0,
		{
			fr: 'Le préfixe de montage sort de `req.url` et se lit dans `req.baseUrl` : c’est ce couple qui rend un routeur indépendant de son point d’accroche.',
			en: 'The mount prefix leaves `req.url` and is read from `req.baseUrl`: that pair is what makes a router independent of where it hangs.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: "Une requête `POST` porte `Content-Type: application/json` et un corps. Que rend `req.is('json')` ?",
			en: "A `POST` request carries `Content-Type: application/json` and a body. What does `req.is('json')` return?"
		},
		[`'json'`, 'true', `'application/json'`, 'false'],
		0,
		{
			fr: '`req.is()` rend le type qui a correspondu, ou `false`, et `null` quand la requête n’a pas de corps du tout : la valeur est vraie, pas booléenne.',
			en: '`req.is()` returns the matched type, or `false`, and `null` when the request has no body at all: the value is truthy, not boolean.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un client envoie `X-Forwarded-For: 1.2.3.4`, et `trust proxy` n’est pas activé. Que valent `req.ips` et cet en-tête ?',
			en: 'A client sends `X-Forwarded-For: 1.2.3.4`, and `trust proxy` is not enabled. What are `req.ips` and that header worth?'
		},
		[
			{ fr: '`req.ips` vaut `[]` : l’en-tête est ignoré', en: '`req.ips` is `[]`: the header is ignored' },
			{
				fr: "`req.ips` vaut `['1.2.3.4']`",
				en: "`req.ips` is `['1.2.3.4']`"
			},
			{
				fr: "`req.ips` vaut `['127.0.0.1', '1.2.3.4']`",
				en: "`req.ips` is `['127.0.0.1', '1.2.3.4']`"
			},
			{ fr: 'Une erreur : `trust proxy` est obligatoire', en: 'An error: `trust proxy` is required' }
		],
		0,
		{
			fr: "Sans `app.set('trust proxy', …)`, l’adresse lue est celle du socket : l’en-tête est lisible dans `req.get()` mais n’entre dans aucune des deux listes.",
			en: "Without `app.set('trust proxy', …)`, the address read is the socket’s: the header is readable in `req.get()` but enters neither list."
		}
	),
	q(
		'moyen',
		{
			fr: '`GET /q?q[a]=1` sur une app qui ne règle pas `query parser` : que vaut `req.query` ?',
			en: '`GET /q?q[a]=1` on an app that sets no `query parser`: what is `req.query`?'
		},
		[`{ 'q[a]': '1' }`, `{ q: { a: '1' } }`, `{ q: ['a', '1'] }`, `{ q: 'a' }`],
		0,
		{
			fr: "Le parseur par défaut est le simple : les crochets restent dans le nom de la clé, et `app.set('query parser', 'extended')` est ce qui les interprète.",
			en: "The default parser is the simple one: brackets stay in the key name, and `app.set('query parser', 'extended')` is what interprets them."
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'La requête porte `Host: example.com:8080`. Que vaut `req.host` ?',
			en: 'The request carries `Host: example.com:8080`. What is `req.host`?'
		},
		[`'example.com:8080'`, `'example.com'`, `'8080'`, `'http://example.com:8080'`],
		0,
		{
			fr: '`req.host` rend l’en-tête `Host` tel quel, port compris : c’est `req.hostname` qui retire le port.',
			en: '`req.host` returns the `Host` header as sent, port included: `req.hostname` is the one that drops the port.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Une route `/users/:id` reçoit `GET /users/a%2Fb`. Que vaut `req.params.id` ?',
			en: 'A `/users/:id` route receives `GET /users/a%2Fb`. What is `req.params.id`?'
		},
		[
			{
				fr: "`'a/b'` : le paramètre est décodé après la correspondance",
				en: "`'a/b'`: the parameter is decoded after matching"
			},
			{ fr: "`'a%2Fb'` : l’encodage est conservé", en: "`'a%2Fb'`: the encoding is kept" },
			{ fr: '404 : la barre encodée coupe le chemin', en: '404: the encoded slash splits the path' },
			{ fr: '`undefined` : deux segments ne correspondent pas', en: '`undefined`: two segments do not match' }
		],
		0,
		{
			fr: 'La correspondance voit un seul segment, puis Express décode la valeur : un paramètre peut donc contenir un `/`, et c’est au code de refuser ce cas.',
			en: 'Matching sees one segment, then Express decodes the value: a parameter can therefore contain a `/`, and refusing that is the code’s job.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un gestionnaire écrit `req.query.n = 5`, puis relit `req.query.n`. Que lit-il ?',
			en: 'A handler writes `req.query.n = 5`, then reads `req.query.n` again. What does it read?'
		},
		[
			{
				fr: '`undefined` : `req.query` est ré-analysé à chaque lecture',
				en: '`undefined`: `req.query` is parsed again on every read'
			},
			{
				fr: '`5` : le même objet revient à chaque accès',
				en: '`5`: the same object comes back on every access'
			},
			{ fr: "`'5'` : la valeur est rangée en texte", en: "`'5'`: the value is stored as text" },
			{ fr: 'Une `TypeError` : `req.query` est en lecture seule', en: 'A `TypeError`: `req.query` is read-only' }
		],
		0,
		{
			fr: '`req.query` est un accesseur qui relance le parseur : l’objet écrit n’est jamais celui de la lecture suivante, il faut le garder dans une variable.',
			en: '`req.query` is a getter that runs the parser again: the object you write is never the next one read, so keep it in a variable.'
		}
	)
];
