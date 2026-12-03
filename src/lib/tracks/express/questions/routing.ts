import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait `app.get("*", handler)` dans Express 5 ?',
			en: 'What does `app.get("*", handler)` do in Express 5?'
		},
		[
			{ fr: 'Une `TypeError: Missing parameter name`', en: 'A `TypeError: Missing parameter name`' },
			{ fr: 'Elle attrape tous les chemins', en: 'It catches every path' },
			{ fr: 'Elle attrape la racine seulement', en: 'It catches the root only' },
			{ fr: 'Une `SyntaxError` à l’exécution', en: 'A `SyntaxError` at runtime' }
		],
		0,
		{
			fr: 'Express 5 a adopté path-to-regexp 8 : un joker sans nom ne passe plus, il faut `/*splat` ou `/{*splat}`.',
			en: 'Express 5 adopted path-to-regexp 8: an unnamed wildcard no longer parses, it has to be `/*splat` or `/{*splat}`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Une route `/users/:id` reçoit `/users/42`. Que vaut `typeof req.params.id` ?',
			en: 'A route `/users/:id` receives `/users/42`. What is `typeof req.params.id`?'
		},
		['string', 'number', 'undefined', 'object'],
		0,
		{
			fr: 'Un paramètre de chemin est toujours le texte du segment : la conversion en nombre est à la charge du code.',
			en: 'A path parameter is always the text of the segment: turning it into a number is the code’s job.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un `app.use((req, res) => res.send("m"))` est déclaré avant `app.get("/x", …)`. Que rend `GET /x` ?',
			en: 'An `app.use((req, res) => res.send("m"))` is declared before `app.get("/x", …)`. What does `GET /x` return?'
		},
		['m', { fr: 'La réponse de `/x`', en: 'The `/x` response' }, '404', 'Une erreur : deux réponses'],
		0,
		{
			fr: 'La pile est parcourue dans l’ordre de déclaration : le premier middleware qui répond arrête tout, la route n’est jamais atteinte.',
			en: 'The stack runs in declaration order: the first middleware that answers ends it, and the route is never reached.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Une route est déclarée `/about`. Que répond `GET /about/` ?',
			en: 'A route is declared `/about`. What does `GET /about/` answer?'
		},
		[
			{ fr: 'La même chose : le mode strict est désactivé par défaut', en: 'The same thing: strict routing is off by default' },
			{ fr: '404', en: '404' },
			{ fr: 'Une redirection 301 vers `/about`', en: 'A 301 redirect to `/about`' },
			{ fr: '400 : chemin invalide', en: '400: invalid path' }
		],
		0,
		{
			fr: 'Sans `strict routing`, Express ignore la barre finale en trop : `Router({ strict: true })` la rend significative.',
			en: 'Without strict routing, Express ignores a trailing slash: `Router({ strict: true })` makes it significant.'
		}
	),
	q(
		'facile',
		{
			fr: '`GET /x` sans route correspondante : que répond l’app, sans gestionnaire 404 ?',
			en: '`GET /x` with no matching route: what does the app answer, with no 404 handler?'
		},
		[{ fr: '404 avec `Cannot GET /x` dans le corps', en: '404 with `Cannot GET /x` in the body' }, '404 sans corps', { fr: '500', en: '500' }, { fr: '200 avec une page vide', en: '200 with an empty page' }],
		0,
		{
			fr: 'Le `finalhandler` d’Express répond en HTML avant de rendre la main : c’est ce corps que la page de drills appelle un 404 par défaut.',
			en: 'Express’ `finalhandler` answers in HTML before handing back: that body is what the drills page calls a default 404.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.get("/files/:name", …)` reçoit `GET /files/a/b`. Que se passe-t-il ?',
			en: '`app.get("/files/:name", …)` receives `GET /files/a/b`. What happens?'
		},
		[
			{ fr: '404 : un paramètre ne couvre qu’un segment', en: '404: a parameter covers one segment only' },
			{ fr: '`name` vaut `a/b`', en: '`name` is `a/b`' },
			{ fr: '`name` vaut `a`', en: '`name` is `a`' },
			{ fr: '400 : chemin invalide', en: '400: invalid path' }
		],
		0,
		{
			fr: 'Un `:param` ne franchit pas de barre oblique ; pour plusieurs segments il faut un joker nommé, `/*splat`.',
			en: 'A `:param` never crosses a slash; several segments take a named wildcard, `/*splat`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`/u/:id` est déclarée avant `/u/me`. Que rend `GET /u/me` ?',
			en: '`/u/:id` is declared before `/u/me`. What does `GET /u/me` return?'
		},
		[
			{ fr: 'La réponse de `/u/:id`, avec `id` = `me`', en: 'The `/u/:id` response, with `id` = `me`' },
			{ fr: 'La réponse de `/u/me`', en: 'The `/u/me` response' },
			{ fr: '404', en: '404' },
			{ fr: 'La première route tombe en erreur', en: 'The first route throws' }
		],
		0,
		{
			fr: 'L’ordre de déclaration fait foi : une route fixe placée après un paramètre ne sera jamais atteinte pour ce chemin.',
			en: 'Declaration order decides: a literal route placed after a parameter is never reached for that path.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un middleware est monté par `app.use("/api", h)`. Que valent `req.url` et `req.originalUrl` pour `GET /api/users?x=1` ?',
			en: 'A middleware is mounted with `app.use("/api", h)`. What are `req.url` and `req.originalUrl` for `GET /api/users?x=1`?'
		},
		[
			{ fr: '`/users?x=1` et `/api/users?x=1`', en: '`/users?x=1` and `/api/users?x=1`' },
			{ fr: 'Les deux valent `/api/users?x=1`', en: 'Both are `/api/users?x=1`' },
			{ fr: 'Les deux valent `/users?x=1`', en: 'Both are `/users?x=1`' },
			{ fr: '`/users` et `/api/users` : la query est retirée', en: '`/users` and `/api/users`: the query is stripped' }
		],
		0,
		{
			fr: 'Le montage retire le préfixe de `req.url` et le garde dans `req.originalUrl` : c’est ce qui permet d’écrire un routeur qui ignore où il est monté.',
			en: 'Mounting strips the prefix from `req.url` and keeps it in `req.originalUrl`: that is what lets a router ignore where it is mounted.'
		}
	),
	q(
		'moyen',
		{
			fr: '`GET /q?a=1&a=2` : que vaut `req.query.a` ?',
			en: '`GET /q?a=1&a=2`: what is `req.query.a`?'
		},
		[`['1','2']`, `'2'`, `'1'`, 'undefined'],
		0,
		{
			fr: 'Le parseur par défaut garde une clé répétée en tableau de chaînes : le code doit traiter les deux cas.',
			en: 'The default parser keeps a repeated key as an array of strings: the code has to handle both shapes.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une route est déclarée avec `app.get("/h", …)`. Que fait `HEAD /h` ?',
			en: 'A route is declared with `app.get("/h", …)`. What does `HEAD /h` do?'
		},
		[
			{ fr: 'Elle exécute le gestionnaire GET et n’envoie que les en-têtes', en: 'It runs the GET handler and sends the headers only' },
			{ fr: '404 : rien ne gère HEAD', en: '404: nothing handles HEAD' },
			{ fr: '405 : la méthode ne correspond pas', en: '405: the method does not match' },
			{ fr: 'Le corps est envoyé aussi', en: 'The body is sent too' }
		],
		0,
		{
			fr: '`app.get` enregistre GET et HEAD : Express laisse le gestionnaire produire le corps et le retire à l’envoi.',
			en: '`app.get` registers GET and HEAD: Express lets the handler produce the body and drops it on the way out.'
		}
	),
	q(
		'difficile',
		{
			fr: '`app.get("/*splat", h)` reçoit `GET /a/b`. Que vaut `req.params.splat` ?',
			en: '`app.get("/*splat", h)` receives `GET /a/b`. What is `req.params.splat`?'
		},
		[`['a','b']`, `'a/b'`, `'a'`, 'undefined'],
		0,
		{
			fr: 'Un joker nommé rend un tableau de segments en Express 5 : c’est `/*splat{1}` qui en ferait une chaîne, et `join` qui la remet en chemin.',
			en: 'A named wildcard yields an array of segments in Express 5: `/*splat{1}` would make it a string, and `join` turns it back into a path.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Deux routes déclarent le même chemin, `/n`. Laquelle répond ?',
			en: 'Two routes declare the same path, `/n`. Which one answers?'
		},
		[
			{ fr: 'La première déclarée, tant qu’elle ne passe pas la main', en: 'The first declared, as long as it does not hand over' },
			{ fr: 'La dernière déclarée', en: 'The last declared' },
			{ fr: 'Une erreur au démarrage', en: 'A startup error' },
			{ fr: 'Les deux, l’une après l’autre', en: 'Both, one after the other' }
		],
		0,
		{
			fr: 'Une route qui répond termine la requête ; c’est `next()` qui donne la main à la suivante, et `next("route")` qui saute au chemin déclaré après.',
			en: 'A route that answers ends the request; `next()` hands over to the next layer, and `next("route")` jumps to the route declared after.'
		}
	)
];
