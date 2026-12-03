import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que rend `path.join("/srv", "/app")` ?',
			en: 'What does `path.join("/srv", "/app")` return?'
		},
		['"/srv/app"', '"/app"', '"/srv//app"', '"srv/app"'],
		0,
		{
			fr: '`join` recoud les segments avec `sep` sans jamais repartir de la racine : un segment qui commence par `/` reste un segment, c’est `resolve` qui remet à zéro.',
			en: '`join` stitches the segments together with `sep` and never restarts from the root: a segment starting with `/` stays a segment, it is `resolve` that resets.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `path.basename("/srv/app/")` ?',
			en: 'What does `path.basename("/srv/app/")` return?'
		},
		['"app"', '""', '"app/"', '"/srv/app"'],
		0,
		{
			fr: '`basename` ignore les séparateurs finaux : le dernier segment non vide est `app`, là où un `split("/")` rendrait une chaîne vide.',
			en: '`basename` ignores trailing separators: the last non-empty segment is `app`, where a `split("/")` would return an empty string.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `path.dirname("main.js")` ?',
			en: 'What does `path.dirname("main.js")` return?'
		},
		['"."', '""', '"/"', '"main.js"'],
		0,
		{
			fr: 'Un chemin relatif a toujours un dossier et c’est `.` : `dirname` ne rend jamais la chaîne vide, donc le test à écrire est `=== "."`, pas `=== ""`.',
			en: 'A relative path always has a folder and it is `.`: `dirname` never returns an empty string, so the test to write is `=== "."`, not `=== ""`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Ce script tourne sous Linux : que rend `path.basename("C:\\\\srv\\\\app\\\\main.js")` ?',
			en: 'This script runs on Linux: what does `path.basename("C:\\\\srv\\\\app\\\\main.js")` return?'
		},
		['"C:\\\\srv\\\\app\\\\main.js"', '"main.js"', '"app"', '""'],
		0,
		{
			fr: '`path` suit la plateforme : sous Linux le séparateur est `/`, la chaîne entière n’est qu’un segment, et il faut `path.win32.basename` pour la découper.',
			en: '`path` follows the platform: on Linux the separator is `/`, the whole string is a single segment, and `path.win32.basename` is what splits it.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `path.resolve()`, appelé sans argument ?',
			en: 'What does `path.resolve()`, called with no argument, return?'
		},
		[
			{ fr: 'Le dossier de travail courant, en absolu', en: 'The current working folder, as an absolute path' },
			{ fr: 'Une chaîne vide', en: 'An empty string' },
			{ fr: 'Le dossier du module qui appelle', en: 'The folder of the calling module' },
			{ fr: 'Une `TypeError`', en: 'A `TypeError`' }
		],
		0,
		{
			fr: 'Zéro segment, c’est zéro recollement : `resolve` part du dossier de travail courant, donc la réponse est `process.cwd()`, jamais la chaîne vide.',
			en: 'Zero segments means zero stitching: `resolve` starts from the current working folder, so the answer is `process.cwd()`, never the empty string.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que rend `path.resolve("/srv", "/app")` ?',
			en: 'What does `path.resolve("/srv", "/app")` return?'
		},
		['"/app"', '"/srv/app"', '"/srv//app"', '"/srv"'],
		0,
		{
			fr: '`resolve` repart de la racine dès qu’un segment est absolu et jette tout ce qui précède, là où `join` aurait rendu `/srv/app`.',
			en: '`resolve` restarts from the root as soon as a segment is absolute and throws away everything before it, where `join` would have returned `/srv/app`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `path.parse("/srv/data/archive.tar.gz").ext` ?',
			en: 'What does `path.parse("/srv/data/archive.tar.gz").ext` return?'
		},
		['".gz"', '".tar.gz"', '"gz"', '".tar"'],
		0,
		{
			fr: '`ext` ne retient que le dernier point : `name` vaut `archive.tar` et `ext` vaut `.gz`, jamais `.tar.gz`.',
			en: '`ext` keeps only the last dot: `name` is `archive.tar` and `ext` is `.gz`, never `.tar.gz`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `pathToFileURL("/srv/a b.js").href` ?',
			en: 'What does `pathToFileURL("/srv/a b.js").href` return?'
		},
		['"file:///srv/a%20b.js"', '"file:///srv/a b.js"', '"/srv/a%20b.js"', '"file:///srv/a.js"'],
		0,
		{
			fr: 'Une URL encode ce qu’un chemin laisse tel quel : `pathToFileURL` fait la conversion dans le bon sens et échappe l’espace en `%20`.',
			en: 'A URL encodes what a path keeps verbatim: `pathToFileURL` converts the right way and escapes the space as `%20`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `new URL("..", "file:///srv/app/main.js").href` ?',
			en: 'What does `new URL("..", "file:///srv/app/main.js").href` return?'
		},
		['"file:///srv/"', '"file:///srv/app/.."', '"file:///srv/app/"', '"file:///"'],
		0,
		{
			fr: 'Une base de fichier se résout depuis son dossier : `..` remonte d’un cran depuis `/srv/app/` et l’URL normalise au passage.',
			en: 'A file base resolves from its folder: `..` climbs one level up from `/srv/app/` and the URL normalises on the way.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un script vit dans `/srv/src/tools/build.js`, et tu lances `node src/tools/build.js` depuis `/srv`. Que rend `path.resolve("dist")` ?',
			en: 'A script lives in `/srv/src/tools/build.js`, and you run `node src/tools/build.js` from `/srv`. What does `path.resolve("dist")` return?'
		},
		['"/srv/dist"', '"/srv/src/tools/dist"', '"dist"', '"/srv/src/dist"'],
		0,
		{
			fr: '`resolve` part du dossier de travail, pas du fichier : pour viser un dossier voisin du module il faut `path.join(import.meta.dirname, "dist")`.',
			en: '`resolve` starts from the working folder, not from the file: to reach a folder next to the module you need `path.join(import.meta.dirname, "dist")`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Même base, même second segment : que rendent `path.join("/srv/app/", "/abs")` et `path.resolve("/srv/app/", "/abs")` ?',
			en: 'Same base, same second segment: what do `path.join("/srv/app/", "/abs")` and `path.resolve("/srv/app/", "/abs")` return?'
		},
		[
			{
				fr: '`join` rend `/srv/app/abs`, `resolve` rend `/abs`',
				en: '`join` returns `/srv/app/abs`, `resolve` returns `/abs`'
			},
			{ fr: 'Les deux rendent `/abs`', en: 'Both return `/abs`' },
			{ fr: 'Les deux rendent `/srv/app/abs`', en: 'Both return `/srv/app/abs`' },
			{
				fr: '`join` rend `/abs`, `resolve` rend `/srv/app/abs`',
				en: '`join` returns `/abs`, `resolve` returns `/srv/app/abs`'
			}
		],
		0,
		{
			fr: 'Seul `resolve` repart de la racine sur un segment absolu ; `join` le traite comme un morceau de plus et recolle, en absorbant le `/` qui terminait déjà le premier segment.',
			en: 'Only `resolve` restarts from the root on an absolute segment; `join` treats it as one more piece and stitches, absorbing the `/` already ending the first segment.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que rend `path.win32.relative("C:\\\\srv\\\\app", "C:\\\\srv\\\\lib\\\\u.js")` ?',
			en: 'What does `path.win32.relative("C:\\\\srv\\\\app", "C:\\\\srv\\\\lib\\\\u.js")` return?'
		},
		['"..\\\\lib\\\\u.js"', '"../lib/u.js"', '"C:\\\\srv\\\\lib\\\\u.js"', '".\\\\lib\\\\u.js"'],
		0,
		{
			fr: '`win32` découpe sur la barre oblique inverse et recolle avec `win32.sep` : le chemin relatif sort dans les séparateurs de Windows, pas dans ceux de l’hôte.',
			en: '`win32` splits on the backslash and rejoins with `win32.sep`: the relative path comes out in Windows separators, not in the host’s.'
		},
		{ mono: true }
	)
];
