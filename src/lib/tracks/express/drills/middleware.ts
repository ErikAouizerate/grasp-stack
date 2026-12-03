import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'En-tête global', en: 'Global header' },
		signature: 'export function tagged(app) {',
		prompt: {
			fr: 'Pose l’en-tête `x-app: grasp` sur toute réponse, y compris celles qu’aucune route ne traite, et fais répondre `ping` en texte à `GET /ping`.',
			en: 'Set the `x-app: grasp` header on every response, including the ones no route handles, and make `GET /ping` answer the text `ping`.'
		},
		examples: [
			["(await request(tagged, { url: '/ping' })).text", '"ping"'],
			["(await request(tagged, { url: '/ping' })).headers['x-app']", '"grasp"'],
			["(await request(tagged, { url: '/nope' })).headers['x-app']", '"grasp"']
		],
		solution:
			"app.use((req, res, next) => {\n  res.set('x-app', 'grasp');\n  next();\n});\napp.get('/ping', (req, res) => res.send('ping'));",
		hints: [
			{
				fr: 'La réponse est construite par un seul objet `res` : l’en-tête doit être posé avant que quiconque réponde, y compris quand personne ne répond.',
				en: 'The response is built by one `res` object: the header has to be set before anyone answers, including when nobody answers.'
			},
			{
				fr: 'Un `app.use` sans chemin, `res.set("x-app", "grasp")`, puis `next()`.',
				en: 'An `app.use` with no path, `res.set("x-app", "grasp")`, then `next()`.'
			}
		],
		why: {
			fr: '`app.use` sans chemin est la première couche de toute requête : l’en-tête est posé sur `res` avant le routage, et il survit même au 404 du `finalhandler`.',
			en: 'A path-less `app.use` is the first layer of every request: the header is set on `res` before routing, and it survives even the `finalhandler`’s 404.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Portier', en: 'Gatekeeper' },
		signature: 'export function guarded(app) {',
		prompt: {
			fr: 'Garde `GET /secret` derrière l’en-tête `x-token: open` : sans lui, `401` en JSON `{ error: "nope" }` ; avec lui, `{ ok: true }`.',
			en: 'Guard `GET /secret` behind the `x-token: open` header: without it, `401` as JSON `{ error: "nope" }`; with it, `{ ok: true }`.'
		},
		examples: [
			[
				"(await request(guarded, { url: '/secret', headers: { 'x-token': 'open' } })).json",
				'{"ok":true}'
			],
			["(await request(guarded, { url: '/secret' })).status", '401'],
			["(await request(guarded, { url: '/secret' })).json", '{"error":"nope"}']
		],
		solution:
			"app.use('/secret', (req, res, next) => {\n  if (req.get('x-token') !== 'open') return res.status(401).json({ error: 'nope' });\n  next();\n});\napp.get('/secret', (req, res) => res.json({ ok: true }));",
		hints: [
			{
				fr: 'Un refus est une réponse : il ne rend pas la main, sinon la route répondrait quand même.',
				en: 'A refusal is a response: it does not hand over, or the route would answer anyway.'
			},
			{
				fr: '`req.get("x-token")` lit l’en-tête, `res.status(401).json(…)` refuse, `next()` laisse passer.',
				en: '`req.get("x-token")` reads the header, `res.status(401).json(…)` refuses, `next()` lets the request through.'
			}
		],
		why: {
			fr: 'Le middleware monté sur `/secret` voit la requête avant la route : répondre sans `next()` la termine là, `next()` rend la main à la route, seule à écrire `{ ok: true }`.',
			en: 'The middleware mounted on `/secret` sees the request before the route: answering without `next()` ends it there, `next()` hands over to the route, which alone writes `{ ok: true }`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur préparée', en: 'Prepared value' },
		signature: 'export function searched(app) {',
		prompt: {
			fr: 'Sur toute requête sous `/search`, pose la recherche normalisée dans `res.locals.term` — `String(req.query.q ?? "")`, espaces compris, coupés aux extrémités — puis réponds à `GET /search` en JSON `{ term }`.',
			en: 'On every request under `/search`, store the normalised search in `res.locals.term` — `String(req.query.q ?? "")`, spaces included, trimmed at both ends — then answer `GET /search` with the JSON `{ term }`.'
		},
		examples: [
			["(await request(searched, { url: '/search?q=%20express%20' })).json", '{"term":"express"}'],
			["(await request(searched, { url: '/search' })).json", '{"term":""}']
		],
		solution:
			"app.use('/search', (req, res, next) => {\n  res.locals.term = String(req.query.q ?? '').trim();\n  next();\n});\napp.get('/search', (req, res) => res.json({ term: res.locals.term }));",
		hints: [
			{
				fr: 'Une variable locale au middleware ne survit pas : il faut un endroit qui vit aussi longtemps que la réponse.',
				en: 'A variable local to the middleware does not survive: it needs a place that lives as long as the response.'
			},
			{
				fr: '`res.locals` reçoit la valeur, `next()` passe à la route qui la relit.',
				en: '`res.locals` takes the value, `next()` moves on to the route that reads it back.'
			}
		],
		why: {
			fr: '`res.locals` appartient à la réponse en cours : la route le relit deux couches plus loin, et la valeur posée par le middleware ne fuit pas vers une autre requête.',
			en: '`res.locals` belongs to the current response: the route reads it back two layers later, and the value the middleware set does not leak into another request.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Deux versions', en: 'Two versions' },
		signature: 'export function swapped(app) {',
		prompt: {
			fr: 'Déclare `GET /x` deux fois : la première répond `v1`, sauf quand `?v=2`, où elle laisse la seconde répondre `v2`.',
			en: 'Declare `GET /x` twice: the first answers `v1`, except when `?v=2`, where it lets the second answer `v2`.'
		},
		examples: [
			["(await request(swapped, { url: '/x' })).text", '"v1"'],
			["(await request(swapped, { url: '/x?v=2' })).text", '"v2"']
		],
		solution:
			"app.get('/x', (req, res, next) => {\n  if (req.query.v === '2') return next('route');\n  res.send('v1');\n});\napp.get('/x', (req, res) => res.send('v2'));",
		hints: [
			{
				fr: 'Un `next()` seul repasserait au gestionnaire suivant de la même route, et il n’y en a pas : le second `app.get` est une autre route.',
				en: 'A bare `next()` would move to the next handler of the same route, and there is none: the second `app.get` is another route.'
			},
			{
				fr: '`next("route")` sort de la route en cours pour reprendre à la suivante.',
				en: '`next("route")` leaves the current route and resumes at the next one.'
			}
		],
		why: {
			fr: '`next("route")` abandonne la route en cours et rend la main au routeur, qui rematche le chemin : la seconde route répond, là où la première aurait terminé la requête.',
			en: '`next("route")` gives up the current route and hands back to the router, which matches the path again: the second route answers, where the first would have ended the request.'
		}
	})
];
