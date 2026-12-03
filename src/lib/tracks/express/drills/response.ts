import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Sans corps', en: 'No body' },
		signature: 'export function health(app) {',
		prompt: {
			fr: '`GET /health` répond `204` et ne porte ni corps ni type de contenu.',
			en: '`GET /health` answers `204` and carries neither a body nor a content type.'
		},
		examples: [
			["(await request(health, { url: '/health' })).status", '204'],
			["(await request(health, { url: '/health' })).text", '""'],
			["(await request(health, { url: '/health' })).headers['content-type']", 'undefined']
		],
		solution: "app.get('/health', (req, res) => res.status(204).end());",
		hints: [
			{
				fr: 'Certains statuts interdisent un corps : ce qu’on passerait à `send` ne partirait pas, et le type non plus.',
				en: 'Some statuses forbid a body: what `send` would take never leaves, and neither does the type.'
			},
			{
				fr: '`res.status` pose le code, `res.end` termine la réponse sans rien écrire.',
				en: '`res.status` sets the code, `res.end` closes the response without writing anything.'
			}
		],
		why: {
			fr: 'Un `204` n’a pas de corps : `res.end()` ferme la réponse, là où `res.send("")` poserait un type et une longueur.',
			en: 'A `204` has no body: `res.end()` closes the response, where `res.send("")` would set a type and a length.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Statut et son texte', en: 'Status and its text' },
		signature: 'export function create(app) {',
		prompt: {
			fr: '`POST /items` répond `201` avec le corps par défaut de ce statut, en texte.',
			en: '`POST /items` answers `201` with that status’ default body, as text.'
		},
		examples: [
			["(await request(create, { method: 'POST', url: '/items' })).status", '201'],
			["(await request(create, { method: 'POST', url: '/items' })).text", '"Created"'],
			[
				"(await request(create, { method: 'POST', url: '/items' })).headers['content-type']",
				'"text/plain; charset=utf-8"'
			]
		],
		solution: "app.post('/items', (req, res) => res.sendStatus(201));",
		hints: [
			{
				fr: 'Le corps n’est pas à écrire : la bibliothèque connaît déjà le texte qui va avec le code.',
				en: 'The body is not to be written: the library already knows the text that goes with the code.'
			},
			{
				fr: '`res.sendStatus` prend le code et s’occupe des deux autres.',
				en: '`res.sendStatus` takes the code and handles the other two.'
			}
		],
		why: {
			fr: '`res.sendStatus(201)` écrit le code, le texte `Created` et un type `text/plain` : `res.send(201)` aurait, lui, envoyé le nombre comme corps.',
			en: '`res.sendStatus(201)` writes the code, the text `Created` and a `text/plain` type: `res.send(201)` would have sent the number as the body.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tampon', en: 'Stamp' },
		signature: 'export function report(app) {',
		prompt: {
			fr: '`GET /report` répond `a,b` en CSV, avec l’en-tête `x-rows: 2`.',
			en: '`GET /report` answers `a,b` as CSV, with the `x-rows: 2` header.'
		},
		examples: [
			[
				"(await request(report, { url: '/report' })).headers['content-type']",
				'"text/csv; charset=utf-8"'
			],
			["(await request(report, { url: '/report' })).headers['x-rows']", '"2"'],
			["(await request(report, { url: '/report' })).text", '"a,b"']
		],
		solution:
			"app.get('/report', (req, res) => {\n  res.set('x-rows', '2');\n  res.type('csv').send('a,b');\n});",
		hints: [
			{
				fr: 'Le corps est une chaîne : un `send` nu la déclarerait HTML, et le type doit donc être posé avant.',
				en: 'The body is a string: a bare `send` would declare it HTML, so the type has to be set first.'
			},
			{
				fr: '`res.set("x-rows", "2")` pour l’en-tête maison, `res.type("csv")` pour le type.',
				en: '`res.set("x-rows", "2")` for the custom header, `res.type("csv")` for the type.'
			}
		],
		why: {
			fr: '`res.type` développe le type par `mime.contentType` : `text/csv` part avec `charset=utf-8`, alors qu’un en-tête maison passe tel quel.',
			en: '`res.type` expands the type through `mime.contentType`: `text/csv` leaves with `charset=utf-8`, where a custom header goes through untouched.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sans changement', en: 'Not modified' },
		signature: 'export function cached(app) {',
		prompt: {
			fr: '`GET /doc` répond `doc` ; si le client renvoie `if-none-match: "v1"`, réponds `304` sans corps.',
			en: '`GET /doc` answers `doc`; if the client sends `if-none-match: "v1"`, answer `304` with no body.'
		},
		examples: [
			["(await request(cached, { url: '/doc' })).text", '"doc"'],
			["(await request(cached, { url: '/doc' })).status", '200'],
			[
				"(await request(cached, { url: '/doc', headers: { 'if-none-match': '\"v1\"' } })).status",
				'304'
			],
			[
				"(await request(cached, { url: '/doc', headers: { 'if-none-match': '\"v1\"' } })).text",
				'""'
			]
		],
		solution:
			"app.get('/doc', (req, res) => {\n  if (req.get('if-none-match') === '\"v1\"') return res.status(304).end();\n  res.send('doc');\n});",
		hints: [
			{
				fr: 'Une réponse conditionnelle n’envoie rien : la comparaison doit sortir du gestionnaire avant le corps.',
				en: 'A conditional response sends nothing: the comparison has to leave the handler before the body.'
			},
			{
				fr: '`req.get` lit l’en-tête ; pour terminer sans corps, `res.status` suivi de `res.end`.',
				en: '`req.get` reads the header; to end with no body, `res.status` followed by `res.end`.'
			}
		],
		why: {
			fr: 'L’`ETag` d’Express est calculé sur le corps et comparé à `if-none-match`, mais ici la comparaison est écrite à la main : `304` et `end()` répondent sans corps.',
			en: 'Express’ `ETag` is computed from the body and compared with `if-none-match`, but here the check is written by hand: `304` and `end()` answer with no body.'
		}
	})
];
