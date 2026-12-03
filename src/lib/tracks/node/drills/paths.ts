import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Lien relatif', en: 'Relative link' },
		signature: 'export function linkFrom(base, target) {',
		setup: ["import { posix } from 'node:path';"],
		prompt: {
			fr: 'Renvoie le chemin qui mène du dossier `base` à `target`, tel qu’un `import` l’accepterait, et `.` quand les deux désignent le même dossier.',
			en: 'Return the path leading from the folder `base` to `target`, as an `import` would accept it, and `.` when both name the same folder.'
		},
		examples: [
			["linkFrom('/srv/app', '/srv/lib/util.js')", '"../lib/util.js"'],
			["linkFrom('/srv/app', '/srv/app')", '"."']
		],
		solution: "return posix.relative(base, target) || '.';",
		hints: [
			{
				fr: 'Le calcul part du dossier `base`, donc il peut descendre, remonter, ou ne rien faire du tout : ce dernier cas est celui qui casse.',
				en: 'The computation starts from the folder `base`, so it can go down, climb, or do nothing at all: that last case is the one that breaks.'
			},
			{
				fr: '`posix.relative` rend la réponse sous forme de chemin, et pour deux dossiers identiques il rend une valeur fausse.',
				en: '`posix.relative` returns the answer as a path, and its value for two identical folders is falsy.'
			}
		],
		why: {
			fr: '`relative` rend la chaîne vide quand les deux chemins coïncident, et une chaîne vide n’est pas un chemin valide pour `import` : d’où le `|| "."`.',
			en: '`relative` returns the empty string when both paths coincide, and an empty string is not a valid path for `import`: hence the `|| "."`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Changer d’extension', en: 'Swap the extension' },
		signature: 'export function withExtension(file, next) {',
		setup: ["import { posix } from 'node:path';"],
		prompt: {
			fr: 'Remplace la dernière extension de `file` par `next` (déjà pointée), et ajoute `next` quand le fichier n’en a pas.',
			en: 'Replace the last extension of `file` with `next` (dot included), and append `next` when the file has none.'
		},
		examples: [
			["withExtension('/srv/report.tar.gz', '.txt')", '"/srv/report.tar.txt"'],
			["withExtension('/srv/README', '.md')", '"/srv/README.md"']
		],
		solution:
			'const ext = posix.extname(file);\nreturn posix.join(posix.dirname(file), posix.basename(file, ext) + next);',
		hints: [
			{
				fr: 'Découper sur le premier point casse `report.tar.gz` : c’est la dernière extension qui part, pas tout ce qui suit le premier point.',
				en: 'Splitting on the first dot breaks `report.tar.gz`: the last extension is the one that goes, not everything after the first dot.'
			},
			{
				fr: '`extname` isole l’extension, `basename(file, ext)` rend le nom sans elle, et `join` recolle le dossier.',
				en: '`extname` isolates the extension, `basename(file, ext)` returns the name without it, and `join` puts the folder back on.'
			}
		],
		why: {
			fr: '`extname` rend `""` sans extension et `.gz` avec, donc `basename(file, ext)` couvre les deux cas sans test : un `slice` sur le premier point transformait `report.tar.gz` en `report.txt`, en perdant `.tar`.',
			en: '`extname` returns `""` without an extension and `.gz` with one, so `basename(file, ext)` covers both cases with no test: a `slice` on the first dot would turn `report.tar.gz` into `report.txt`, losing `.tar`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Séparateurs de Windows', en: 'Windows separators' },
		signature: 'export function toPosix(windowsPath) {',
		setup: ["import { win32 } from 'node:path';"],
		prompt: {
			fr: 'Renvoie le chemin Windows reçu écrit avec des `/`, quel que soit le système qui exécute la fonction.',
			en: 'Return the Windows path received written with `/`, whatever system runs the function.'
		},
		examples: [
			["toPosix('C:\\\\srv\\\\app\\\\main.js')", '"C:/srv/app/main.js"'],
			["toPosix('/srv/app')", '"/srv/app"']
		],
		solution: "return windowsPath.split(win32.sep).join('/');",
		hints: [
			{
				fr: 'Le séparateur à remplacer est celui du chemin reçu, et il n’a rien à voir avec celui de la machine qui exécute le code.',
				en: 'The separator to replace is the one of the path received, and it has nothing to do with the one of the machine running the code.'
			},
			{
				fr: '`win32.sep` vaut la barre oblique inverse même sous Linux, là où `path.sep` suit l’hôte.',
				en: '`win32.sep` is the backslash even on Linux, where `path.sep` follows the host.'
			}
		],
		why: {
			fr: '`path.sep` suit l’hôte : sous Linux il vaut `/`, donc `split(path.sep)` ne remplacerait rien et rendrait le chemin Windows intact.',
			en: '`path.sep` follows the host: on Linux it is `/`, so `split(path.sep)` would replace nothing and hand back the Windows path untouched.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Résoudre un lien', en: 'Resolve a link' },
		signature: 'export function absoluteFrom(base, relative) {',
		prompt: {
			fr: 'Résous le lien `relative` contre l’URL `base` et renvoie l’URL absolue sous forme de chaîne.',
			en: 'Resolve the `relative` link against the `base` URL and return the absolute URL as a string.'
		},
		examples: [
			["absoluteFrom('file:///srv/app/main.js', '../lib/a.js')", '"file:///srv/lib/a.js"'],
			["absoluteFrom('file:///srv/app/', 'a.js')", '"file:///srv/app/a.js"']
		],
		solution: 'return new URL(relative, base).href;',
		hints: [
			{
				fr: 'Une base qui désigne un fichier se résout depuis son dossier : le nom du fichier a déjà disparu quand `..` remonte.',
				en: 'A base naming a file resolves from its folder: the file name is already gone when `..` climbs.'
			},
			{
				fr: '`new URL` accepte un lien et une base, et `.href` rend la chaîne absolue.',
				en: '`new URL` takes a link and a base, and `.href` returns the absolute string.'
			}
		],
		why: {
			fr: 'La résolution est relative au dossier de la base, donc le segment `..` remonte depuis `/srv/app/` ; un `join` sur les deux chaînes recollerait `../` derrière le nom du fichier et écraserait les `/` du schéma en `file:/srv/app/lib/a.js`.',
			en: 'Resolution is relative to the base’s folder, so `..` climbs from `/srv/app/`; a `join` on the two strings would stitch `../` behind the file name and collapse the scheme’s `/` into `file:/srv/app/lib/a.js`.'
		}
	})
];
