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
			{
				fr: 'Pas de boucle à écrire : le shell sait déjà parcourir les arguments un par un.',
				en: 'No loop to write: the shell already walks through the arguments one by one.'
			},
			{
				fr: '`printf` avec `"$@"` cité : un format rejoué pour chaque argument.',
				en: '`printf` with quoted `"$@"`: one format replayed for each argument.'
			}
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
			{
				fr: 'Les espaces internes et les barres obliques doivent ressortir intactes, ligne par ligne.',
				en: 'Inner spaces and backslashes must come out intact, line after line.'
			},
			{
				fr: 'Une boucle `while` sur `read -r`, avec `IFS=` devant.',
				en: 'A `while` loop over `read -r`, with `IFS=` in front.'
			}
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
			{
				fr: 'Le compteur commence à zéro, grossit à chaque ligne lue, et ne s’affiche qu’après la boucle.',
				en: 'The counter starts at zero, grows on each line read, and is only printed after the loop.'
			},
			{
				fr: '`IFS= read -r` en condition de `while`, et `n=$((n + 1))` pour incrémenter.',
				en: '`IFS= read -r` as the `while` condition, and `n=$((n + 1))` to increment.'
			}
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
			{
				fr: 'L’ordre d’arrivée se perd : il faut tout stocker, puis parcourir du dernier au premier.',
				en: 'The arrival order is lost: store everything first, then walk from the last one down.'
			},
			{
				fr: '`mapfile -t` dans un tableau, et une boucle `for (( ... ))` qui descend les indices.',
				en: '`mapfile -t` into an array, and a `for (( ... ))` loop walking the indices down.'
			}
		],
		why: {
			fr: '`-t` retire le saut de ligne de chaque élément, et la boucle part du dernier indice (`len - 1`) pour finir à zéro.',
			en: '`-t` strips the newline from each element, and the loop starts at the last index (`len - 1`) to end at zero.'
		}
	})
];
