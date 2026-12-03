import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Extraire le deuxième champ', en: 'Extract the second field' },
		signature: 'field2() {',
		prompt: {
			fr: 'Affiche le 2e champ de chaque ligne lue sur stdin, les champs étant séparés par `:`.',
			en: 'Print the 2nd field of every line read on stdin, fields separated by `:`.'
		},
		examples: [
			['printf "root:x:0\\n" | field2', 'x'],
			['printf "a::c\\n" | field2', '']
		],
		solution: 'cut -d: -f2',
		hints: [
			{
				fr: 'Chaque ligne a plusieurs champs, et un champ vide doit sortir vide sans décaler le reste.',
				en: 'Each line holds several fields, and an empty field must print empty without shifting the rest.'
			},
			{
				fr: '`cut` avec un délimiteur `-d:` et le champ numéro deux.',
				en: '`cut` with a `-d:` delimiter and field number two.'
			}
		],
		why: {
			fr: '`-f2` ne prend que le deuxième champ : `-f2-` emporterait les suivants et `-f1` le premier.',
			en: '`-f2` takes only the second field: `-f2-` would carry the following ones and `-f1` the first.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Trier et dédoublonner', en: 'Sort and dedupe' },
		signature: 'dedupe() {',
		prompt: {
			fr: "Trie les lignes de stdin et n'en garde qu'une par valeur, même quand les doublons ne se suivent pas.",
			en: 'Sort the lines of stdin and keep one per value, even when the duplicates are not adjacent.'
		},
		examples: [
			['printf "b\\na\\nb\\n" | dedupe', 'a\nb'],
			['printf "" | dedupe', '']
		],
		solution: 'sort -u',
		hints: [
			{
				fr: 'Les doublons ne se suivent pas forcément : comparer les voisins ne suffirait pas.',
				en: 'Duplicates are not necessarily adjacent: comparing neighbours would not be enough.'
			},
			{
				fr: '`sort` avec son option `-u`, plutôt que `uniq` seul.',
				en: '`sort` with its `-u` option, rather than `uniq` alone.'
			}
		],
		why: {
			fr: '`sort -u` trie et dédoublonne en un passage ; `uniq` seul ne compare que des lignes voisines.',
			en: '`sort -u` sorts and dedupes in one pass; `uniq` on its own only compares neighbouring lines.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: "Compter les occurrences d'un motif", en: 'Count the occurrences of a pattern' },
		signature: 'count_all() {',
		prompt: {
			fr: 'Compte combien de fois le motif passé en argument apparaît dans stdin, pas combien de lignes le contiennent.',
			en: 'Count how many times the pattern in the argument appears on stdin, not how many lines hold it.'
		},
		examples: [
			['printf "a a b\\n" | count_all a', '2'],
			['printf "b\\n" | count_all a', '0']
		],
		solution: 'grep -o "$1" | wc -l',
		hints: [
			{
				fr: 'Une ligne peut contenir plusieurs occurrences : le compte porte sur les occurrences, pas les lignes.',
				en: 'A line may hold several occurrences: the count is about occurrences, not lines.'
			},
			{
				fr: '`grep` avec `-o`, enchaîné à `wc -l` par un tube.',
				en: '`grep` with `-o`, chained to `wc -l` by a pipe.'
			}
		],
		why: {
			fr: '`-o` met chaque occurrence sur sa propre ligne, que `wc -l` compte ; `-c` aurait compté les lignes.',
			en: '`-o` puts each occurrence on its own line, which `wc -l` counts; `-c` would have counted the lines.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Remplacer un motif partout', en: 'Replace a pattern everywhere' },
		signature: 'replace() {',
		prompt: {
			fr: 'Remplace toutes les occurrences du motif `$1` par `$2` sur chaque ligne lue sur stdin.',
			en: 'Replace every occurrence of the pattern `$1` with `$2` on each line read on stdin.'
		},
		examples: [
			['printf "aa\\n" | replace a b', 'bb'],
			['printf "ab\\n" | replace z y', 'ab']
		],
		solution: 'sed "s/$1/$2/g"',
		hints: [
			{
				fr: 'Deux valeurs viennent des arguments, et chaque occurrence de la ligne change, pas seulement la première.',
				en: 'Two values come from the arguments, and every occurrence on the line changes, not just the first.'
			},
			{
				fr: '`sed` avec une substitution `s`, le drapeau `g` et des guillemets doubles.',
				en: '`sed` with an `s` substitution, the `g` flag and double quotes.'
			}
		],
		why: {
			fr: 'Les doubles guillemets laissent bash remplacer `$1` et `$2` ; en simples guillemets, `sed` chercherait le texte `$1` et `g` traite chaque occurrence.',
			en: 'Double quotes let bash substitute `$1` and `$2`; in single quotes `sed` would look for the literal `$1`, and `g` handles every occurrence.'
		}
	})
];
