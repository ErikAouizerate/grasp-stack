import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Aucun parseur n’est monté et un client envoie un corps JSON. Que vaut `req.body` ?',
			en: 'No parser is mounted and a client sends a JSON body. What is `req.body`?'
		},
		['undefined', '{}', 'null', `''`],
		0,
		{
			fr: 'Express ne lit aucun corps par lui-même : sans `express.json()` ou `urlencoded()`, `req.body` reste `undefined`, corps ou non.',
			en: 'Express reads no body on its own: without `express.json()` or `urlencoded()`, `req.body` stays `undefined`, body or not.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`app.use(express.json())` est monté, et un client envoie `{"a":` sans la fin. Que répond l’app ?',
			en: '`app.use(express.json())` is mounted, and a client sends `{"a":` with no ending. What does the app answer?'
		},
		['400', '500', '415', '200'],
		0,
		{
			fr: 'Le parseur appelle `next(err)` avec un statut `400` et un `type` `entity.parse.failed` : la route n’est jamais atteinte.',
			en: 'The parser calls `next(err)` with a `400` status and a `entity.parse.failed` `type`: the route is never reached.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`app.use(express.json())` est monté et le corps envoyé est `{}`. Que vaut `req.body` ?',
			en: '`app.use(express.json())` is mounted and the body sent is `{}`. What is `req.body`?'
		},
		['{}', 'undefined', 'null', `''`],
		0,
		{
			fr: 'Un corps vide mais présent est un objet vide ; seul un envoi sans corps du tout laisse `req.body` à `undefined`.',
			en: 'A body that is empty but present is an empty object; only a request with no body at all leaves `req.body` as `undefined`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un client envoie un corps JSON de 200 Ko à une app qui monte `express.json()` sans option. Que répond l’app ?',
			en: 'A client sends a 200 KB JSON body to an app mounting `express.json()` with no option. What does the app answer?'
		},
		['413', '400', '414', '500'],
		0,
		{
			fr: 'La limite par défaut est de 100 Ko : le parseur arrête la lecture et transmet une erreur `413` dont le `type` est `entity.too.large`.',
			en: 'The default limit is 100 KB: the parser stops reading and passes a `413` error whose `type` is `entity.too.large`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`app.use(express.text())` est monté et le client envoie du `text/plain`. Que vaut `typeof req.body` ?',
			en: '`app.use(express.text())` is mounted and the client sends `text/plain`. What is `typeof req.body`?'
		},
		['string', 'object', 'undefined', 'buffer'],
		0,
		{
			fr: '`express.text()` décode le corps en chaîne ; c’est `express.raw()` qui le laisse en `Buffer`.',
			en: '`express.text()` decodes the body into a string; `express.raw()` is the one that leaves it as a `Buffer`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un formulaire envoie `a[b]=1`, et l’app monte `express.urlencoded()` sans option. Que vaut `req.body` ?',
			en: 'A form sends `a[b]=1`, and the app mounts `express.urlencoded()` with no option. What is `req.body`?'
		},
		[`{ 'a[b]': '1' }`, `{ a: { b: '1' } }`, `{ a: 'b' }`, '{}'],
		0,
		{
			fr: "`extended` vaut `false` par défaut depuis Express 5 : les crochets restent dans la clé, et l’imbrication demande `{ extended: true }`.",
			en: "`extended` defaults to `false` since Express 5: brackets stay in the key, and nesting takes `{ extended: true }`."
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`express.urlencoded()` est monté et un formulaire envoie `q=hello+world`. Que vaut `req.body.q` ?',
			en: '`express.urlencoded()` is mounted and a form sends `q=hello+world`. What is `req.body.q`?'
		},
		[`'hello world'`, `'hello+world'`, `'hello%20world'`, `'hello'`],
		0,
		{
			fr: 'Le parseur décode le corps comme une query : `+` devient une espace et `%xx` un octet, le décodage n’est jamais à refaire.',
			en: 'The parser decodes the body like a query string: `+` becomes a space and `%xx` a byte, so decoding is never yours to redo.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un client envoie un corps avec `Content-Type: application/vnd.api+json`, et seul `express.json()` est monté. Que lit la route ?',
			en: 'A client sends a body with `Content-Type: application/vnd.api+json`, and only `express.json()` is mounted. What does the route read?'
		},
		[
			{
				fr: '`undefined` : ce type ne correspond pas à `application/json`',
				en: '`undefined`: that type does not match `application/json`'
			},
			{ fr: 'Le corps parsé, comme du JSON ordinaire', en: 'The parsed body, like plain JSON' },
			{ fr: '400 : type de corps invalide', en: '400: invalid body type' },
			{ fr: '415 : type non supporté', en: '415: unsupported type' }
		],
		0,
		{
			fr: "Un parseur ne s’exécute que si le `Content-Type` correspond à son `type` : le silence est la règle, `{ type: 'application/*+json' }` l’exception explicite.",
			en: "A parser runs only when the `Content-Type` matches its `type`: silence is the rule, `{ type: 'application/*+json' }` the explicit exception."
		}
	),
	q(
		'moyen',
		{
			fr: "`app.post('/x', h)` est déclaré avant `app.use(express.json())`. Que lit `h` dans `req.body` ?",
			en: "`app.post('/x', h)` is declared before `app.use(express.json())`. What does `h` read from `req.body`?"
		},
		[
			{
				fr: '`undefined` : à cet endroit de la pile, aucun parseur n’a tourné',
				en: '`undefined`: at that point of the stack, no parser has run'
			},
			{ fr: 'Le corps parsé, l’ordre n’a pas d’importance', en: 'The parsed body, order does not matter' },
			{ fr: '`{}` : Express pose un objet vide par défaut', en: '`{}`: Express sets an empty object by default' },
			{ fr: 'Une erreur : le parseur manque', en: 'An error: the parser is missing' }
		],
		0,
		{
			fr: 'Un parseur est un middleware comme un autre : déclaré après la route, il ne s’exécute pas pour elle, et `req.body` n’est jamais rempli.',
			en: 'A parser is a middleware like any other: declared after the route, it never runs for it, and `req.body` is never filled.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un client envoie un `DELETE` avec un corps JSON, et `express.json()` est monté. Que lit la route ?',
			en: 'A client sends a `DELETE` with a JSON body, and `express.json()` is mounted. What does the route read?'
		},
		[
			{ fr: 'Le corps parsé : un parseur ne filtre pas la méthode', en: 'The parsed body: a parser does not filter on the method' },
			{ fr: '`undefined` : seuls `POST` et `PUT` portent un corps', en: '`undefined`: only `POST` and `PUT` carry a body' },
			{ fr: '400 : méthode inattendue pour un corps', en: '400: unexpected method for a body' },
			{ fr: '500 : le parseur refuse la méthode', en: '500: the parser rejects the method' }
		],
		0,
		{
			fr: 'Un parseur ne regarde que l’en-tête `Content-Type` et la présence d’un corps : la méthode ne décide de rien.',
			en: 'A parser looks only at the `Content-Type` header and whether a body is there: the method decides nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: '`express.json()` est monté et un client envoie le corps `"str"`, une chaîne JSON valide. Que fait l’app ?',
			en: '`express.json()` is mounted and a client sends the body `"str"`, a valid JSON string. What does the app do?'
		},
		[
			{ fr: '400 : le mode strict n’accepte qu’un objet ou un tableau', en: '400: strict mode accepts only an object or an array' },
			{ fr: '200 : `req.body` vaut `"str"`', en: '200: `req.body` is `"str"`' },
			{ fr: '200 : `req.body` vaut `{}`', en: '200: `req.body` is `{}`' },
			{ fr: '415 : JSON non supporté pour ce type', en: '415: JSON unsupported for that type' }
		],
		0,
		{
			fr: '`strict: true` est le défaut : le premier caractère doit ouvrir un objet ou un tableau, donc `"str"`, `3` et `null` sont des erreurs de parse.',
			en: '`strict: true` is the default: the first character must open an object or an array, so `"str"`, `3` and `null` are parse errors.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un client envoie `Content-Type: application/json; charset=latin1`. Que fait `express.json()` ?',
			en: 'A client sends `Content-Type: application/json; charset=latin1`. What does `express.json()` do?'
		},
		[
			{ fr: 'Il répond 415 : seul un `charset` `utf-*` est accepté', en: 'It answers 415: only a `utf-*` `charset` is accepted' },
			{ fr: 'Il décode le corps en latin1', en: 'It decodes the body as latin1' },
			{ fr: 'Il ignore le paramètre et parse en UTF-8', en: 'It ignores the parameter and parses as UTF-8' },
			{ fr: 'Il répond 400 : `charset` inconnu', en: 'It answers 400: unknown `charset`' }
		],
		0,
		{
			fr: 'Le parseur JSON vérifie le `charset` avant de lire et refuse tout ce qui n’est pas `utf-` par une erreur `415` de type `charset.unsupported`.',
			en: 'The JSON parser checks the `charset` before reading and rejects anything not `utf-` with a `415` error of type `charset.unsupported`.'
		}
	)
];
