import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Statut de création', en: 'Creation status' },
		signature: 'export function created(app) {',
		prompt: {
			fr: 'Déclare `POST /items` qui répond `201` avec le JSON `{ id: 1 }`.',
			en: 'Declare `POST /items` answering `201` with the JSON `{ id: 1 }`.'
		},
		examples: [
			["(await request(created, { method: 'POST', url: '/items' })).status", '201'],
			["(await request(created, { url: '/items' })).status", '404']
		],
		solution: "app.post('/items', (req, res) => {\n  res.status(201).json({ id: 1 });\n});",
		hints: [
			{
				fr: 'Une réponse a un statut avant d’avoir un corps : l’ordre des deux appels décide de ce que le test lit.',
				en: 'A response has a status before it has a body: the order of the two calls decides what the test reads.'
			},
			{
				fr: '`res.status(201)` rend la réponse, et `res.json` l’envoie avec le statut déjà posé.',
				en: '`res.status(201)` returns the response, and `res.json` sends it with the status already set.'
			}
		],
		why: {
			fr: 'Le statut part avec les en-têtes : `res.status` doit précéder `res.json`, et une route déclarée en `POST` ne répond pas à un `GET`, qui tombe en 404.',
			en: 'The status leaves with the headers: `res.status` has to precede `res.json`, and a route declared as `POST` does not answer a `GET`, which falls to 404.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'En-tête coupé', en: 'Header removed' },
		signature: 'export function lean(app) {',
		prompt: {
			fr: 'Déclare `GET /ping` qui répond `pong`, et fais en sorte que la réponse ne porte pas l’en-tête `x-powered-by`.',
			en: 'Declare `GET /ping` answering `pong`, and make sure the response carries no `x-powered-by` header.'
		},
		examples: [
			["(await request(lean, { url: '/ping' })).headers['x-powered-by']", 'undefined'],
			["(await request(lean, { url: '/ping' })).text", '"pong"']
		],
		solution: "app.disable('x-powered-by');\napp.get('/ping', (req, res) => res.send('pong'));",
		hints: [
			{
				fr: 'L’app ajoute un en-tête que rien dans tes routes n’écrit : c’est un réglage d’app, pas une ligne de gestionnaire.',
				en: 'The app adds a header nothing in your routes writes: it is an app setting, not a handler line.'
			},
			{
				fr: '`app.disable` éteint ce réglage une fois pour toutes, et `res.send` envoie le texte.',
				en: '`app.disable` turns that setting off once and for all, and `res.send` sends the text.'
			}
		],
		why: {
			fr: 'Express pose `X-Powered-By: Express` sur toute réponse : `app.disable` le coupe avant la première requête, et le test lit alors `undefined` au lieu d’une chaîne.',
			en: 'Express sets `X-Powered-By: Express` on every response: `app.disable` removes it before the first request, and the test then reads `undefined` instead of a string.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Redirection', en: 'Redirect' },
		signature: 'export function legacy(app) {',
		prompt: {
			fr: 'Déclare `GET /go` qui redirige vers `/there` : le test lit la réponse, il ne suit pas la cible.',
			en: 'Declare `GET /go` redirecting to `/there`: the test reads the response, it does not follow the target.'
		},
		examples: [
			["(await request(legacy, { url: '/go' })).status", '302'],
			["(await request(legacy, { url: '/go' })).headers.location", '"/there"']
		],
		solution: "app.get('/go', (req, res) => res.redirect('/there'));",
		hints: [
			{
				fr: 'La cible d’une redirection n’est pas un corps : c’est un en-tête, et le statut dit qu’elle n’est pas définitive.',
				en: 'A redirect target is not a body: it is a header, and the status says it is not permanent.'
			},
			{
				fr: '`res.redirect` pose le statut et `Location` en un seul appel.',
				en: '`res.redirect` sets the status and `Location` in one call.'
			}
		],
		why: {
			fr: '`res.redirect` répond `302` par défaut et met la cible telle quelle dans `Location` : un test lit la redirection elle-même, jamais la page vers laquelle elle pointe.',
			en: '`res.redirect` answers `302` by default and puts the target as given into `Location`: a test reads the redirect itself, never the page it points at.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Suppression sans corps', en: 'Delete without a body' },
		signature: 'export function removal(app) {',
		prompt: {
			fr: 'Déclare `DELETE /items/:id` qui répond `204`, sans corps : le test n’a rien à parser.',
			en: 'Declare `DELETE /items/:id` answering `204`, with no body: the test has nothing to parse.'
		},
		examples: [
			["(await request(removal, { method: 'DELETE', url: '/items/7' })).status", '204'],
			["(await request(removal, { method: 'DELETE', url: '/items/7' })).text", '""']
		],
		solution: "app.delete('/items/:id', (req, res) => {\n  res.status(204).end();\n});",
		hints: [
			{
				fr: 'Un `204` annonce qu’il n’y a rien à lire : envoyer un corps contredirait le statut que le test vérifie.',
				en: 'A `204` announces there is nothing to read: sending a body would contradict the status the test checks.'
			},
			{
				fr: '`res.status(204)` puis `res.end()`, qui termine la réponse sans écrire.',
				en: '`res.status(204)` then `res.end()`, which ends the response without writing.'
			}
		],
		why: {
			fr: 'Un `204` n’a pas de corps : `res.end()` termine la réponse, et le test lit un statut, un `text` vide et un `json` à `null`.',
			en: 'A `204` has no body: `res.end()` ends the response, and the test reads a status, an empty `text` and a `json` set to `null`.'
		}
	})
];
