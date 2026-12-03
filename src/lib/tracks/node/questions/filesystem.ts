import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Le fichier contient `abc`. Que rend `await readFile(path)` sans second argument ?',
			en: 'The file holds `abc`. What does `await readFile(path)` return without a second argument?'
		},
		[
			{
				fr: 'Un `Buffer` : `buf === "abc"` est faux, il faut `buf.toString()`',
				en: 'A `Buffer`: `buf === "abc"` is false, it takes `buf.toString()`'
			},
			{ fr: 'La chaîne `"abc"`', en: 'The string `"abc"`' },
			{ fr: 'Une `TypeError` : l’encodage est obligatoire', en: 'A `TypeError`: the encoding is mandatory' },
			{ fr: 'Un tableau d’octets', en: 'An array of bytes' }
		],
		0,
		{
			fr: 'Sans encodage, `readFile` rend les octets bruts ; c’est `readFile(path, "utf8")` qui rend une chaîne, et seule elle se compare à du texte.',
			en: 'Without an encoding, `readFile` returns raw bytes; `readFile(path, "utf8")` is what returns a string, and only a string compares to text.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Ce code lève :\n\n```js\nimport { readFile } from "node:fs";\nconst text = readFile("cfg.json", "utf8");\n```\nPourquoi ?',
			en: 'This code throws:\n\n```js\nimport { readFile } from "node:fs";\nconst text = readFile("cfg.json", "utf8");\n```\nWhy?'
		},
		[
			{
				fr: '`node:fs` ne sert que la forme à callback : `"utf8"` arrive là où un callback est attendu',
				en: '`node:fs` only serves the callback form: `"utf8"` lands where a callback is expected'
			},
			{ fr: 'Il manque `await`, la promesse est perdue', en: '`await` is missing, the promise is lost' },
			{ fr: 'L’encodage doit être un objet `{ encoding }`', en: 'The encoding must be an object, `{ encoding }`' },
			{ fr: '`readFile` n’existe pas dans `node:fs`', en: '`readFile` does not exist in `node:fs`' }
		],
		0,
		{
			fr: 'Les formes à promesse vivent dans `node:fs/promises` : dans `node:fs` le dernier argument est un callback, et son absence est une `ERR_INVALID_ARG_TYPE`.',
			en: 'Promise forms live in `node:fs/promises`: in `node:fs` the last argument is a callback, and its absence is an `ERR_INVALID_ARG_TYPE`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un fichier contient `v1`. Le code fait `writeFile(path, "A")` puis `appendFile(path, "B")`. Que contient le fichier ?',
			en: 'A file holds `v1`. The code runs `writeFile(path, "A")` then `appendFile(path, "B")`. What does the file hold?'
		},
		['"AB"', '"v1AB"', '"ABv1"', '"B"'],
		0,
		{
			fr: '`writeFile` tronque avant d’écrire, `appendFile` ajoute à la fin : la valeur d’origine ne survit pas au premier appel.',
			en: '`writeFile` truncates before writing, `appendFile` adds at the end: the original value does not survive the first call.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `readdir(dir)` face à `readdir(dir, { withFileTypes: true })` ?',
			en: 'What does `readdir(dir)` return compared to `readdir(dir, { withFileTypes: true })`?'
		},
		[
			{
				fr: 'Des noms, sans le dossier devant ; puis des `Dirent` avec `isDirectory()`',
				en: 'Names, without the folder in front; then `Dirent`s with `isDirectory()`'
			},
			{ fr: 'Des chemins absolus, puis des `Stats`', en: 'Absolute paths, then `Stats`' },
			{ fr: 'Des noms triés, puis les mêmes en objet', en: 'Sorted names, then the same as objects' },
			{ fr: 'Des `Dirent` dans les deux cas', en: '`Dirent`s in both cases' }
		],
		0,
		{
			fr: 'Un `readdir` nu ne rend que des noms — ni type, ni chemin —, et c’est `withFileTypes` qui apporte `dirent.isDirectory()`.',
			en: 'A bare `readdir` returns names only — no type, no path — and `withFileTypes` is what brings `dirent.isDirectory()`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un fichier contient le seul caractère `é`. Que vaut `(await stat(path)).size` ?',
			en: 'A file holds the single character `é`. What is `(await stat(path)).size`?'
		},
		['2', '1', '4', 'undefined'],
		0,
		{
			fr: '`size` compte des octets et non des caractères : `é` pèse 2 octets en UTF-8, là où `"é".length` vaut 1.',
			en: '`size` counts bytes, not characters: `é` weighs 2 bytes in UTF-8, where `"é".length` is 1.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Le dossier `logs/2024` existe déjà. Que rend `await mkdir("logs/2024", { recursive: true })` ?',
			en: 'The folder `logs/2024` already exists. What does `await mkdir("logs/2024", { recursive: true })` return?'
		},
		[
			{ fr: '`undefined` : rien créé, aucune erreur', en: '`undefined`: nothing created, no error' },
			{ fr: '`"logs/2024"`, le chemin créé', en: '`"logs/2024"`, the path created' },
			{ fr: 'Une `EEXIST`', en: 'An `EEXIST`' },
			{ fr: '`true`', en: '`true`' }
		],
		0,
		{
			fr: 'En `recursive`, un dossier déjà présent n’est pas une erreur et la fonction rend `undefined` puisqu’elle n’a rien créé ; sans l’option, c’est `EEXIST`.',
			en: 'With `recursive`, an existing folder is not an error and the function returns `undefined` since it created nothing; without the option, it is `EEXIST`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`await rm("build")` sur un dossier, sans `recursive`. Quelle erreur remonte ?',
			en: '`await rm("build")` on a folder, without `recursive`. Which error comes back?'
		},
		['ERR_FS_EISDIR', 'EISDIR', 'ENOENT', 'EPERM'],
		0,
		{
			fr: '`rm` refuse un dossier sans `recursive` avec `ERR_FS_EISDIR`, là où `unlink` lève `EISDIR` : le code dit lequel des deux a refusé.',
			en: '`rm` refuses a folder without `recursive` with `ERR_FS_EISDIR`, where `unlink` raises `EISDIR`: the code tells which of the two refused.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`link` est un lien symbolique vers `a.txt`. Que disent `stat("link")` et `lstat("link")` ?',
			en: '`link` is a symbolic link to `a.txt`. What do `stat("link")` and `lstat("link")` say?'
		},
		[
			{ fr: '`stat` suit la cible et voit un fichier, `lstat` voit le lien', en: '`stat` follows the target and sees a file, `lstat` sees the link' },
			{ fr: 'Les deux voient le lien', en: 'Both see the link' },
			{ fr: 'Les deux suivent la cible', en: 'Both follow the target' },
			{ fr: '`stat` échoue sur un lien, `lstat` le décrit', en: '`stat` fails on a link, `lstat` describes it' }
		],
		0,
		{
			fr: '`stat` résout le lien avant de lire les métadonnées, `lstat` s’arrête dessus : `lstat("link").isSymbolicLink()` est vrai quand `stat("link").isFile()` l’est aussi.',
			en: '`stat` resolves the link before reading the metadata, `lstat` stops on it: `lstat("link").isSymbolicLink()` is true while `stat("link").isFile()` also is.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une config est réécrite à chaque démarrage. Pourquoi écrire `cfg.json.tmp` puis `rename` sur `cfg.json`, plutôt que `writeFile` sur `cfg.json` ?',
			en: 'A config is rewritten at every start. Why write `cfg.json.tmp` then `rename` onto `cfg.json`, instead of `writeFile` on `cfg.json`?'
		},
		[
			{
				fr: 'Le `rename` remplace le nom d’un coup : un lecteur voit l’ancien contenu ou le nouveau, jamais un fichier tronqué',
				en: '`rename` swaps the name in one step: a reader sees the old content or the new one, never a truncated file'
			},
			{ fr: 'Pour garder une copie de l’ancien contenu', en: 'To keep a copy of the old content' },
			{ fr: 'Parce que `writeFile` refuse d’écrire sur un fichier existant', en: 'Because `writeFile` refuses to write over an existing file' },
			{ fr: 'Parce que `rename` réécrit le fichier en place', en: 'Because `rename` rewrites the file in place' }
		],
		0,
		{
			fr: 'Un `rename` sur le même système de fichiers est atomique, alors que `writeFile` tronque la cible avant d’écrire et laisse un fichier vide si le processus meurt entre les deux.',
			en: 'A `rename` within one filesystem is atomic, where `writeFile` truncates the target before writing and leaves an empty file if the process dies in between.'
		}
	),
	q(
		'moyen',
		{
			fr: '`dst` existe déjà. Que fait `copyFile("src", "dst")` ?',
			en: '`dst` already exists. What does `copyFile("src", "dst")` do?'
		},
		[
			{
				fr: 'Il écrase `dst` sans rien dire ; `COPYFILE_EXCL` le ferait échouer en `EEXIST`',
				en: 'It overwrites `dst` silently; `COPYFILE_EXCL` would make it fail with `EEXIST`'
			},
			{ fr: 'Il lève `EEXIST`', en: 'It raises `EEXIST`' },
			{ fr: 'Il ajoute le contenu à la fin de `dst`', en: 'It appends the content to `dst`' },
			{ fr: 'Il renomme `dst` en `dst.bak`', en: 'It renames `dst` to `dst.bak`' }
		],
		0,
		{
			fr: '`copyFile` écrase la destination par défaut : c’est `constants.COPYFILE_EXCL` qui refuse une cible existante avec `EEXIST`.',
			en: '`copyFile` overwrites the destination by default: `constants.COPYFILE_EXCL` is what refuses an existing target with `EEXIST`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un fichier JSON commence par un BOM (`EF BB BF`). Que fait `JSON.parse(await readFile(path, "utf8"))` ?',
			en: 'A JSON file starts with a BOM (`EF BB BF`). What does `JSON.parse(await readFile(path, "utf8"))` do?'
		},
		[
			{ fr: 'Une `SyntaxError` : la chaîne commence par `U+FEFF`', en: 'A `SyntaxError`: the string starts with `U+FEFF`' },
			{ fr: 'Il parse normalement, le BOM est ignoré', en: 'It parses fine, the BOM is ignored' },
			{ fr: 'Il rend `undefined`', en: 'It returns `undefined`' },
			{ fr: 'Une `TypeError` : `readFile` n’a pas décodé', en: 'A `TypeError`: `readFile` did not decode' }
		],
		0,
		{
			fr: '`readFile` ne retire pas le BOM : c’est un caractère comme un autre, `JSON.parse` bute dessus et il faut enlever `U+FEFF` soi-même.',
			en: '`readFile` does not strip the BOM: it is a character like any other, `JSON.parse` trips on it, and you have to remove `U+FEFF` yourself.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`await open(path, "w")` sur un fichier existant, puis `close()` sans avoir écrit une ligne. Que contient le fichier ?',
			en: '`await open(path, "w")` on an existing file, then `close()` without writing a line. What does the file hold?'
		},
		[
			{ fr: 'Rien : `"w"` tronque à l’ouverture, avant la première écriture', en: 'Nothing: `"w"` truncates on open, before the first write' },
			{ fr: 'Son contenu d’origine, tant que rien n’est écrit', en: 'Its original content, as long as nothing is written' },
			{ fr: 'Une `EEXIST` : il faut `"wx"` sur un fichier existant', en: 'An `EEXIST`: an existing file takes `"wx"`' },
			{ fr: 'Rien : le fichier est supprimé', en: 'Nothing: the file is deleted' }
		],
		0,
		{
			fr: 'Le drapeau `"w"` vide le fichier dès l’ouverture : la troncature ne dépend pas de ce qui est écrit ensuite, et `"r+"` garde le contenu.',
			en: 'The `"w"` flag empties the file as soon as it opens: truncation does not depend on what is written next, and `"r+"` keeps the content.'
		},
		{ mono: true }
	)
];
