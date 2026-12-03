import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Dossier d’une URL `file:`', en: 'Folder of a `file:` URL' },
		signature: 'export function directoryOf(url) {',
		prompt: {
			fr: 'Renvoie le chemin du dossier de l’URL `file:` reçue, avec le `/` final.',
			en: 'Return the path of the folder of the `file:` URL, with the trailing `/`.'
		},
		examples: [
			["directoryOf('file:///srv/app/src/main.js')", '"/srv/app/src/"'],
			["directoryOf('file:///index.js')", '"/"']
		],
		solution: "return new URL('.', url).pathname;",
		hints: [
			{
				fr: 'Découper la chaîne sur le dernier `/` marche pour un cas et casse sur l’autre : la question se pose en termes d’URL.',
				en: 'Splitting the string on the last `/` works for one case and breaks on the other: this is a URL question.'
			},
			{
				fr: '`new URL` sait résoudre un chemin relatif contre une URL de base : `.` désigne le dossier courant.',
				en: '`new URL` resolves a relative path against a base URL: `.` is the current folder.'
			}
		],
		why: {
			fr: '`new URL(".", url)` normalise et supprime le nom de fichier, alors qu’un `slice` sur le dernier `/` rend `/` vide pour un fichier à la racine.',
			en: '`new URL(".", url)` normalises and drops the file name, where a `slice` on the last `/` yields an empty string for a file at the root.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'URL vers chemin', en: 'URL to path' },
		signature: 'export function pathOf(url) {',
		setup: ["import { fileURLToPath } from 'node:url';"],
		prompt: {
			fr: 'Transforme l’URL `file:` reçue en chemin du système de fichiers.',
			en: 'Turn the `file:` URL into a filesystem path.'
		},
		examples: [
			["pathOf('file:///srv/app/main.js')", '"/srv/app/main.js"'],
			["pathOf('file:///srv/app/a%20b.js')", '"/srv/app/a b.js"']
		],
		solution: 'return fileURLToPath(url);',
		hints: [
			{
				fr: 'Une URL encode ce qu’un chemin laisse tel quel : le `%20` ne disparaît pas tout seul.',
				en: 'A URL encodes what a path keeps verbatim: `%20` does not vanish on its own.'
			},
			{
				fr: '`node:url` exporte la fonction faite pour ça, qui décode au passage l’échappement.',
				en: '`node:url` exports the function made for this, which decodes the escaping on the way.'
			}
		],
		why: {
			fr: '`fileURLToPath` décode les échappements et retire le schéma ; `url.pathname` les laisserait (`%20`) et rendrait un chemin faux.',
			en: '`fileURLToPath` decodes escapes and drops the scheme; `url.pathname` would keep them (`%20`) and yield a wrong path.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'require dans un ESM', en: 'require inside ESM' },
		signature: 'export function requireInEsm() {',
		setup: ["import { createRequire } from 'node:module';"],
		prompt: {
			fr: 'Renvoie `true` si un chargeur CommonJS a pu être construit depuis ce module ESM.',
			en: 'Return `true` if a CommonJS loader could be built from this ES module.'
		},
		examples: [
			['requireInEsm()', 'true'],
			['[requireInEsm(), requireInEsm()]', '[true,true]']
		],
		solution:
			"const require = createRequire(import.meta.url);\nreturn typeof require === 'function';",
		hints: [
			{
				fr: '`require` n’existe pas en ESM, mais le chargeur CommonJS est toujours là, derrière une fonction de `node:module`.',
				en: '`require` does not exist in ESM, but the CommonJS loader is still there, behind a function of `node:module`.'
			},
			{
				fr: '`createRequire` prend une URL de fichier comme point de départ de la résolution : `import.meta.url` fait l’affaire.',
				en: '`createRequire` takes a file URL as the starting point of resolution: `import.meta.url` does the job.'
			}
		],
		why: {
			fr: '`createRequire(import.meta.url)` reconstruit un `require` dont la résolution part du module courant, et peut être appelé plusieurs fois.',
			en: '`createRequire(import.meta.url)` rebuilds a `require` resolving from the current module, and can be called more than once.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Import dynamique', en: 'Dynamic import' },
		signature: 'export async function loadValue(source) {',
		prompt: {
			fr: 'Importe le module désigné par `source` et renvoie son export nommé `value`.',
			en: 'Import the module named by `source` and return its named export `value`.'
		},
		examples: [
			['await loadValue(\'data:text/javascript,export const value = "ok"\')', '"ok"'],
			["await loadValue('data:text/javascript,export const value = 6 * 7')", '42']
		],
		solution: 'const module = await import(source);\nreturn module.value;',
		hints: [
			{
				fr: 'L’URL n’est connue qu’à l’exécution : un `import` statique est hissé et ne peut pas la recevoir.',
				en: 'The URL is only known at runtime: a static `import` is hoisted and cannot receive it.'
			},
			{
				fr: '`import(source)` rend une promesse vers l’objet namespace, dont on lit l’export nommé.',
				en: '`import(source)` returns a promise of the namespace object, whose named export you read.'
			}
		],
		why: {
			fr: '`import()` est une fonction : elle prend une expression, rend une promesse, et partage le cache de modules.',
			en: '`import()` is a function: it takes an expression, returns a promise, and shares the module cache.'
		}
	})
];
