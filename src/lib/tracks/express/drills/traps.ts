import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Casse du chemin', en: 'Path case' },
		signature: 'export function health(app) {',
		prompt: {
			fr: 'Déclare `GET /health` qui répond `ok`, et fais en sorte que `/HEALTH` reste un 404.',
			en: 'Declare `GET /health` answering `ok`, and make sure `/HEALTH` stays a 404.'
		},
		examples: [
			["(await request(health, { url: '/health' })).text", '"ok"'],
			["(await request(health, { url: '/HEALTH' })).status", '404']
		],
		solution:
			"app.set('case sensitive routing', true);\napp.get('/health', (req, res) => res.send('ok'));",
		hints: [
			{
				fr: 'Par défaut la casse ne compte pas : deux chemins qui ne diffèrent que par elle se confondent.',
				en: 'By default case does not count: two paths differing only in case are the same route.'
			},
			{
				fr: 'Un réglage d’app gouverne la comparaison des chemins, et il se pose avec `app.set`.',
				en: 'One app setting governs path comparison, and it is set with `app.set`.'
			}
		],
		why: {
			fr: 'Express compare les chemins sans tenir compte de la casse tant que `case sensitive routing` est désactivé : le réglage la rend significative, et `/HEALTH` retombe alors sur le 404 du `finalhandler`.',
			en: 'Express compares paths ignoring case as long as `case sensitive routing` is off: the setting makes case significant, and `/HEALTH` then falls to the `finalhandler` 404.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Cookie de session', en: 'Session cookie' },
		signature: 'export function login(app) {',
		prompt: {
			fr: 'Sur `GET /login`, pose le cookie `session` valant `a b`, illisible depuis JavaScript, puis réponds `ok`.',
			en: 'On `GET /login`, set the `session` cookie to `a b`, unreadable from JavaScript, then answer `ok`.'
		},
		examples: [
			[
				"(await request(login, { url: '/login' })).headers['set-cookie']",
				'"session=a%20b; Path=/; HttpOnly"'
			],
			["(await request(login, { url: '/login' })).text", '"ok"']
		],
		solution:
			"app.get('/login', (req, res) => {\n  res.cookie('session', 'a b', { httpOnly: true });\n  res.send('ok');\n});",
		hints: [
			{
				fr: 'La valeur ne part pas telle quelle : le cookie est encodé, et `Path` arrive même quand on ne le demande pas.',
				en: 'The value does not leave as written: the cookie is encoded, and `Path` comes even when unasked.'
			},
			{
				fr: '`res.cookie` prend le nom, la valeur, puis un objet d’options où `httpOnly` s’écrit en camelCase.',
				en: '`res.cookie` takes the name, the value, then an options object where `httpOnly` is camelCase.'
			}
		],
		why: {
			fr: '`res.cookie` encode la valeur par `encodeURIComponent` et pose `Path=/` par défaut, mais `HttpOnly` ne vient que si l’option est écrite.',
			en: '`res.cookie` encodes the value with `encodeURIComponent` and sets `Path=/` by default, but `HttpOnly` only comes when the option is written.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Liste des méthodes', en: 'Method list' },
		signature: 'export function verbs(app) {',
		prompt: {
			fr: 'Déclare `GET /status` et `POST /health`, tous deux répondant `ok`, et laisse Express répondre seul aux `OPTIONS` : l’en-tête `Allow` annonce ce que chaque route accepte.',
			en: 'Declare `GET /status` and `POST /health`, both answering `ok`, and let Express answer `OPTIONS` itself: the `Allow` header announces what each route accepts.'
		},
		examples: [
			[
				"(await request(verbs, { method: 'OPTIONS', url: '/status' })).headers.allow",
				'"GET, HEAD"'
			],
			["(await request(verbs, { method: 'OPTIONS', url: '/health' })).headers.allow", '"POST"'],
			["(await request(verbs, { method: 'OPTIONS', url: '/nope' })).status", '404']
		],
		solution:
			"app.get('/status', (req, res) => res.send('ok'));\napp.post('/health', (req, res) => res.send('ok'));",
		hints: [
			{
				fr: 'Aucun gestionnaire `OPTIONS` n’est à écrire : le routeur en produit un quand une route correspond au chemin.',
				en: 'No `OPTIONS` handler is to be written: the router produces one when a route matches the path.'
			},
			{
				fr: '`app.get` enregistre aussi `HEAD`, et la liste part dans l’en-tête `Allow`.',
				en: '`app.get` registers `HEAD` too, and the list leaves in the `Allow` header.'
			}
		],
		why: {
			fr: 'Le routeur répond lui-même aux `OPTIONS` d’un chemin qu’une route couvre : il liste les méthodes de cette route dans `Allow`, et laisse un chemin sans route au 404.',
			en: 'The router answers `OPTIONS` itself on any path a route covers: it lists that route’s methods in `Allow`, and leaves a path with no route to the 404.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Chargement unique', en: 'Single load' },
		signature: 'export function counted(app) {',
		prompt: {
			fr: 'Deux routes déclarent `/u/:id` : la première sort par `next("route")`, la seconde répond `{ loads }`. `app.param` charge l’identifiant, et le compteur doit valoir `1`.',
			en: 'Two routes declare `/u/:id`: the first leaves with `next("route")`, the second answers `{ loads }`. `app.param` loads the identifier, and the counter must read `1`.'
		},
		examples: [
			["(await request(counted, { url: '/u/7' })).json", '{"loads":1}'],
			["(await request(counted, { url: '/u' })).status", '404']
		],
		solution:
			"let loads = 0;\napp.param('id', (req, res, next, id) => {\n  loads += 1;\n  next();\n});\napp.get('/u/:id', (req, res, next) => next('route'));\napp.get('/u/:id', (req, res) => res.json({ loads }));",
		hints: [
			{
				fr: 'Deux routes, un seul chargement : le crochet vit au niveau du routeur, pas de chaque route.',
				en: 'Two routes, one load: the hook lives at the router level, not inside each route.'
			},
			{
				fr: '`app.param` prend le nom du paramètre, puis un rappel `(req, res, next, id)` qui doit appeler `next()`.',
				en: '`app.param` takes the parameter name, then a `(req, res, next, id)` callback that has to call `next()`.'
			}
		],
		why: {
			fr: 'Un crochet de paramètre tourne une fois par requête, même quand plusieurs routes déclarent le même `:id` : la seconde route retrouve la valeur déjà chargée.',
			en: 'A parameter callback runs once per request, even when several routes declare the same `:id`: the second route finds the value already loaded.'
		}
	})
];
