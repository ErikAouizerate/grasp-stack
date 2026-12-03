import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Extraire le deuxième champ', en: 'Extract the second field' },
		'field2() {',
		{ fr: 'Affiche le 2e champ de chaque ligne lue sur stdin, les champs étant séparés par `:`.', en: 'Print the 2nd field of every line read on stdin, fields separated by `:`.' },
		[
			['printf "root:x:0\\n" | field2', 'x'],
			['printf "a::c\\n" | field2', '']
		],
		['cut', '-d:', '-f2'],
		['-f1', '-f3', '-f2-'],
		{ fr: '`-f2` ne prend que le deuxième champ : `-f2-` emporterait les suivants et `-f1` le premier.', en: '`-f2` takes only the second field: `-f2-` would carry the following ones and `-f1` the first.' },
		'cut -d: -f2'
	),
	d(
		'facile',
		{ fr: 'Trier et dédoublonner', en: 'Sort and dedupe' },
		'dedupe() {',
		{ fr: 'Trie les lignes de stdin et n\'en garde qu\'une par valeur, même quand les doublons ne se suivent pas.', en: 'Sort the lines of stdin and keep one per value, even when the duplicates are not adjacent.' },
		[
			['printf "b\\na\\nb\\n" | dedupe', 'a\nb'],
			['printf "" | dedupe', '']
		],
		['sort', '-u'],
		['uniq', '-c', '-r'],
		{ fr: '`sort -u` trie et dédoublonne en un passage ; `uniq` seul ne compare que des lignes voisines.', en: '`sort -u` sorts and dedupes in one pass; `uniq` on its own only compares neighbouring lines.' },
		'sort -u'
	),
	d(
		'moyen',
		{ fr: 'Compter les occurrences d\'un motif', en: 'Count the occurrences of a pattern' },
		'count_all() {',
		{ fr: 'Compte combien de fois le motif passé en argument apparaît dans stdin, pas combien de lignes le contiennent.', en: 'Count how many times the pattern in the argument appears on stdin, not how many lines hold it.' },
		[
			['printf "a a b\\n" | count_all a', '2'],
			['printf "b\\n" | count_all a', '0']
		],
		['grep', '-o', '"$1"', '|', 'wc', '-l'],
		['-c', '-q', '-v'],
		{ fr: '`-o` met chaque occurrence sur sa propre ligne, que `wc -l` compte ; `-c` aurait compté les lignes.', en: '`-o` puts each occurrence on its own line, which `wc -l` counts; `-c` would have counted the lines.' },
		'grep -o "$1" | wc -l'
	),
	d(
		'difficile',
		{ fr: 'Remplacer un motif partout', en: 'Replace a pattern everywhere' },
		'replace() {',
		{ fr: 'Remplace toutes les occurrences du motif `$1` par `$2` sur chaque ligne lue sur stdin.', en: 'Replace every occurrence of the pattern `$1` with `$2` on each line read on stdin.' },
		[
			['printf "aa\\n" | replace a b', 'bb'],
			['printf "ab\\n" | replace z y', 'ab']
		],
		['sed', '"s/$1/$2/g"'],
		["'s/$1/$2/g'", '-i', '-E'],
		{ fr: 'Les doubles guillemets laissent bash remplacer `$1` et `$2` ; en simples guillemets, `sed` chercherait le texte `$1` et `g` traite chaque occurrence.', en: 'Double quotes let bash substitute `$1` and `$2`; in single quotes `sed` would look for the literal `$1`, and `g` handles every occurrence.' },
		'sed "s/$1/$2/g"'
	)
];
