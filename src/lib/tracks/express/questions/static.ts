import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`express.static(site)` est monté par `app.use("/public", …)`. Quel fichier sert `GET /public/logo.png` ?',
			en: '`express.static(site)` is mounted with `app.use("/public", …)`. Which file serves `GET /public/logo.png`?'
		},
		[
			{ fr: '`site/logo.png`', en: '`site/logo.png`' },
			{ fr: '`site/public/logo.png`', en: '`site/public/logo.png`' },
			{ fr: 'Rien : 404 sur tout le préfixe', en: 'Nothing: 404 on the whole prefix' },
			{ fr: 'Une `TypeError` au montage', en: 'A `TypeError` at mount time' }
		],
		0,
		{
			fr: '`app.use` retire le préfixe de `req.url` avant de passer la main : static cherche `logo.png` à sa propre racine.',
			en: '`app.use` strips the prefix from `req.url` before handing over: static looks for `logo.png` at its own root.'
		}
	),
	q(
		'facile',
		{
			fr: '`express.static(site)` est monté à la racine, sans rien après lui. Que répond `GET /missing.txt` ?',
			en: '`express.static(site)` is mounted at the root, with nothing after it. What does `GET /missing.txt` answer?'
		},
		[
			{ fr: '404 avec `Cannot GET /missing.txt` dans le corps', en: '404 with `Cannot GET /missing.txt` in the body' },
			{ fr: '404 avec un corps vide', en: '404 with an empty body' },
			{ fr: '403 : accès refusé', en: '403: access denied' },
			{ fr: '200 avec une réponse vide', en: '200 with an empty answer' }
		],
		0,
		{
			fr: '`fallthrough` vaut `true` par défaut : un fichier absent appelle `next()`, et c’est le `finalhandler` d’Express qui répond.',
			en: '`fallthrough` is `true` by default: a missing file calls `next()`, and Express’ `finalhandler` answers.'
		}
	),
	q(
		'facile',
		{
			fr: 'Le dossier servi contient `index.html`. Que répond `GET /` ?',
			en: 'The served folder holds `index.html`. What does `GET /` answer?'
		},
		[
			{ fr: 'Le contenu d’`index.html`, en `text/html`', en: '`index.html`’s content, as `text/html`' },
			{ fr: '404 : aucune route ne gère `/`', en: '404: no route handles `/`' },
			{ fr: 'La liste des fichiers du dossier', en: 'The list of files in the folder' },
			{ fr: 'Une redirection 301 vers `/index.html`', en: 'A 301 redirect to `/index.html`' }
		],
		0,
		{
			fr: '`index` vaut `"index.html"` par défaut : une requête sur un dossier sert ce fichier, sans qu’aucune route le déclare.',
			en: '`index` defaults to `"index.html"`: a request for a folder serves that file, without any route declaring it.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un `app.use((req, res) => res.status(404).send("nope"))` est déclaré avant `app.use(express.static(site))`. Que répond `GET /hello.txt` ?',
			en: 'An `app.use((req, res) => res.status(404).send("nope"))` is declared before `app.use(express.static(site))`. What does `GET /hello.txt` answer?'
		},
		[
			{ fr: '404 `nope` : le fichier n’est jamais atteint', en: '404 `nope`: the file is never reached' },
			{ fr: 'Le fichier : static passe avant les middleware', en: 'The file: static runs before middleware' },
			{ fr: '500 : deux réponses pour une requête', en: '500: two answers for one request' },
			{ fr: '404 avec `Cannot GET /hello.txt`', en: '404 with `Cannot GET /hello.txt`' }
		],
		0,
		{
			fr: 'La pile va dans l’ordre : le premier middleware qui répond termine la requête, et static ne sert que ce qui descend jusqu’à lui.',
			en: 'The stack runs in order: the first middleware that answers ends the request, and static only serves what reaches it.'
		}
	),
	q(
		'facile',
		{
			fr: '`site/style.css` existe et `express.static(site)` le sert. Quel en-tête `Content-Type` part ?',
			en: '`site/style.css` exists and `express.static(site)` serves it. Which `Content-Type` header is sent?'
		},
		[
			{ fr: '`text/css; charset=utf-8`', en: '`text/css; charset=utf-8`' },
			{ fr: '`application/octet-stream`', en: '`application/octet-stream`' },
			{ fr: '`text/plain`', en: '`text/plain`' },
			{ fr: 'Aucun : c’est au fichier de le déclarer', en: 'None: the file has to declare it' }
		],
		0,
		{
			fr: 'static déduit le type de l’extension, et y ajoute le charset pour tout ce qui est du texte.',
			en: 'static infers the type from the extension, and appends the charset for anything textual.'
		}
	),
	q(
		'moyen',
		{
			fr: '`express.static(site)` est monté, `site/hello.txt` existe. Que répond `POST /hello.txt` ?',
			en: '`express.static(site)` is mounted, `site/hello.txt` exists. What does `POST /hello.txt` answer?'
		},
		[
			{ fr: '404 : static ne sert que `GET` et `HEAD`', en: '404: static only serves `GET` and `HEAD`' },
			{ fr: 'Le fichier, comme en GET', en: 'The file, as with GET' },
			{ fr: '405 : méthode non permise', en: '405: method not allowed' },
			{ fr: 'Le fichier avec un statut 201', en: 'The file with a 201 status' }
		],
		0,
		{
			fr: 'Un fichier est une lecture : sur une autre méthode static appelle `next()`, et sans route derrière c’est le 404 par défaut.',
			en: 'A file is a read: on any other method static calls `next()`, and with no route behind it that is the default 404.'
		}
	),
	q(
		'moyen',
		{
			fr: '`express.static(site, { index: "home.html" })`, et le dossier contient `index.html` et `home.html`. Que sert `GET /` ?',
			en: '`express.static(site, { index: "home.html" })`, and the folder holds `index.html` and `home.html`. What does `GET /` serve?'
		},
		[
			{ fr: '`home.html`', en: '`home.html`' },
			{ fr: '`index.html` : le défaut reste prioritaire', en: '`index.html`: the default still wins' },
			{ fr: '404 : deux fichiers possibles', en: '404: two possible files' },
			{ fr: 'Les deux, l’un après l’autre', en: 'Both, one after the other' }
		],
		0,
		{
			fr: 'L’option `index` remplace le nom par défaut : `index.html` n’est plus qu’un fichier servi quand on le demande par son nom.',
			en: 'The `index` option replaces the default name: `index.html` becomes just a file served when asked for by name.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un fichier a déjà été servi, et le client le redemande avec le `If-None-Match` reçu. Que répond static ?',
			en: 'A file has already been served, and the client asks for it again with the `If-None-Match` it received. What does static answer?'
		},
		[
			{ fr: '304, sans corps', en: '304, with no body' },
			{ fr: '200 avec le fichier entier', en: '200 with the whole file' },
			{ fr: '412 : précondition fausse', en: '412: precondition failed' },
			{ fr: '304 avec le fichier entier', en: '304 with the whole file' }
		],
		0,
		{
			fr: 'static pose un `ETag` et le compare : un `304` dit « rien n’a changé » sans renvoyer le fichier, c’est le navigateur qui garde sa copie.',
			en: 'static sets an `ETag` and compares it: a `304` says "nothing changed" without sending the file, and the browser keeps its copy.'
		}
	),
	q(
		'moyen',
		{
			fr: '`express.static(site, { fallthrough: false })`, puis `app.use((req, res) => res.status(404).json({ error: "nope" }))`. Que reçoit `GET /missing.txt` ?',
			en: '`express.static(site, { fallthrough: false })`, then `app.use((req, res) => res.status(404).json({ error: "nope" }))`. What does `GET /missing.txt` get?'
		},
		[
			{ fr: 'Une page d’erreur 404, jamais le JSON du `app.use`', en: 'A 404 error page, never the `app.use` JSON' },
			{ fr: 'Le JSON `{ "error": "nope" }`', en: 'The JSON `{ "error": "nope" }`' },
			{ fr: '500 : static a échoué', en: '500: static failed' },
			{ fr: '404 avec un corps vide', en: '404 with an empty body' }
		],
		0,
		{
			fr: 'Sans `fallthrough`, un fichier absent devient une erreur : `next(err)` saute les middleware ordinaires et seul un gestionnaire à quatre arguments l’arrête.',
			en: 'Without `fallthrough`, a missing file becomes an error: `next(err)` skips ordinary middleware, and only a four-argument handler stops it.'
		}
	),
	q(
		'moyen',
		{
			fr: '`app.use(express.static(site))` puis `app.get("/*splat", (req, res) => res.send("app"))`. Que répond `GET /dashboard` quand aucun fichier ne correspond ?',
			en: '`app.use(express.static(site))` then `app.get("/*splat", (req, res) => res.send("app"))`. What does `GET /dashboard` answer when no file matches?'
		},
		[
			{ fr: '`app` : la route attrape ce que static n’a pas servi', en: '`app`: the route catches what static did not serve' },
			{ fr: '404 : le joker est déclaré après static', en: '404: the wildcard is declared after static' },
			{ fr: 'Le contenu d’`index.html`', en: '`index.html`’s content' },
			{ fr: '500 : deux gestionnaires se disputent le chemin', en: '500: two handlers fight over the path' }
		],
		0,
		{
			fr: 'Un fichier absent passe la main, et le joker placé après static rend l’application : c’est le motif du repli SPA, et l’ordre en est toute la mécanique.',
			en: 'A missing file hands over, and the wildcard placed after static renders the app: that is the SPA fallback pattern, and its whole mechanics is the order.'
		}
	),
	q(
		'difficile',
		{
			fr: '`express.static(site)` est monté à la racine, et le dossier parent de `site` contient `secret.txt`. Que répond `GET /../secret.txt` ?',
			en: '`express.static(site)` is mounted at the root, and `site`’s parent folder holds `secret.txt`. What does `GET /../secret.txt` answer?'
		},
		[
			{ fr: '404 : le fichier au-dessus de la racine n’est jamais servi', en: '404: the file above the root is never served' },
			{ fr: '`secret.txt`', en: '`secret.txt`' },
			{ fr: '403 avec le chemin demandé dans le corps', en: '403 with the requested path in the body' },
			{ fr: '500 : erreur de lecture', en: '500: read error' }
		],
		0,
		{
			fr: 'static résout le chemin sous sa racine et rejette toute remontée, encodée comprise : sinon un dossier servi exposerait la machine entière.',
			en: 'static resolves the path under its root and rejects any climb, encoded or not: otherwise a served folder would expose the whole machine.'
		}
	),
	q(
		'difficile',
		{
			fr: '`express.static("public")` reçoit un chemin relatif. À quoi est-il relatif ?',
			en: '`express.static("public")` receives a relative path. What is it relative to?'
		},
		[
			{ fr: 'Au `process.cwd()`, figé au moment du montage', en: '`process.cwd()`, frozen when it is mounted' },
			{ fr: 'Au fichier qui appelle `express.static`', en: 'The file calling `express.static`' },
			{ fr: 'À la racine du paquet `express`', en: 'The root of the `express` package' },
			{ fr: 'Au dossier demandé par la requête', en: 'The folder requested by the request' }
		],
		0,
		{
			fr: '`serve-static` fait `resolve(root)` à l’appel : lancée depuis un autre dossier, l’app cherche `public` ailleurs et ne sert plus rien.',
			en: '`serve-static` runs `resolve(root)` at call time: started from another folder, the app looks for `public` elsewhere and serves nothing.'
		}
	)
];
