import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Un argument par ligne', en: 'One argument per line' },
		'each_line() {',
		{ fr: 'Affiche chaque argument sur sa propre ligne, espaces compris.', en: 'Print each argument on its own line, spaces included.' },
		[
			['each_line "a b" c', 'a b\nc'],
			['each_line "a  b"', 'a  b']
		],
		['printf', "'%s\\n'", '"$@"'],
		['$@', '"$*"', "'%s '"],
		{ fr: '`"$@"` garde chaque argument entier, espaces compris ; `$@` le découpe et `"$*"` les colle en un seul mot.', en: '`"$@"` keeps each argument whole, spaces included; `$@` splits it and `"$*"` glues them into one word.' },
		"printf '%s\\n' \"$@\""
	),
	d(
		'facile',
		{ fr: 'Recopier les lignes', en: 'Copy the lines' },
		'copy_lines() {',
		{ fr: 'Recopie stdin ligne par ligne, sans perdre les espaces ni les barres obliques.', en: 'Copy stdin line by line, without losing blanks or backslashes.' },
		[
			['printf "a  b\\nc\\n" | copy_lines', 'a  b\nc'],
			['printf "x\\n\\ny\\n" | copy_lines', 'x\n\ny']
		],
		['while', 'IFS=', 'read', '-r', 'line', ';', 'do', '\n', '    printf', "'%s\\n'", '"$line"', '\n', 'done'],
		['read line', 'echo "$line"', 'cat'],
		{ fr: '`IFS=` et `-r` sont ce qui garde les espaces et les barres obliques : sans eux `read` rogne et échappe.', en: '`IFS=` and `-r` are what keep the blanks and the backslashes: without them `read` trims and unescapes.' },
		"while IFS= read -r line; do\n    printf '%s\\n' \"$line\"\ndone"
	),
	d(
		'moyen',
		{ fr: 'Compter les lignes sans `wc`', en: 'Count the lines without `wc`' },
		'count_lines() {',
		{ fr: 'Compte les lignes reçues sur stdin avec une boucle, et rends le compte.', en: 'Count the lines received on stdin with a loop, and print the count.' },
		[
			['printf "a\\nb\\n" | count_lines', '2'],
			['printf "" | count_lines', '0']
		],
		['local', 'n=0', '\n', 'while', 'IFS=', 'read', '-r', '_', ';', 'do', '\n', '    n=$((n + 1))', '\n', 'done', '\n', 'printf', "'%s\\n'", '"$n"'],
		['n=$n+1', 'n=$((n++))', 'read line'],
		{ fr: '`n=$((n + 1))` fait de l\'arithmétique ; `n=$n+1` colle la chaîne `0+1`, et `n=$((n++))` réaffecte l\'ancienne valeur.', en: '`n=$((n + 1))` does arithmetic; `n=$n+1` glues the string `0+1`, and `n=$((n++))` assigns the old value back.' },
		"local n=0\nwhile IFS= read -r _; do\n    n=$((n + 1))\ndone\nprintf '%s\\n' \"$n\""
	),
	d(
		'difficile',
		{ fr: 'Lignes à l\'envers', en: 'Lines in reverse' },
		'reverse_lines() {',
		{ fr: 'Affiche les lignes de stdin dans l\'ordre inverse, la dernière d\'abord.', en: 'Print the lines of stdin in reverse order, last one first.' },
		[
			['printf "a\\nb\\nc\\n" | reverse_lines', 'c\nb\na'],
			['printf "" | reverse_lines', '']
		],
		['local', '-a', 'rows', '\n', 'mapfile', '-t', 'rows', '\n', 'local', 'i', '\n', 'for', '((i = ${#rows[@]} - 1; i >= 0; i--))', ';', 'do', '\n', '    printf', "'%s\\n'", '"${rows[i]}"', '\n', 'done'],
		['mapfile rows', 'for ((i = ${#rows[@]}; i > 0; i--))', '"${rows[@]}"'],
		{ fr: '`-t` retire le saut de ligne de chaque élément, et la boucle part du dernier indice (`len - 1`) pour finir à zéro.', en: '`-t` strips the newline from each element, and the loop starts at the last index (`len - 1`) to end at zero.' },
		"local -a rows\nmapfile -t rows\nlocal i\nfor ((i = ${#rows[@]} - 1; i >= 0; i--)); do\n    printf '%s\\n' \"${rows[i]}\"\ndone"
	)
];
