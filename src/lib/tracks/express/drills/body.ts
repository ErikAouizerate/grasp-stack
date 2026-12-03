import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Écho JSON', en: 'JSON echo' },
		signature: 'export function echo(app) {',
		prompt: {
			fr: 'Déclare `POST /echo` qui répond `{ body }` avec le corps JSON reçu, sans rien transformer.',
			en: 'Declare `POST /echo` answering `{ body }` with the received JSON body, untransformed.'
		},
		examples: [
			[
				"(await request(echo, { method: 'POST', url: '/echo', headers: { 'content-type': 'application/json' }, body: { a: 1 } })).json",
				'{"body":{"a":1}}'
			],
			["(await request(echo, { method: 'POST', url: '/echo' })).json", '{}']
		],
		solution:
			"app.use(express.json());\napp.post('/echo', (req, res) => {\n  res.json({ body: req.body });\n});",
		hints: [
			{
				fr: 'Un corps n’arrive pas lisible : quelque chose doit s’exécuter avant la route, et l’ordre de déclaration décide.',
				en: 'A body does not arrive readable: something has to run before the route, and declaration order decides.'
			},
			{
				fr: '`express.json()` se monte avec `app.use`, au-dessus de la route ; il remplit `req.body`.',
				en: '`express.json()` is mounted with `app.use`, above the route; it fills `req.body`.'
			}
		],
		why: {
			fr: 'Sans `express.json()` monté avant la route, `req.body` vaut `undefined` : le parseur est un middleware, et l’objet vide de la seconde réponse vient de là.',
			en: 'Without `express.json()` mounted before the route, `req.body` is `undefined`: the parser is a middleware, and the empty object in the second answer comes from that.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Formulaire', en: 'Form post' },
		signature: 'export function login(app) {',
		prompt: {
			fr: 'Déclare `POST /login` qui répond `{ user }` avec le champ `user` du formulaire, et `null` quand le champ manque.',
			en: 'Declare `POST /login` answering `{ user }` with the form’s `user` field, and `null` when the field is missing.'
		},
		examples: [
			[
				"(await request(login, { method: 'POST', url: '/login', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'user=ada' })).json",
				'{"user":"ada"}'
			],
			[
				"(await request(login, { method: 'POST', url: '/login', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'user=' })).json",
				'{"user":""}'
			]
		],
		solution:
			"app.use(express.urlencoded({ extended: true }));\napp.post('/login', (req, res) => {\n  res.json({ user: req.body.user ?? null });\n});",
		hints: [
			{
				fr: 'Un formulaire n’est pas du JSON : le parseur doit correspondre au type envoyé, et un champ envoyé vide n’est pas un champ absent.',
				en: 'A form is not JSON: the parser must match the type sent, and a field sent empty is not a missing field.'
			},
			{
				fr: '`express.urlencoded()` lit `application/x-www-form-urlencoded` ; `??` ne remplace que `undefined`.',
				en: '`express.urlencoded()` reads `application/x-www-form-urlencoded`; `??` replaces `undefined` only.'
			}
		],
		why: {
			fr: '`express.json()` ignore un corps de formulaire et `express.urlencoded()` ignore du JSON : chaque parseur ne s’exécute que sur son type, et un champ vide traverse `??` intact.',
			en: '`express.json()` ignores a form body and `express.urlencoded()` ignores JSON: each parser runs only on its type, and an empty field goes through `??` untouched.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Champ requis', en: 'Required field' },
		signature: 'export function items(app) {',
		prompt: {
			fr: 'Déclare `POST /items` qui répond `{ name }` quand le corps JSON porte un `name` non vide, et `400` avec `{ error: "name required" }` sinon.',
			en: 'Declare `POST /items` answering `{ name }` when the JSON body carries a non-empty `name`, and `400` with `{ error: "name required" }` otherwise.'
		},
		examples: [
			[
				"(await request(items, { method: 'POST', url: '/items', headers: { 'content-type': 'application/json' }, body: { name: 'book' } })).json",
				'{"name":"book"}'
			],
			[
				"(await request(items, { method: 'POST', url: '/items', headers: { 'content-type': 'application/json' }, body: {} })).status",
				'400'
			]
		],
		solution:
			"app.use(express.json());\napp.post('/items', (req, res) => {\n  const name = req.body?.name;\n  if (typeof name !== 'string' || !name) return res.status(400).json({ error: 'name required' });\n  res.json({ name });\n});",
		hints: [
			{
				fr: 'Le corps d’une requête qui n’envoie rien n’est pas un objet : la lecture du champ doit survivre à son absence.',
				en: 'The body of a request that sends nothing is not an object: reading the field has to survive its absence.'
			},
			{
				fr: "`req.body?.name` couvre le corps `undefined`, et `typeof name !== 'string'` écarte un nombre ou un objet.",
				en: "`req.body?.name` covers an `undefined` body, and `typeof name !== 'string'` rules out a number or an object."
			}
		],
		why: {
			fr: '`req.body` peut être `undefined` sans corps, `{}` avec un corps vide, ou porter n’importe quel autre type : `?.` et le test de type tiennent les trois cas.',
			en: '`req.body` can be `undefined` without a body, `{}` with an empty one, or hold any other type: `?.` and the type test hold the three cases.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'JSON invalide', en: 'Invalid JSON' },
		signature: 'export function data(app) {',
		prompt: {
			fr: 'Déclare `POST /data` qui répond `{ ok: true }` sur un corps JSON valide, et une réponse `400` JSON `{ error: "invalid json" }` quand le corps ne se parse pas.',
			en: 'Declare `POST /data` answering `{ ok: true }` on a valid JSON body, and a `400` JSON answer `{ error: "invalid json" }` when the body does not parse.'
		},
		examples: [
			[
				"(await request(data, { method: 'POST', url: '/data', headers: { 'content-type': 'application/json' }, body: '{oops' })).json",
				'{"error":"invalid json"}'
			],
			[
				"(await request(data, { method: 'POST', url: '/data', headers: { 'content-type': 'application/json' }, body: { a: 1 } })).json",
				'{"ok":true}'
			]
		],
		solution:
			"app.use(express.json());\napp.post('/data', (req, res) => {\n  res.json({ ok: true });\n});\napp.use((err, req, res, next) => {\n  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid json' });\n  next(err);\n});",
		hints: [
			{
				fr: 'Un corps invalide échoue avant la route : la réponse ne peut pas venir du gestionnaire de la route.',
				en: 'An invalid body fails before the route: the answer cannot come from the route’s handler.'
			},
			{
				fr: 'Un gestionnaire d’erreur se déclare avec quatre arguments, et l’erreur du parseur porte le `type` `entity.parse.failed`.',
				en: 'An error handler is declared with four arguments, and the parser’s error carries the `type` `entity.parse.failed`.'
			}
		],
		why: {
			fr: 'Le parseur appelle `next(err)` avec un statut `400` : un gestionnaire à quatre arguments placé après la route l’intercepte et rend le corps JSON, là où `finalhandler` enverrait sa page HTML.',
			en: 'The parser calls `next(err)` with a `400` status: a four-argument handler placed after the route catches it and returns a JSON body, where `finalhandler` would send its HTML page.'
		}
	})
];
