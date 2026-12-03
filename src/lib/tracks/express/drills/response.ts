import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Créé', en: 'Created' },
		signature: 'export function store(app) {',
		prompt: {
			fr: 'Réponds à `POST /items` par le statut `201` et le JSON `{ created: true }`.',
			en: 'Answer `POST /items` with the status `201` and the JSON `{ created: true }`.'
		},
		examples: [
			["(await request(store, { method: 'POST', url: '/items' })).status", '201'],
			["(await request(store, { method: 'POST', url: '/items' })).json", '{"created":true}'],
			["(await request(store, { url: '/items' })).status", '404']
		],
		solution: "app.post('/items', (req, res) => res.status(201).json({ created: true }));",
		hints: [
			{
				fr: 'Un statut ne s’écrit pas dans le corps : il se pose avant que la réponse ne parte, et la méthode compte autant que le chemin.',
				en: 'A status does not go in the body: it is set before the response leaves, and the method matters as much as the path.'
			},
			{
				fr: '`res.status(201)` rend `res`, et `res.json(…)` envoie le corps dans la même chaîne.',
				en: '`res.status(201)` returns `res`, and `res.json(…)` sends the body in the same chain.'
			}
		],
		why: {
			fr: '`res.status` écrit `statusCode` sur la réponse et rend l’objet, donc `json` envoie le corps une seule fois, avec un statut que `send` ne touche pas.',
			en: '`res.status` writes `statusCode` on the response and returns it, so `json` sends the body once, with a status `send` never touches.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Déplacé', en: 'Moved' },
		signature: 'export function legacy(app) {',
		prompt: {
			fr: '`GET /old` redirige définitivement vers `/new`, qui répond `new`.',
			en: '`GET /old` redirects permanently to `/new`, which answers `new`.'
		},
		examples: [
			["(await request(legacy, { url: '/old' })).status", '301'],
			["(await request(legacy, { url: '/old' })).headers.location", '"/new"'],
			["(await request(legacy, { url: '/new' })).text", '"new"']
		],
		solution:
			"app.get('/old', (req, res) => res.redirect(301, '/new'));\napp.get('/new', (req, res) => res.send('new'));",
		hints: [
			{
				fr: 'Un `302` passerait le test du `Location` mais pas celui du statut : la permanence se choisit, elle n’est pas devinée.',
				en: 'A `302` would pass the `Location` check but not the status one: permanence is chosen, not guessed.'
			},
			{
				fr: '`res.redirect` prend le statut en premier argument et l’URL en second.',
				en: '`res.redirect` takes the status as its first argument and the URL as its second.'
			}
		],
		why: {
			fr: '`redirect` vaut `302` sans statut explicite : `301` se passe en premier argument, et le `Location` vient de l’URL encodée.',
			en: '`redirect` is `302` without an explicit status: `301` goes in the first argument, and the `Location` comes from the encoded URL.'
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
				fr: '`req.get("if-none-match")` lit l’en-tête, `res.status(304).end()` termine sans corps.',
				en: '`req.get("if-none-match")` reads the header, `res.status(304).end()` ends with no body.'
			}
		],
		why: {
			fr: 'L’`ETag` d’Express est calculé sur le corps et comparé à `if-none-match`, mais ici la comparaison est écrite à la main : `304` et `end()` répondent sans corps.',
			en: 'Express’ `ETag` is computed from the body and compared with `if-none-match`, but here the check is written by hand: `304` and `end()` answer with no body.'
		}
	})
];
