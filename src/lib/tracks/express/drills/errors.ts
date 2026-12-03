import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Erreur traduite', en: 'Translated error' },
		signature: 'export function typed(app) {',
		prompt: {
			fr: '`GET /boom` lève une `Error("boom")`. Réponds `400` en JSON `{ error: message }` depuis un gestionnaire d’erreur, sans transformer le 404 d’un chemin inconnu.',
			en: '`GET /boom` throws an `Error("boom")`. Answer `400` as JSON `{ error: message }` from an error handler, without turning the 404 of an unknown path into one.'
		},
		examples: [
			["(await request(typed, { url: '/boom' })).json", '{"error":"boom"}'],
			["(await request(typed, { url: '/nope' })).status", '404']
		],
		solution:
			"app.get('/boom', () => {\n  throw new Error('boom');\n});\napp.use((err, req, res, next) => res.status(400).json({ error: err.message }));",
		hints: [
			{
				fr: 'Un gestionnaire d’erreur ne voit que les erreurs : un chemin inconnu ne passe pas par lui, c’est le `finalhandler` qui répond.',
				en: 'An error handler only sees errors: an unknown path never goes through it, the `finalhandler` answers.'
			},
			{
				fr: 'Quatre paramètres, `err` en premier, puis `res.status(400).json({ error: err.message })` après la route.',
				en: 'Four parameters, `err` first, then `res.status(400).json({ error: err.message })` after the route.'
			}
		],
		why: {
			fr: 'Express reconnaît un gestionnaire d’erreur à ses quatre paramètres : placé après la route, il reçoit l’exception, et un chemin sans route reste un 404 parce qu’aucune erreur n’a été levée.',
			en: 'Express recognises an error handler by its four parameters: placed after the route, it receives the exception, and a path with no route stays a 404 because no error was thrown.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Rejet asynchrone', en: 'Async rejection' },
		signature: 'export function asyncRoute(app) {',
		prompt: {
			fr: '`GET /fail` lève dans un gestionnaire `async` et doit finir en `503` JSON `{ msg: message }` ; `GET /ok` répond `{ ok: true }`. Un seul gestionnaire d’erreur.',
			en: '`GET /fail` throws inside an `async` handler and must end as `503` JSON `{ msg: message }`; `GET /ok` answers `{ ok: true }`. One error handler.'
		},
		examples: [
			["(await request(asyncRoute, { url: '/fail' })).json", '{"msg":"nope"}'],
			["(await request(asyncRoute, { url: '/ok' })).json", '{"ok":true}']
		],
		solution:
			"app.get('/fail', async () => {\n  throw new Error('nope');\n});\napp.get('/ok', async (req, res) => {\n  res.json({ ok: true });\n});\napp.use((err, req, res, next) => res.status(503).json({ msg: err.message }));",
		hints: [
			{
				fr: 'Rien à attraper ici : la promesse rejetée est déjà l’erreur, Express 5 s’en charge.',
				en: 'Nothing to catch here: the rejected promise already is the error, Express 5 takes care of it.'
			},
			{
				fr: 'Un gestionnaire `async` et un `app.use` à quatre paramètres suffisent.',
				en: 'An `async` handler and a four-argument `app.use` are enough.'
			}
		],
		why: {
			fr: 'Express 5 attend la promesse rendue par un gestionnaire : le rejet devient `next(err)` tout seul, là où Express 4 laissait la requête pendre.',
			en: 'Express 5 awaits the promise a handler returns: the rejection becomes `next(err)` on its own, where Express 4 left the request hanging.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Paramètre refusé', en: 'Rejected parameter' },
		signature: 'export function checked(app) {',
		prompt: {
			fr: 'Sur `GET /items/:id`, refuse en `400` JSON `{ error: "bad id" }` quand l’identifiant n’est pas un entier, et réponds `{ id }` en nombre sinon. Le refus passe par `next(err)` jusqu’à un gestionnaire d’erreur.',
			en: 'On `GET /items/:id`, refuse with `400` JSON `{ error: "bad id" }` when the identifier is not an integer, and answer `{ id }` as a number otherwise. The refusal goes through `next(err)` up to an error handler.'
		},
		examples: [
			["(await request(checked, { url: '/items/7' })).json", '{"id":7}'],
			["(await request(checked, { url: '/items/abc' })).json", '{"error":"bad id"}']
		],
		solution:
			"const check = (req, res, next) => {\n  const id = Number(req.params.id);\n  if (!Number.isInteger(id)) return next(new Error('bad id'));\n  res.locals.id = id;\n  next();\n};\napp.get('/items/:id', check, (req, res) => res.json({ id: res.locals.id }));\napp.use((err, req, res, next) => res.status(400).json({ error: err.message }));",
		hints: [
			{
				fr: 'Le garde ne répond pas au refus : c’est la pile d’erreur qui s’en charge, et elle est déclarée à part, après la route.',
				en: 'The guard does not answer the refusal: the error stack does, and it is declared separately, after the route.'
			},
			{
				fr: '`next(new Error("bad id"))` depuis le garde, puis un `app.use` à quatre paramètres qui écrit le 400.',
				en: '`next(new Error("bad id"))` from the guard, then a four-argument `app.use` that writes the 400.'
			}
		],
		why: {
			fr: '`next(err)` saute le gestionnaire de route et va au gestionnaire d’erreur : le refus et la réponse empruntent deux chemins séparés, et `res.locals` porte l’identifiant converti d’une couche à l’autre.',
			en: '`next(err)` skips the route handler and goes to the error handler: the refusal and the answer take two separate paths, and `res.locals` carries the converted identifier from one layer to the other.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Réponse déjà partie', en: 'Response already sent' },
		signature: 'export function queued(app) {',
		prompt: {
			fr: '`GET /queued` répond `202` en texte `queued` puis signale une erreur ; `GET /broken` lève avant de répondre. Le gestionnaire d’erreur ne produit `500` JSON `{ error: message }` que si la réponse n’est pas encore partie.',
			en: '`GET /queued` answers `202` with the text `queued`, then reports an error; `GET /broken` throws before answering. The error handler produces `500` JSON `{ error: message }` only when the response has not left yet.'
		},
		examples: [
			["(await request(queued, { url: '/queued' })).status", '202'],
			["(await request(queued, { url: '/queued' })).text", '"queued"'],
			["(await request(queued, { url: '/broken' })).json", '{"error":"boom"}']
		],
		solution:
			"app.get('/queued', (req, res, next) => {\n  res.status(202).send('queued');\n  next(new Error('late'));\n});\napp.get('/broken', () => {\n  throw new Error('boom');\n});\napp.use((err, req, res, next) => {\n  if (res.headersSent) return next(err);\n  res.status(500).json({ error: err.message });\n});",
		hints: [
			{
				fr: 'Écrire une seconde réponse sur une réponse partie lève une erreur qui masque la première : il faut savoir si les en-têtes sont sortis.',
				en: 'Writing a second response on a response that left throws and masks the first: you have to know whether the headers are out.'
			},
			{
				fr: '`res.headersSent` dit si la réponse est partie ; dans ce cas, `next(err)` laisse la pile terminer.',
				en: '`res.headersSent` tells whether the response has left; in that case `next(err)` lets the stack finish.'
			}
		],
		why: {
			fr: 'Une erreur après le départ de la réponse ne peut plus être écrite : le client garde le `202` et `queued`, et c’est `res.headersSent` qui évite au gestionnaire d’erreur de lever à son tour.',
			en: 'An error after the response has left can no longer be written: the client keeps the `202` and `queued`, and `res.headersSent` is what stops the error handler from throwing in turn.'
		}
	})
];
