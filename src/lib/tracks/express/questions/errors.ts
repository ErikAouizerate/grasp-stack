import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une route appelle `next(new Error("boom"))` et aucune couche ne gère l’erreur. Que reçoit le client ?',
			en: 'A route calls `next(new Error("boom"))` and no layer handles the error. What does the client receive?'
		},
		['500', '404', '200', { fr: 'Rien : la connexion reste ouverte', en: 'Nothing: the connection stays open' }],
		0,
		{
			fr: 'Toute valeur passée à `next()` qui n’est ni `"route"` ni `"router"` est une erreur : sans gestionnaire à quatre paramètres, le gestionnaire d’erreur par défaut répond 500.',
			en: 'Any value passed to `next()` that is neither `"route"` nor `"router"` is an error: with no four-argument handler, the default error handler answers 500.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`app.get("/x", (req, res) => { throw new Error("boom"); })` : que fait Express ?',
			en: '`app.get("/x", (req, res) => { throw new Error("boom"); })`: what does Express do?'
		},
		[
			{ fr: 'Il attrape l’exception et la passe aux gestionnaires d’erreur', en: 'It catches the exception and passes it to the error handlers' },
			{ fr: 'Le process s’arrête sur l’exception', en: 'The process stops on the exception' },
			{ fr: 'Le client reçoit 200 avec un corps vide', en: 'The client gets 200 with an empty body' },
			{ fr: 'La route suivante du même chemin répond', en: 'The next route on the same path answers' }
		],
		0,
		{
			fr: 'Express appelle chaque gestionnaire dans un `try` : une exception synchrone devient `next(err)`, donc 500 sans gestionnaire d’erreur.',
			en: 'Express calls every handler inside a `try`: a synchronous exception becomes `next(err)`, hence a 500 with no error handler.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un middleware déclaré avant les routes appelle `next(new Error("boom"))`. Que devient la route qui correspond au chemin ?',
			en: 'A middleware declared before the routes calls `next(new Error("boom"))`. What happens to the route matching the path?'
		},
		[
			{ fr: 'Elle est sautée : l’erreur va directement au gestionnaire d’erreur', en: 'It is skipped: the error goes straight to the error handler' },
			{ fr: 'Elle répond normalement, l’erreur est notée après', en: 'It answers normally, the error is recorded afterwards' },
			{ fr: 'Elle répond, puis l’erreur s’ajoute à la réponse', en: 'It answers, then the error is appended to the response' },
			{ fr: 'Elle répond 404', en: 'It answers 404' }
		],
		0,
		{
			fr: 'Le chemin d’erreur ne traverse que les gestionnaires à quatre paramètres : la route, à trois, n’est jamais atteinte.',
			en: 'The error path only crosses four-argument handlers: the route, with three, is never reached.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un `app.use((err, req, res, next) => res.status(400).send("bad"))` est déclaré avant la route qui lève. Que reçoit le client ?',
			en: 'An `app.use((err, req, res, next) => res.status(400).send("bad"))` is declared before the route that throws. What does the client receive?'
		},
		['500', '400', '404', '200'],
		0,
		{
			fr: 'Un gestionnaire d’erreur ne voit que les erreurs des couches qui le suivent : déclaré avant, il n’est jamais atteint et le gestionnaire par défaut répond 500.',
			en: 'An error handler only sees errors from the layers that follow it: declared before, it is never reached and the default handler answers 500.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un gestionnaire fait `res.status(201).send("ok")` puis lève. Que reçoit le client ?',
			en: 'A handler runs `res.status(201).send("ok")` then throws. What does the client receive?'
		},
		[
			{ fr: 'Le 201 et `ok`, déjà partis', en: 'The 201 and `ok`, already on the wire' },
			{ fr: 'Un 500 à la place', en: 'A 500 instead' },
			{ fr: 'Un 500 après le 201', en: 'A 500 after the 201' },
			{ fr: 'Rien : la connexion est coupée avant tout', en: 'Nothing: the connection is cut before anything' }
		],
		0,
		{
			fr: 'Une fois les en-têtes partis, plus rien ne se réécrit : l’erreur ne peut plus changer la réponse, et le client garde le 201 qu’il a reçu.',
			en: 'Once the headers have left, nothing can be rewritten: the error can no longer change the response, and the client keeps the 201 it received.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.use((err, req, res) => { … })` est écrit avec trois paramètres : comment Express le traite-t-il ?',
			en: '`app.use((err, req, res) => { … })` is written with three parameters: how does Express treat it?'
		},
		[
			{ fr: 'Comme un middleware ordinaire, appelé `(req, res, next)` : `err` reçoit `req`', en: 'As an ordinary middleware called `(req, res, next)`: `err` receives `req`' },
			{ fr: 'Comme un gestionnaire d’erreur : `err` reçoit l’erreur', en: 'As an error handler: `err` receives the error' },
			{ fr: 'Erreur au démarrage : quatre paramètres sont obligatoires', en: 'Startup error: four parameters are mandatory' },
			{ fr: 'La fonction est ignorée', en: 'The function is ignored' }
		],
		0,
		{
			fr: 'Express compte les paramètres déclarés : à trois, la fonction est un middleware normal et l’erreur ne lui est jamais passée.',
			en: 'Express counts the declared parameters: with three, the function is an ordinary middleware and the error is never passed to it.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.get("/x", a, b)` : `a` appelle `next(new Error("boom"))`. Que devient `b` ?',
			en: '`app.get("/x", a, b)`: `a` calls `next(new Error("boom"))`. What happens to `b`?'
		},
		[
			{ fr: 'Il n’est jamais appelé : l’erreur saute au gestionnaire à quatre paramètres', en: 'It is never called: the error jumps to the four-argument handler' },
			{ fr: 'Il est appelé juste après, avec l’erreur', en: 'It is called right after, with the error' },
			{ fr: 'Il est appelé avec `(req, res, err)`', en: 'It is called with `(req, res, err)`' },
			{ fr: 'Il est appelé si le gestionnaire d’erreur appelle `next()`', en: 'It is called if the error handler calls `next()`' }
		],
		0,
		{
			fr: 'Le chemin d’erreur saute tout ce qui n’a pas quatre paramètres, y compris les gestionnaires restants de la route en cours.',
			en: 'The error path skips everything that does not have four parameters, including the remaining handlers of the current route.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.get("/x", async () => { throw new Error("boom"); })` : que fait Express 5 ?',
			en: '`app.get("/x", async () => { throw new Error("boom"); })`: what does Express 5 do?'
		},
		[
			{ fr: 'Il attend la promesse et envoie le rejet à `next(err)`', en: 'It awaits the promise and sends the rejection to `next(err)`' },
			{ fr: 'Le rejet reste non traité et la requête ne reçoit rien', en: 'The rejection stays unhandled and the request gets nothing' },
			{ fr: 'Il répond 200 avec un corps vide', en: 'It answers 200 with an empty body' },
			{ fr: 'Il faut un `try/catch` dans le gestionnaire pour que ça marche', en: 'A `try/catch` inside the handler is required for it to work' }
		],
		0,
		{
			fr: 'Express 5 attend la promesse rendue par un gestionnaire et route son rejet vers `next(err)`, là où Express 4 laissait la requête pendre.',
			en: 'Express 5 awaits the promise a handler returns and routes its rejection to `next(err)`, where Express 4 left the request hanging.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un gestionnaire d’erreur journalise, puis appelle `next(err)` sans répondre. Que reçoit le client ?',
			en: 'An error handler logs, then calls `next(err)` without answering. What does the client receive?'
		},
		['500', { fr: 'Rien : la requête reste ouverte', en: 'Nothing: the request stays open' }, '404', '200'],
		0,
		{
			fr: '`next(err)` rend l’erreur à la pile : sans autre gestionnaire d’erreur, le gestionnaire par défaut d’Express termine en 500.',
			en: '`next(err)` gives the error back to the stack: with no other error handler, Express’ default handler ends with a 500.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une exception est levée dans un gestionnaire à quatre paramètres, et un autre gestionnaire d’erreur est déclaré après lui. Qui reçoit l’erreur ?',
			en: 'An exception is thrown inside a four-argument handler, and another error handler is declared after it. Who receives the error?'
		},
		[
			{ fr: 'Le gestionnaire d’erreur déclaré après lui', en: 'The error handler declared after it' },
			{ fr: 'La route qui a échoué, une seconde fois', en: 'The route that failed, a second time' },
			{ fr: 'Personne : elle est perdue', en: 'Nobody: it is lost' },
			{ fr: 'Le middleware ordinaire suivant', en: 'The next ordinary middleware' }
		],
		0,
		{
			fr: 'Un gestionnaire d’erreur qui lève est une couche comme une autre : l’erreur repart au gestionnaire d’erreur suivant, puis au gestionnaire par défaut.',
			en: 'An error handler that throws is a layer like any other: the error moves to the next error handler, then to the default one.'
		}
	),
	q(
		'difficile',
		{
			fr: '`app.use((err, req, res, next = () => {}) => { … })` : que fait Express de cette fonction ?',
			en: '`app.use((err, req, res, next = () => {}) => { … })`: what does Express make of this function?'
		},
		[
			{ fr: 'Un middleware ordinaire : `fn.length` vaut 3', en: 'An ordinary middleware: `fn.length` is 3' },
			{ fr: 'Un gestionnaire d’erreur, `next` fourni par défaut ou pas', en: 'An error handler, whether `next` has a default or not' },
			{ fr: 'Il refuse de démarrer : `next` ne peut pas avoir de valeur par défaut', en: 'It refuses to start: `next` cannot have a default value' },
			{ fr: 'Il l’appelle deux fois, une fois par signature', en: 'It calls it twice, once per signature' }
		],
		0,
		{
			fr: 'Express lit `fn.length`, et une valeur par défaut ne compte pas : la fonction redevient un middleware ordinaire, et l’erreur part au gestionnaire par défaut.',
			en: 'Express reads `fn.length`, and a default value does not count: the function is an ordinary middleware again, and the error goes to the default handler.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Une route appelle `next("boom")` avec une chaîne, pas un `Error`. Que se passe-t-il ?',
			en: 'A route calls `next("boom")` with a string, not an `Error`. What happens?'
		},
		[
			{ fr: 'C’est une erreur : la pile d’erreur s’enclenche et finit en 500', en: 'It is an error: the error stack kicks in and ends in a 500' },
			{ fr: 'C’est ignoré, comme un `next()` sans argument', en: 'It is ignored, like a `next()` with no argument' },
			{ fr: 'Une `TypeError` : `next` veut un `Error`', en: 'A `TypeError`: `next` wants an `Error`' },
			{ fr: '400 : une chaîne est une erreur de requête', en: '400: a string is a request error' }
		],
		0,
		{
			fr: 'Seuls `"route"` et `"router"` sont des signaux : toute autre valeur, même une chaîne, devient l’erreur passée aux gestionnaires à quatre paramètres.',
			en: 'Only `"route"` and `"router"` are signals: any other value, even a string, becomes the error passed to the four-argument handlers.'
		}
	)
];
