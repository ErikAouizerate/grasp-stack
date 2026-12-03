import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Un argument par ligne', en: 'One argument per line' },
		signature: 'each_line() {',
		prompt: {
			fr: 'Affiche chaque argument sur sa propre ligne, espaces compris.',
			en: 'Print each argument on its own line, spaces included.'
		},
		examples: [
			['each_line "a b" c', 'a b\nc'],
			['each_line "a  b"', 'a  b']
		],
		solution: 'printf \'%s\\n\' "$@"',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`"$@"` garde chaque argument entier, espaces compris ; `$@` le découpe et `"$*"` les colle en un seul mot.',
			en: '`"$@"` keeps each argument whole, spaces included; `$@` splits it and `"$*"` glues them into one word.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Recopier les lignes', en: 'Copy the lines' },
		signature: 'copy_lines() {',
		prompt: {
			fr: 'Recopie stdin ligne par ligne, sans perdre les espaces ni les barres obliques.',
			en: 'Copy stdin line by line, without losing blanks or backslashes.'
		},
		examples: [
			['printf "a  b\\nc\\n" | copy_lines', 'a  b\nc'],
			['printf "x\\n\\ny\\n" | copy_lines', 'x\n\ny']
		],
		solution: 'while IFS= read -r line; do\n    printf \'%s\\n\' "$line"\ndone',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`IFS=` et `-r` sont ce qui garde les espaces et les barres obliques : sans eux `read` rogne et échappe.',
			en: '`IFS=` and `-r` are what keep the blanks and the backslashes: without them `read` trims and unescapes.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compter les lignes sans `wc`', en: 'Count the lines without `wc`' },
		signature: 'count_lines() {',
		prompt: {
			fr: 'Compte les lignes reçues sur stdin avec une boucle, et rends le compte.',
			en: 'Count the lines received on stdin with a loop, and print the count.'
		},
		examples: [
			['printf "a\\nb\\n" | count_lines', '2'],
			['printf "" | count_lines', '0']
		],
		solution: 'local n=0\nwhile IFS= read -r _; do\n    n=$((n + 1))\ndone\nprintf \'%s\\n\' "$n"',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`n=$((n + 1))` fait de l'arithmétique ; `n=$n+1` colle la chaîne `0+1`, et `n=$((n++))` réaffecte l'ancienne valeur.",
			en: '`n=$((n + 1))` does arithmetic; `n=$n+1` glues the string `0+1`, and `n=$((n++))` assigns the old value back.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: "Lignes à l'envers", en: 'Lines in reverse' },
		signature: 'reverse_lines() {',
		prompt: {
			fr: "Affiche les lignes de stdin dans l'ordre inverse, la dernière d'abord.",
			en: 'Print the lines of stdin in reverse order, last one first.'
		},
		examples: [
			['printf "a\\nb\\nc\\n" | reverse_lines', 'c\nb\na'],
			['printf "" | reverse_lines', '']
		],
		solution:
			'local -a rows\nmapfile -t rows\nlocal i\nfor ((i = ${#rows[@]} - 1; i >= 0; i--)); do\n    printf \'%s\\n\' "${rows[i]}"\ndone',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`-t` retire le saut de ligne de chaque élément, et la boucle part du dernier indice (`len - 1`) pour finir à zéro.',
			en: '`-t` strips the newline from each element, and the loop starts at the last index (`len - 1`) to end at zero.'
		}
	})
];
