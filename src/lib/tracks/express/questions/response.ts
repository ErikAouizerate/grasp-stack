import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`res.send("ok")` : quel `Content-Type` part avec la réponse ?',
			en: '`res.send("ok")`: which `Content-Type` leaves with the response?'
		},
		[
			'`text/html; charset=utf-8`',
			'`text/plain; charset=utf-8`',
			'`application/json; charset=utf-8`',
			{ fr: 'Aucun : `send` n’en pose pas', en: 'None: `send` sets none' }
		],
		0,
		{
			fr: '`send` déduit le type de ce qu’il reçoit : une chaîne part en HTML, et c’est `res.type("txt")` qui la ferait passer en texte.',
			en: '`send` infers the type from what it receives: a string leaves as HTML, and `res.type("txt")` is what would make it text.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.send(42)` : que reçoit le client ?',
			en: '`res.send(42)`: what does the client receive?'
		},
		[
			{ fr: '`200` avec le corps `42`', en: '`200` with the body `42`' },
			{ fr: 'Le statut `42`', en: 'The status `42`' },
			{ fr: '`200` sans corps', en: '`200` without a body' },
			{
				fr: 'Une `RangeError` : 42 n’est pas un statut',
				en: 'A `RangeError`: 42 is not a status'
			}
		],
		0,
		{
			fr: 'Un nombre est une valeur comme une autre : `send` la confie à `json`, et le statut reste `200` tant que `res.status` ne l’a pas changé.',
			en: 'A number is a value like any other: `send` hands it to `json`, and the status stays `200` until `res.status` changes it.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.sendStatus(201)` : que reçoit le client ?',
			en: '`res.sendStatus(201)`: what does the client receive?'
		},
		[
			{ fr: '`201` avec le corps `Created`', en: '`201` with the body `Created`' },
			{ fr: '`201` avec un corps vide', en: '`201` with an empty body' },
			{ fr: '`200` avec le corps `Created`', en: '`200` with the body `Created`' },
			{
				fr: '`201` avec `{"status":"Created"}`',
				en: '`201` with `{"status":"Created"}`'
			}
		],
		0,
		{
			fr: '`sendStatus` pose le code puis envoie son libellé en `text/plain` : un `201` muet s’écrit `res.status(201).end()`.',
			en: '`sendStatus` sets the code then sends its label as `text/plain`: a silent `201` is written `res.status(201).end()`.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.redirect("/login")`, sans statut : que part sur le réseau ?',
			en: '`res.redirect("/login")`, with no status: what leaves on the wire?'
		},
		[
			{ fr: '`302` et `Location: /login`', en: '`302` and `Location: /login`' },
			{ fr: '`301` et `Location: /login`', en: '`301` and `Location: /login`' },
			{ fr: '`200` avec un lien dans le corps', en: '`200` with a link in the body' },
			{ fr: '`307` sans en-tête `Location`', en: '`307` without a `Location` header' }
		],
		0,
		{
			fr: 'Le statut d’un `redirect` vaut `302` par défaut : une redirection permanente se demande explicitement, `res.redirect(301, "/login")`.',
			en: 'A `redirect` status defaults to `302`: a permanent redirect is asked for explicitly, `res.redirect(301, "/login")`.'
		}
	),
	q(
		'facile',
		{
			fr: '`res.status(204).send("bye")` : que reçoit le client ?',
			en: '`res.status(204).send("bye")`: what does the client receive?'
		},
		[
			{ fr: '`204` sans corps', en: '`204` without a body' },
			{ fr: '`204` avec `bye`', en: '`204` with `bye`' },
			{ fr: '`200` avec `bye`', en: '`200` with `bye`' },
			{
				fr: 'Une erreur : un `204` refuse un corps',
				en: 'An error: a `204` refuses a body'
			}
		],
		0,
		{
			fr: '`send` retire corps, `Content-Type` et `Content-Length` sur un `204` ou un `304` : c’est le statut qui décide, pas l’argument.',
			en: '`send` strips the body, `Content-Type` and `Content-Length` on a `204` or a `304`: the status decides, not the argument.'
		}
	),
	q(
		'moyen',
		{
			fr: '`res.send({ ok: true })` et `res.json({ ok: true })` : quelle différence sur le réseau ?',
			en: '`res.send({ ok: true })` and `res.json({ ok: true })`: what differs on the wire?'
		},
		[
			{
				fr: 'Aucune : `send` confie un objet à `json`',
				en: 'Nothing: `send` hands an object to `json`'
			},
			{
				fr: '`send` envoie `[object Object]`',
				en: '`send` sends `[object Object]`'
			},
			{
				fr: '`send` laisse le `Content-Type` en HTML',
				en: '`send` leaves the `Content-Type` as HTML'
			},
			{ fr: '`send` lève une `TypeError`', en: '`send` throws a `TypeError`' }
		],
		0,
		{
			fr: 'Un objet, un tableau, un booléen ou un nombre passent par `json` : mêmes octets, même `Content-Type`, `send` ne choisit que pour les chaînes et les `Buffer`.',
			en: 'An object, an array, a boolean or a number goes through `json`: same bytes, same `Content-Type`, `send` only chooses for strings and `Buffer`s.'
		}
	),
	q(
		'moyen',
		{
			fr: '`res.set("Content-Type", "text/plain").send("ok")` : quel en-tête part ?',
			en: '`res.set("Content-Type", "text/plain").send("ok")`: which header leaves?'
		},
		['`text/plain; charset=utf-8`', '`text/plain`', '`text/html; charset=utf-8`', '`text/plain; charset=us-ascii`'],
		0,
		{
			fr: '`res.set` fait passer un `Content-Type` par `mime.contentType`, qui ajoute le charset : le retirer demande `res.removeHeader`.',
			en: '`res.set` runs a `Content-Type` through `mime.contentType`, which appends the charset: removing it takes `res.removeHeader`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Le client renvoie dans `If-None-Match` l’`ETag` qu’il vient de recevoir. Que répond ce `res.send("hello")` ?',
			en: 'The client sends back, in `If-None-Match`, the `ETag` it just received. What does this `res.send("hello")` answer?'
		},
		[
			{
				fr: '`304`, sans corps ni `Content-Type`',
				en: '`304`, without a body or a `Content-Type`'
			},
			{ fr: '`200` et le corps à nouveau', en: '`200` and the body again' },
			{ fr: '`304`, avec le corps', en: '`304`, with the body' },
			{ fr: '`412 Precondition Failed`', en: '`412 Precondition Failed`' }
		],
		0,
		{
			fr: '`send` pose un `ETag` faible puis teste la fraîcheur avant d’écrire : une requête fraîche finit en `304`, et le corps est retiré comme pour un `204`.',
			en: '`send` sets a weak `ETag` then checks freshness before writing: a fresh request ends in `304`, and the body is stripped as for a `204`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`res.json(null)` et `res.send(null)` : quelle différence ?',
			en: '`res.json(null)` and `res.send(null)`: what differs?'
		},
		[
			{
				fr: '`json(null)` envoie `null`, `send(null)` n’envoie rien',
				en: '`json(null)` sends `null`, `send(null)` sends nothing'
			},
			{ fr: 'Les deux envoient `null`', en: 'Both send `null`' },
			{ fr: 'Les deux n’envoient rien', en: 'Both send nothing' },
			{ fr: '`send(null)` lève une `TypeError`', en: '`send(null)` throws a `TypeError`' }
		],
		0,
		{
			fr: '`send` traite `null` comme une absence et écrit une chaîne vide, là où `json` sérialise la valeur telle quelle.',
			en: '`send` treats `null` as an absence and writes an empty string, where `json` serialises the value as it stands.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un gestionnaire fait `res.status(302).json({ to: "/login" })`. Que reçoit le client ?',
			en: 'A handler runs `res.status(302).json({ to: "/login" })`. What does the client receive?'
		},
		[
			{
				fr: '`302` avec le corps JSON, et aucun en-tête `Location`',
				en: '`302` with the JSON body, and no `Location` header'
			},
			{
				fr: '`302` avec `Location: /login`',
				en: '`302` with `Location: /login`'
			},
			{ fr: '`200` avec le corps JSON', en: '`200` with the JSON body' },
			{
				fr: 'Une erreur : un `302` refuse un corps',
				en: 'An error: a `302` refuses a body'
			}
		],
		0,
		{
			fr: 'Un statut ne redirige pas : seul `res.redirect` pose `Location` à partir de l’URL reçue, un `302` écrit à la main n’envoie que le code et le corps.',
			en: 'A status does not redirect: only `res.redirect` sets `Location` from the URL it receives, a hand-written `302` sends the code and the body alone.'
		}
	),
	q(
		'difficile',
		{
			fr: '`res.send("é")` : que vaut l’en-tête `Content-Length` ?',
			en: '`res.send("é")`: what is the `Content-Length` header?'
		},
		['`2`', '`1`', '`3`', { fr: 'Aucun : rien n’est posé', en: 'None: nothing is set' }],
		0,
		{
			fr: '`Content-Length` compte des octets : `é` en occupe deux en UTF-8, et le corps reste un seul caractère.',
			en: '`Content-Length` counts bytes: `é` takes two in UTF-8, and the body is still a single character.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un client envoie `Accept: text/html`, un autre n’en envoie aucun. Que change `res.redirect("/x")` entre les deux ?',
			en: 'One client sends `Accept: text/html`, another sends none. What does `res.redirect("/x")` change between them?'
		},
		[
			{
				fr: 'Le corps : un document HTML pour l’un, `Found. Redirecting to /x` pour l’autre',
				en: 'The body: an HTML document for one, `Found. Redirecting to /x` for the other'
			},
			{ fr: 'Le statut : `301` puis `302`', en: 'The status: `301` then `302`' },
			{ fr: 'Rien : le corps est toujours vide', en: 'Nothing: the body is always empty' },
			{
				fr: 'Le corps : `{"location":"/x"}` pour le premier',
				en: 'The body: `{"location":"/x"}` for the first'
			}
		],
		0,
		{
			fr: '`redirect` choisit son corps par `res.format` : `text/*` reçoit une phrase, `text/html` un document, et le statut `302` ne bouge pas.',
			en: '`redirect` picks its body through `res.format`: `text/*` gets a sentence, `text/html` a document, and the `302` status does not move.'
		}
	)
];
