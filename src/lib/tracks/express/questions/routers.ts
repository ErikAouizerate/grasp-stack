import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '```js\nconst api = express.Router();\napi.get("/x", h);\napp.use("/api", api);\n```\nQuelle requête atteint `h` ?',
			en: '```js\nconst api = express.Router();\napi.get("/x", h);\napp.use("/api", api);\n```\nWhich request reaches `h`?'
		},
		['`GET /api/x`', '`GET /x`', '`GET /api/api/x`', '`GET /x/api`'],
		0,
		{
			fr: 'Le montage retire le préfixe avant que le routeur ne compare : son `/x` est le `/api/x` du client.',
			en: 'Mounting strips the prefix before the router compares: its `/x` is the client’s `/api/x`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un routeur déclare `router.get("/", h)` et se monte par `app.use("/api", router)`. Quelles requêtes atteignent `h` ?',
			en: 'A router declares `router.get("/", h)` and is mounted with `app.use("/api", router)`. Which requests reach `h`?'
		},
		[
			{ fr: '`GET /api` et `GET /api/`', en: '`GET /api` and `GET /api/`' },
			{ fr: '`GET /api/` seulement', en: '`GET /api/` only' },
			{ fr: '`GET /api` seulement', en: '`GET /api` only' },
			{
				fr: 'Aucune : il faut une route sur `/api` dans l’app',
				en: 'None: the app needs a route on `/api`'
			}
		],
		0,
		{
			fr: 'Après le montage, `req.url` vaut `/` pour les deux formes : la route racine du routeur les sert toutes les deux.',
			en: 'After mounting, `req.url` is `/` for both forms: the router’s root route serves them both.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un routeur monté sur `/api` ne correspond à aucune de ses routes. Que se passe-t-il ?',
			en: 'A router mounted on `/api` matches none of its routes. What happens?'
		},
		[
			{
				fr: 'La requête reprend dans la pile de l’app, après le montage',
				en: 'The request resumes in the app’s stack, after the mount'
			},
			{ fr: 'Le routeur répond `404`', en: 'The router answers `404`' },
			{ fr: 'Le montage lève une erreur', en: 'The mount throws' },
			{
				fr: 'La requête est rejouée une seconde fois',
				en: 'The request is replayed a second time'
			}
		],
		0,
		{
			fr: 'Un routeur est une couche comme une autre : sans réponse il rend la main, et c’est le `finalhandler` ou un `app.use` final qui tranche.',
			en: 'A router is a layer like any other: with no answer it hands over, and the `finalhandler` or a final `app.use` decides.'
		}
	),
	q(
		'facile',
		{
			fr: 'Dans un gestionnaire du routeur monté sur `/api`, que vaut `req.baseUrl` pour `GET /api/users/42` ?',
			en: 'In a handler of the router mounted on `/api`, what is `req.baseUrl` for `GET /api/users/42`?'
		},
		['`/api`', '`/api/users/42`', '`""`', '`undefined`'],
		0,
		{
			fr: '`baseUrl` garde le chemin de montage, `req.url` le chemin restant et `req.originalUrl` l’URL du client : trois lectures du même chemin.',
			en: '`baseUrl` keeps the mount path, `req.url` the remaining path and `req.originalUrl` the client’s URL: three readings of the same path.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Le même routeur est monté deux fois, `app.use("/a", r)` puis `app.use("/b", r)`. Que répond `GET /b/x` avec `r.get("/x", …)` ?',
			en: 'The same router is mounted twice, `app.use("/a", r)` then `app.use("/b", r)`. What answers `GET /b/x` with `r.get("/x", …)`?'
		},
		[
			{
				fr: 'La route du routeur, avec `req.baseUrl` à `/b`',
				en: 'The router’s route, with `req.baseUrl` at `/b`'
			},
			{
				fr: '`404` : une fonction ne se monte qu’une fois',
				en: '`404`: a function mounts only once'
			},
			{
				fr: 'Les deux montages répondent, l’un après l’autre',
				en: 'Both mounts answer, one after the other'
			},
			{ fr: 'Une erreur au démarrage', en: 'A startup error' }
		],
		0,
		{
			fr: 'Un routeur ne stocke pas son préfixe : il le lit dans `req.baseUrl` à chaque requête, donc le même code sert les deux montages.',
			en: 'A router stores no prefix: it reads it from `req.baseUrl` per request, so the same code serves both mounts.'
		}
	),
	q(
		'moyen',
		{
			fr: '```js\nconst r = express.Router();\nr.get("/posts/:postId", h);\napp.use("/users/:userId", r);\n```\nPour `GET /users/7/posts/9`, que vaut `req.params` dans `h` ?',
			en: '```js\nconst r = express.Router();\nr.get("/posts/:postId", h);\napp.use("/users/:userId", r);\n```\nFor `GET /users/7/posts/9`, what is `req.params` in `h`?'
		},
		['`{ postId: "9" }`', '`{ userId: "7", postId: "9" }`', '`{ userId: "7" }`', '`{}`'],
		0,
		{
			fr: 'Sans `mergeParams`, le routeur réécrit `req.params` avec ce que sa propre route a capturé : le paramètre du montage disparaît.',
			en: 'Without `mergeParams`, the router rewrites `req.params` with what its own route captured: the mount parameter disappears.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Même montage, mais `express.Router({ mergeParams: true })`. Que vaut `req.params` pour `GET /users/7/posts/9` ?',
			en: 'Same mount, but `express.Router({ mergeParams: true })`. What is `req.params` for `GET /users/7/posts/9`?'
		},
		[
			'`{ userId: "7", postId: "9" }`',
			'`{ postId: "9" }`',
			'`{ userId: "7" }`',
			'`{ userId: ["7"], postId: ["9"] }`'
		],
		0,
		{
			fr: '`mergeParams` recopie les paramètres du parent dans ceux du routeur : c’est le seul moyen de voir `:userId` depuis l’intérieur.',
			en: '`mergeParams` copies the parent’s parameters into the router’s own: it is the only way to see `:userId` from the inside.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`app.use("/parent/:id", r)` avec `mergeParams: true`, et `r.get("/:id", h)`. Pour `GET /parent/outer/inner`, que vaut `req.params.id` dans `h` ?',
			en: '`app.use("/parent/:id", r)` with `mergeParams: true`, and `r.get("/:id", h)`. For `GET /parent/outer/inner`, what is `req.params.id` in `h`?'
		},
		[
			{ fr: '`inner` : le routeur écrase le parent', en: '`inner`: the router overwrites the parent' },
			{ fr: '`outer` : le parent gagne', en: '`outer`: the parent wins' },
			{
				fr: 'Une erreur : deux fois le même nom',
				en: 'An error: the same name twice'
			},
			{ fr: '`["outer", "inner"]`', en: '`["outer", "inner"]`' }
		],
		0,
		{
			fr: 'La fusion recopie le parent puis écrit par-dessus les paramètres du routeur : à nom égal, c’est le plus proche de la route qui reste.',
			en: 'The merge copies the parent then writes the router’s parameters over it: on a shared name, the one closest to the route stays.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un routeur `r` est monté par `app.use("/api", r)`, et l’app déclare ensuite `app.get("/api/x", …)`. Qui répond à `GET /api/x` ?',
			en: 'A router `r` is mounted with `app.use("/api", r)`, and the app then declares `app.get("/api/x", …)`. Who answers `GET /api/x`?'
		},
		[
			{
				fr: 'Le routeur, s’il a une route `/x`',
				en: 'The router, if it has an `/x` route'
			},
			{
				fr: 'La route de l’app : un montage est un préfixe plus faible',
				en: 'The app route: a mount is a weaker prefix'
			},
			{
				fr: 'Les deux, sur la même réponse',
				en: 'Both, on the same response'
			},
			{
				fr: 'Erreur : deux gestionnaires pour le même chemin',
				en: 'An error: two handlers for the same path'
			}
		],
		0,
		{
			fr: 'Un montage est une couche de la pile : une requête qui y trouve sa route n’atteint jamais la route de l’app déclarée après.',
			en: 'A mount is a layer of the stack: a request that finds its route there never reaches the app route declared after.'
		}
	),
	q(
		'moyen',
		{
			fr: '```js\nconst r = express.Router();\nr.get("/api/x", h);\napp.use("/api", r);\n```\nQue répond `GET /api/x` ?',
			en: '```js\nconst r = express.Router();\nr.get("/api/x", h);\napp.use("/api", r);\n```\nWhat answers `GET /api/x`?'
		},
		[
			{
				fr: '`404` : le chemin complet est `/api/api/x`',
				en: '`404`: the full path is `/api/api/x`'
			},
			{ fr: 'La réponse de `h`', en: '`h`’s response' },
			{
				fr: 'La réponse de `h`, avec le préfixe compté deux fois',
				en: '`h`’s response, with the prefix counted twice'
			},
			{ fr: 'Une erreur : chemin en double', en: 'An error: duplicated path' }
		],
		0,
		{
			fr: 'Le préfixe de montage est retiré avant que le routeur ne compare : une route de routeur ne doit jamais le répéter.',
			en: 'The mount prefix is stripped before the router compares: a router route must never repeat it.'
		}
	),
	q(
		'difficile',
		{
			fr: '`app.use("/users/:userId", outer)`, puis `outer.use("/posts", inner)` avec `inner = express.Router({ mergeParams: true })` et `outer` créé sans option. Pour `GET /users/7/posts/9`, que vaut `req.params` dans une route `/:postId` de `inner` ?',
			en: '`app.use("/users/:userId", outer)`, then `outer.use("/posts", inner)` with `inner = express.Router({ mergeParams: true })` and `outer` created with no option. For `GET /users/7/posts/9`, what is `req.params` in a `/:postId` route of `inner`?'
		},
		[
			{
				fr: '`{ postId: "9" }` : la fusion s’arrête au routeur qui ne l’a pas activée',
				en: '`{ postId: "9" }`: the merge stops at the router that did not enable it'
			},
			{ fr: '`{ userId: "7", postId: "9" }`', en: '`{ userId: "7", postId: "9" }`' },
			{ fr: '`{ userId: "7" }`', en: '`{ userId: "7" }`' },
			{ fr: '`{}`', en: '`{}`' }
		],
		0,
		{
			fr: 'Chaque routeur décide pour lui-même : `outer` sans `mergeParams` a déjà perdu `:userId`, et `inner` ne peut fusionner que ce qu’on lui transmet.',
			en: 'Each router decides for itself: `outer` without `mergeParams` has already lost `:userId`, and `inner` can only merge what it is handed.'
		}
	),
	q(
		'difficile',
		{
			fr: '`app.use("/a/:id", r)` et `r.get("/:id", h)`, avec `r = express.Router()`. Que répond `GET /a/9` ?',
			en: '`app.use("/a/:id", r)` and `r.get("/:id", h)`, with `r = express.Router()`. What answers `GET /a/9`?'
		},
		[
			{
				fr: '`404` : le montage a consommé le segment, `req.url` vaut `/` dans le routeur',
				en: '`404`: the mount consumed the segment, `req.url` is `/` inside the router'
			},
			{ fr: 'La réponse de `h`, avec `id` = `9`', en: '`h`’s response, with `id` = `9`' },
			{
				fr: 'La réponse de `h`, avec `id` = `undefined`',
				en: '`h`’s response, with `id` = `undefined`'
			},
			{
				fr: 'Une erreur : deux paramètres pour un seul segment',
				en: 'An error: two parameters for one segment'
			}
		],
		0,
		{
			fr: 'Un préfixe monté retire tout ce qu’il a capturé : il ne reste rien à comparer à `/:id`, et la route du routeur ne s’exécute pas.',
			en: 'A mounted prefix strips everything it captured: nothing is left to match `/:id`, and the router’s route never runs.'
		}
	)
];
