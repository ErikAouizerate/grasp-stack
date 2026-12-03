import { d } from './helpers.ts';

/**
 * The folder the static drills serve: a temporary directory with three files,
 * created when the drill's program loads and removed when the run ends. The
 * answers register routes; the files they serve are real ones, never a path from
 * this machine.
 */
const site = () => [
	"import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';",
	"import { tmpdir } from 'node:os';",
	"import { join } from 'node:path';",
	'',
	"const site = mkdtempSync(join(tmpdir(), 'express-static-'));",
	"writeFileSync(join(site, 'index.html'), '<h1>home</h1>');",
	"writeFileSync(join(site, 'about.html'), '<h1>about</h1>');",
	"writeFileSync(join(site, 'hello.txt'), 'hello');",
	'// The run removes the folder on its way out.',
	"process.on('exit', () => rmSync(site, { recursive: true, force: true }));"
];

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Dossier monté', en: 'Mounted folder' },
		signature: 'export function files(app) {',
		prompt: {
			fr: 'Sers le dossier `site` sous le préfixe `/files` : `GET /files/hello.txt` doit rendre `hello`.',
			en: 'Serve the `site` folder under the `/files` prefix: `GET /files/hello.txt` must return `hello`.'
		},
		examples: [
			["(await request(files, { url: '/files/hello.txt' })).text", '"hello"'],
			["(await request(files, { url: '/hello.txt' })).status", '404']
		],
		setup: site(),
		solution: "app.use('/files', express.static(site));",
		hints: [
			{
				fr: 'L’URL publique et le chemin sur le disque sont deux choses : c’est le montage qui décide de la première, et le préfixe est retiré avant que le fichier soit cherché.',
				en: 'The public URL and the path on disk are two things: the mount decides the first one, and the prefix is stripped before the file is looked up.'
			},
			{
				fr: 'Le dossier servi s’accroche à `app.use`, et `express.static` en est le middleware.',
				en: 'The served folder hangs on `app.use`, and `express.static` is the middleware.'
			}
		],
		why: {
			fr: 'Le montage retire `/files` de `req.url` : static cherche `hello.txt` à sa racine, et le même fichier répond à `/files/hello.txt` sans être servi à la racine du site.',
			en: 'Mounting strips `/files` from `req.url`: static looks for `hello.txt` at its root, and the same file answers `/files/hello.txt` without being served at the site root.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Accueil renommé', en: 'Renamed home page' },
		signature: 'export function home(app) {',
		prompt: {
			fr: 'Sers le dossier à la racine de l’app, mais fais servir `about.html` pour `GET /`.',
			en: 'Serve the folder at the app root, but make `GET /` serve `about.html`.'
		},
		examples: [
			["(await request(home, { url: '/' })).text", '"<h1>about</h1>"'],
			["(await request(home, { url: '/hello.txt' })).text", '"hello"']
		],
		setup: site(),
		solution: "app.use(express.static(site, { index: 'about.html' }));",
		hints: [
			{
				fr: 'Le fichier qu’un dossier rend s’appelle `index.html` par défaut, et ce nom se règle sur le middleware, pas sur une route.',
				en: 'The file a folder returns is named `index.html` by default, and that name is set on the middleware, not on a route.'
			},
			{
				fr: 'L’option `index` de `express.static` remplace ce nom, sans toucher aux autres fichiers.',
				en: '`express.static`’s `index` option replaces that name, leaving the other files alone.'
			}
		],
		why: {
			fr: '`index` vaut `index.html` par défaut : le changer décide du fichier que rend une requête sur le dossier, et `index.html` reste servi sous son propre nom.',
			en: '`index` defaults to `index.html`: changing it decides which file a request for the folder returns, and `index.html` is still served under its own name.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Repli après les fichiers', en: 'Fallback after the files' },
		signature: 'export function site404(app) {',
		prompt: {
			fr: 'Sers `site`, puis réponds `404` en JSON `{ error: "not found" }` à tout ce qui n’est pas un fichier.',
			en: 'Serve `site`, then answer `404` with the JSON `{ error: "not found" }` to anything that is not a file.'
		},
		examples: [
			["(await request(site404, { url: '/nope.txt' })).json", '{"error":"not found"}'],
			["(await request(site404, { url: '/hello.txt' })).text", '"hello"']
		],
		setup: site(),
		solution:
			"app.use(express.static(site));\napp.use((req, res) => {\n  res.status(404).json({ error: 'not found' });\n});",
		hints: [
			{
				fr: 'Une des deux couches répond avant l’autre : la réponse maison doit rester en dessous, sinon elle masque aussi les fichiers.',
				en: 'One of the two layers answers before the other: the custom answer has to stay below, or it masks the files too.'
			},
			{
				fr: '`express.static` d’abord, puis un `app.use` final qui pose `res.status(404)` et `res.json`.',
				en: '`express.static` first, then a final `app.use` that sets `res.status(404)` and calls `res.json`.'
			}
		],
		why: {
			fr: '`fallthrough` est actif par défaut : un fichier absent appelle `next()`, donc le `app.use` placé après reçoit la requête, là où un `app.use` placé avant aurait caché les fichiers.',
			en: '`fallthrough` is on by default: a missing file calls `next()`, so the `app.use` placed after receives the request, where one placed before would have hidden the files.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Absence sans repli', en: 'Miss without fallthrough' },
		signature: 'export function strictSite(app) {',
		prompt: {
			fr: 'Sers `site` sans repli, et traduis un fichier absent en `404` JSON `{ error: "not found" }`.',
			en: 'Serve `site` without fallthrough, and turn a missing file into the JSON `404` `{ error: "not found" }`.'
		},
		examples: [
			["(await request(strictSite, { url: '/nope.txt' })).json", '{"error":"not found"}'],
			["(await request(strictSite, { url: '/hello.txt' })).text", '"hello"']
		],
		setup: site(),
		solution:
			"app.use(express.static(site, { fallthrough: false }));\napp.use((err, req, res, next) => {\n  res.status(404).json({ error: 'not found' });\n});",
		hints: [
			{
				fr: 'Sans repli, un fichier absent n’est plus une requête qui passe : c’est une erreur, et une couche ordinaire ne la voit jamais.',
				en: 'Without fallthrough, a missing file is no longer a request passing through: it is an error, and an ordinary layer never sees it.'
			},
			{
				fr: '`fallthrough: false` transforme l’absence en `next(err)`, qu’un gestionnaire à quatre arguments reçoit.',
				en: '`fallthrough: false` turns the miss into `next(err)`, which a four-argument handler receives.'
			}
		],
		why: {
			fr: 'Avec `fallthrough: false`, static appelle `next(err)` : les middleware ordinaires sont sautés et seul le gestionnaire d’erreur à quatre arguments peut répondre le JSON.',
			en: 'With `fallthrough: false`, static calls `next(err)`: ordinary middleware is skipped and only the four-argument error handler can answer the JSON.'
		}
	})
];
