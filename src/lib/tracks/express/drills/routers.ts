import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Montage', en: 'Mount' },
		signature: 'export function api(app) {',
		prompt: {
			fr: 'Monte un routeur sur `/api` : `GET /health` y répond `{ ok: true }` en JSON.',
			en: 'Mount a router on `/api`: `GET /health` answers `{ ok: true }` there as JSON.'
		},
		examples: [
			["(await request(api, { url: '/api/health' })).json", '{"ok":true}'],
			["(await request(api, { url: '/health' })).status", '404']
		],
		solution:
			"const router = express.Router();\nrouter.get('/health', (req, res) => res.json({ ok: true }));\napp.use('/api', router);",
		hints: [
			{
				fr: 'La route doit vivre dans un routeur, pas sur l’app : le préfixe est ce que le montage ajoute.',
				en: 'The route has to live in a router, not on the app: the prefix is what the mount adds.'
			},
			{
				fr: '`express.Router()` crée le routeur, `app.use("/api", router)` le monte.',
				en: '`express.Router()` creates the router, `app.use("/api", router)` mounts it.'
			}
		],
		why: {
			fr: 'Le chemin écrit dans le routeur est relatif au montage : `/health` devient `/api/health`, et rien ne répond à la racine.',
			en: 'The path written in the router is relative to the mount: `/health` becomes `/api/health`, and nothing answers at the root.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Deux préfixes', en: 'Two prefixes' },
		signature: 'export function mirrored(app) {',
		prompt: {
			fr: 'Monte un seul routeur sur `/a` et sur `/b` : `GET /where` répond `{ base }`, où `base` est le préfixe réellement utilisé.',
			en: 'Mount a single router on `/a` and on `/b`: `GET /where` answers `{ base }`, where `base` is the prefix actually used.'
		},
		examples: [
			["(await request(mirrored, { url: '/a/where' })).json", '{"base":"/a"}'],
			["(await request(mirrored, { url: '/b/where' })).json", '{"base":"/b"}']
		],
		solution:
			"const router = express.Router();\nrouter.get('/where', (req, res) => res.json({ base: req.baseUrl }));\napp.use('/a', router);\napp.use('/b', router);",
		hints: [
			{
				fr: 'Un seul routeur doit servir les deux préfixes : le chemin de montage ne peut donc pas être écrit dans sa route.',
				en: 'One router has to serve both prefixes: the mount path therefore cannot be written in its route.'
			},
			{
				fr: '`req.baseUrl` donne le préfixe de la requête en cours, sans rien stocker dans le routeur.',
				en: '`req.baseUrl` gives the current request’s prefix, without storing anything in the router.'
			}
		],
		why: {
			fr: 'Un routeur ne connaît pas son préfixe : le monter deux fois ajoute deux entrées dans la pile de l’app, et `req.baseUrl` dit par laquelle la requête est passée.',
			en: 'A router does not know its prefix: mounting it twice adds two entries to the app’s stack, and `req.baseUrl` tells which one the request went through.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Paramètres fusionnés', en: 'Merged parameters' },
		signature: 'export function posts(app) {',
		prompt: {
			fr: 'Monte un routeur sur `/users/:userId` : sa route `GET /posts/:postId` répond `{ userId, postId }`.',
			en: 'Mount a router on `/users/:userId`: its `GET /posts/:postId` route answers `{ userId, postId }`.'
		},
		examples: [
			["(await request(posts, { url: '/users/7/posts/9' })).json", '{"userId":"7","postId":"9"}'],
			["(await request(posts, { url: '/users/7' })).status", '404']
		],
		solution:
			"const router = express.Router({ mergeParams: true });\nrouter.get('/posts/:postId', (req, res) => res.json({ userId: req.params.userId, postId: req.params.postId }));\napp.use('/users/:userId', router);",
		hints: [
			{
				fr: 'Les paramètres du montage ne traversent pas un routeur par défaut : il faut le lui demander à la création.',
				en: 'Mount parameters do not cross a router by default: the router has to be asked at creation time.'
			},
			{
				fr: '`express.Router({ mergeParams: true })` recopie les paramètres du parent dans `req.params`.',
				en: '`express.Router({ mergeParams: true })` copies the parent’s parameters into `req.params`.'
			}
		],
		why: {
			fr: 'Sans `mergeParams`, le routeur réécrit `req.params` avec ce que sa propre route a capturé : `:userId` n’existe plus à l’intérieur.',
			en: 'Without `mergeParams`, the router rewrites `req.params` with what its own route captured: `:userId` no longer exists inside.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Repli', en: 'Fallback' },
		signature: 'export function guarded(app) {',
		prompt: {
			fr: 'Monte un routeur sur `/api` dont `GET /ping` répond `pong`, puis fais répondre tout le reste en `404` JSON `{ error: "not found", url }`, `url` étant `req.url` vu par l’app.',
			en: 'Mount a router on `/api` whose `GET /ping` answers `pong`, then answer everything else with a `404` JSON `{ error: "not found", url }`, `url` being the `req.url` the app sees.'
		},
		examples: [
			["(await request(guarded, { url: '/api/ping' })).text", '"pong"'],
			[
				"(await request(guarded, { url: '/api/nope' })).json",
				'{"error":"not found","url":"/api/nope"}'
			],
			["(await request(guarded, { url: '/' })).status", '404']
		],
		solution:
			"const router = express.Router();\nrouter.get('/ping', (req, res) => res.send('pong'));\napp.use('/api', router);\napp.use((req, res) => res.status(404).json({ error: 'not found', url: req.url }));",
		hints: [
			{
				fr: 'Le routeur laisse passer ce qu’il ne connaît pas : la réponse de repli vit donc dans l’app, après le montage.',
				en: 'The router hands over what it does not know: the fallback answer therefore lives in the app, after the mount.'
			},
			{
				fr: 'Un `app.use` sans chemin en dernière position, avec `res.status(404).json(…)`.',
				en: 'A path-less `app.use` in last position, with `res.status(404).json(…)`.'
			}
		],
		why: {
			fr: 'Un routeur qui ne correspond pas rend la main et l’app reprend avec le préfixe restauré dans `req.url` : le repli voit encore le chemin complet.',
			en: 'A router that does not match hands over and the app resumes with the prefix restored in `req.url`: the fallback still sees the whole path.'
		}
	})
];
