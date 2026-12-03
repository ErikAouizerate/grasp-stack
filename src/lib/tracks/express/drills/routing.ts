import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Route à paramètre', en: 'Route with a parameter' },
		signature: 'export function users(app) {',
		prompt: {
			fr: 'Déclare `GET /users/:id` qui répond en JSON `{ id }` avec l’identifiant reçu.',
			en: 'Declare `GET /users/:id` answering with the JSON `{ id }` built from the received identifier.'
		},
		examples: [
			["(await request(users, { url: '/users/42' })).json", '{"id":"42"}'],
			["(await request(users, { url: '/users' })).status", '404']
		],
		solution: "app.get('/users/:id', (req, res) => res.json({ id: req.params.id }));",
		hints: [
			{
				fr: 'Le chemin doit accepter n’importe quel identifiant, sans quoi une seule valeur passerait.',
				en: 'The path has to accept any identifier, or a single value would pass.'
			},
			{
				fr: 'Un segment variable s’écrit `:id` dans le chemin, et se lit dans `req.params`.',
				en: 'A variable segment is written `:id` in the path, and read from `req.params`.'
			}
		],
		why: {
			fr: '`/users/:id` couvre un segment quelconque et rend la valeur en texte dans `req.params.id` ; un chemin sans identifiant ne correspond pas et tombe en 404.',
			en: '`/users/:id` covers any single segment and hands the value back as text in `req.params.id`; a path without an identifier does not match and falls to 404.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: '404 maison', en: 'Custom 404' },
		signature: 'export function notFound(app) {',
		prompt: {
			fr: 'Fais répondre `404` en JSON `{ error: "not found" }` à tout ce qui n’a pas été traité plus haut.',
			en: 'Answer `404` with the JSON `{ error: "not found" }` to anything not handled above.'
		},
		examples: [
			["(await request(notFound, { url: '/nope' })).status", '404'],
			["(await request(notFound, { url: '/nope' })).json", '{"error":"not found"}']
		],
		solution: "app.use((req, res) => res.status(404).json({ error: 'not found' }));",
		hints: [
			{
				fr: 'Le gestionnaire par défaut ne sert que s’il est placé après tout le reste : une réponse par chemin ne suffit pas.',
				en: 'The default handler only runs if it sits after everything else: one answer per path is not enough.'
			},
			{
				fr: '`app.use` sans chemin attrape tout, et `res.status(404)` précède `res.json`.',
				en: '`app.use` with no path catches everything, and `res.status(404)` comes before `res.json`.'
			}
		],
		why: {
			fr: 'Un `app.use` final, sans chemin, devient le fond de la pile : il ne s’exécute que si aucune route n’a répondu.',
			en: 'A final `app.use` with no path becomes the bottom of the stack: it only runs when no route answered.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Pagination par défaut', en: 'Default pagination' },
		signature: 'export function pager(app) {',
		prompt: {
			fr: 'Sur `GET /items`, renvoie `{ page }` : le nombre de `?page=`, et `1` quand il manque.',
			en: 'On `GET /items`, return `{ page }`: the number from `?page=`, and `1` when it is missing.'
		},
		examples: [
			["(await request(pager, { url: '/items' })).json", '{"page":1}'],
			["(await request(pager, { url: '/items?page=7' })).json", '{"page":7}']
		],
		solution:
			"app.get('/items', (req, res) => {\n  const page = Number(req.query.page ?? 1);\n  res.json({ page });\n});",
		hints: [
			{
				fr: 'La query arrive en texte, et une absence n’est pas une valeur comme les autres : deux conversions se cachent ici.',
				en: 'The query arrives as text, and a missing value is not like the others: two conversions hide here.'
			},
			{
				fr: '`req.query.page` lit la clé, `?? 1` couvre l’absence, et `Number` la ramène en nombre.',
				en: '`req.query.page` reads the key, `?? 1` covers absence, and `Number` brings it back to a number.'
			}
		],
		why: {
			fr: 'La query est du texte : `?? 1` pose la valeur par défaut avant `Number`, et sans lui `Number(undefined)` donnerait `NaN`, sérialisé en `null`.',
			en: 'The query is text: `?? 1` sets the default before `Number`, and without it `Number(undefined)` would give `NaN`, serialised as `null`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Joker nommé', en: 'Named wildcard' },
		signature: 'export function fileTree(app) {',
		prompt: {
			fr: 'Déclare `GET /files/*path` et renvoie `{ path }`, les segments rejoints par `/`.',
			en: 'Declare `GET /files/*path` and return `{ path }`, the segments joined by `/`.'
		},
		examples: [
			["(await request(fileTree, { url: '/files/a/b' })).json", '{"path":"a/b"}'],
			["(await request(fileTree, { url: '/files/a' })).json", '{"path":"a"}']
		],
		solution:
			"app.get('/files/*path', (req, res) => res.json({ path: req.params.path.join('/') }));",
		hints: [
			{
				fr: 'Un joker ne se nomme plus `*` depuis Express 5, et ce qu’il capture n’est pas une chaîne.',
				en: 'A wildcard is no longer named `*` since Express 5, and what it captures is not a string.'
			},
			{
				fr: '`/*path` déclare le joker, `req.params.path` rend un tableau de segments.',
				en: '`/*path` declares the wildcard, `req.params.path` yields an array of segments.'
			}
		],
		why: {
			fr: 'Un joker nommé de path-to-regexp 8 rend un tableau ; c’est `.join("/")` qui reconstitue le chemin, et `*` seul lève une `TypeError`.',
			en: 'A named wildcard from path-to-regexp 8 yields an array; `.join("/")` rebuilds the path, and a bare `*` raises a `TypeError`.'
		}
	})
];
