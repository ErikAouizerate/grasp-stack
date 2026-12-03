import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'En-tête lu', en: 'Header read' },
		signature: 'export function client(app) {',
		prompt: {
			fr: 'Déclare `GET /client` qui répond en JSON `{ agent }` : l’en-tête `User-Agent` reçu, et `unknown` quand il manque.',
			en: 'Declare `GET /client` answering with the JSON `{ agent }`: the received `User-Agent` header, and `unknown` when it is missing.'
		},
		examples: [
			[
				"(await request(client, { url: '/client', headers: { 'user-agent': 'probe' } })).json",
				'{"agent":"probe"}'
			],
			["(await request(client, { url: '/client' })).json", '{"agent":"unknown"}']
		],
		solution:
			"app.get('/client', (req, res) => {\n  res.json({ agent: req.get('user-agent') ?? 'unknown' });\n});",
		hints: [
			{
				fr: 'Un en-tête absent n’est pas une chaîne : la valeur de repli doit couvrir le cas où il n’y a rien à lire.',
				en: 'A missing header is not a string: the fallback has to cover the case where there is nothing to read.'
			},
			{
				fr: "`req.get('user-agent')` lit l’en-tête sans tenir compte de la casse, et `??` pose la valeur par défaut.",
				en: "`req.get('user-agent')` reads the header regardless of case, and `??` sets the default value."
			}
		],
		why: {
			fr: '`req.get()` rend `undefined` quand l’en-tête manque : `??` est ce qui écrit `unknown`, là où un `||` écraserait aussi un en-tête volontairement vide.',
			en: '`req.get()` returns `undefined` when the header is missing: `??` is what writes `unknown`, where `||` would also overwrite a deliberately empty one.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Chemin et query', en: 'Path and query' },
		signature: 'export function where(app) {',
		prompt: {
			fr: 'Déclare `GET /where/:kind` qui répond `{ path, q }` : le chemin sans la query, et la valeur de `?q=`, ou `null` quand la clé manque.',
			en: 'Declare `GET /where/:kind` answering `{ path, q }`: the path without the query, and the value of `?q=`, or `null` when the key is missing.'
		},
		examples: [
			[
				"(await request(where, { url: '/where/report?q=node' })).json",
				'{"path":"/where/report","q":"node"}'
			],
			[
				"(await request(where, { url: '/where/x?q=a&q=b' })).json",
				'{"path":"/where/x","q":["a","b"]}'
			]
		],
		solution:
			"app.get('/where/:kind', (req, res) => res.json({ path: req.path, q: req.query.q ?? null }));",
		hints: [
			{
				fr: 'Le chemin rendu ne doit pas contenir la query alors que l’URL reçue la contient, et une clé répétée ne donne pas une chaîne.',
				en: 'The returned path must not hold the query while the received URL does, and a repeated key does not give a string.'
			},
			{
				fr: '`req.path` isole le chemin, `req.query.q` rend la valeur telle quelle, tableau compris si le client répète la clé.',
				en: '`req.path` isolates the path, `req.query.q` returns the value as it is, array included when the client repeats the key.'
			}
		],
		why: {
			fr: '`req.path` coupe la query et `req.query` n’aplatit rien : le type de la valeur dépend de ce que le client a envoyé, c’est au code de le traiter.',
			en: '`req.path` cuts the query and `req.query` flattens nothing: the value’s type depends on what the client sent, and handling it is the code’s job.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sous un préfixe', en: 'Under a prefix' },
		signature: 'export function mount(app) {',
		prompt: {
			fr: 'Monte un middleware sur `/api` qui répond `{ baseUrl, path }` pour toute requête sous ce préfixe.',
			en: 'Mount a middleware on `/api` answering `{ baseUrl, path }` for every request under that prefix.'
		},
		examples: [
			["(await request(mount, { url: '/api/users' })).json", '{"baseUrl":"/api","path":"/users"}'],
			["(await request(mount, { url: '/users' })).status", '404']
		],
		solution:
			"app.use('/api', (req, res) => {\n  res.json({ baseUrl: req.baseUrl, path: req.path });\n});",
		hints: [
			{
				fr: 'Un chemin monté par `app.use` est un préfixe : ce que voit le gestionnaire ne ressemble plus à l’URL reçue.',
				en: 'A path mounted by `app.use` is a prefix: what the handler sees no longer looks like the received URL.'
			},
			{
				fr: '`req.baseUrl` rend le préfixe et `req.path` le reste ; `req.originalUrl` garderait l’URL entière.',
				en: '`req.baseUrl` yields the prefix and `req.path` the rest; `req.originalUrl` would keep the whole URL.'
			}
		],
		why: {
			fr: 'Le montage retire le préfixe de `req.url` : le gestionnaire voit `/users`, et c’est `req.baseUrl` qui lui rend `/api`.',
			en: 'Mounting strips the prefix from `req.url`: the handler sees `/users`, and `req.baseUrl` is what hands `/api` back.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Type de corps', en: 'Body type' },
		signature: 'export function arm(app) {',
		prompt: {
			fr: 'Déclare `POST /arm` qui répond `{ ok: true }` quand le corps est du JSON, et `415` avec `{ error: "json required" }` sinon.',
			en: 'Declare `POST /arm` answering `{ ok: true }` when the body is JSON, and `415` with `{ error: "json required" }` otherwise.'
		},
		examples: [
			[
				"(await request(arm, { method: 'POST', url: '/arm', headers: { 'content-type': 'application/json' }, body: '{}' })).json",
				'{"ok":true}'
			],
			[
				"(await request(arm, { method: 'POST', url: '/arm', headers: { 'content-type': 'text/plain' }, body: 'x' })).status",
				'415'
			]
		],
		solution:
			"app.post('/arm', (req, res) => {\n  if (!req.is('json')) return res.status(415).json({ error: 'json required' });\n  res.json({ ok: true });\n});",
		hints: [
			{
				fr: 'La décision se prend sur l’en-tête, pas sur le corps : une requête peut n’en avoir aucun.',
				en: 'The decision is made on the header, not on the body: a request may carry none at all.'
			},
			{
				fr: "`req.is('json')` teste le `Content-Type` et rend `false` ou `null` quand il ne correspond pas à un corps.",
				en: "`req.is('json')` tests the `Content-Type` and yields `false` or `null` when it does not match a body."
			}
		],
		why: {
			fr: '`req.is()` rend le type correspondant, `false` pour un autre type et `null` sans corps : les trois valeurs sont fausses dans un test, et `!req.is(...)` les couvre d’un coup.',
			en: '`req.is()` yields the matched type, `false` for another type and `null` without a body: all three are falsy in a test, and `!req.is(...)` covers them at once.'
		}
	})
];
