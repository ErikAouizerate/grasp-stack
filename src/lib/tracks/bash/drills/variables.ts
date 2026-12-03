import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Valeur de repli', en: 'Fallback value' },
		'with_default() {',
		{
			fr: 'Affiche l’argument, ou `none` quand il est vide ou absent.',
			en: 'Print the argument, or `none` when it is empty or missing.'
		},
		[
			['with_default x', 'x'],
			['with_default ""', 'none']
		],
		['printf', "'%s\\n'", '"${1:-none}"'],
		['"${1-none}"', '"$1"', "'none'"],
		{
			fr: '`${1:-none}` remplace aussi quand la valeur est vide ; `${1-none}` laisserait passer la chaîne vide.',
			en: '`${1:-none}` also substitutes when the value is empty; `${1-none}` would let the empty string through.'
		},
		"printf '%s\\n' \"${1:-none}\""
	),
	d(
		'facile',
		{ fr: 'Mettre en majuscules', en: 'Uppercase it' },
		'shout() {',
		{ fr: 'Affiche l’argument en majuscules.', en: 'Print the argument in uppercase.' },
		[
			["shout 'hi there'", 'HI THERE'],
			["shout 'a1'", 'A1']
		],
		['printf', "'%s\\n'", '"${1^^}"'],
		['tr', 'a-z', 'A-Z'],
		{
			fr: '`${1^^}` met en majuscules sans lancer de processus ; l’autre chemin serait `tr a-z A-Z`.',
			en: '`${1^^}` uppercases without spawning a process; the other road would be `tr a-z A-Z`.'
		},
		"printf '%s\\n' \"${1^^}\""
	),
	d(
		'moyen',
		{ fr: 'Sans extension', en: 'Without the extension' },
		'without_ext() {',
		{ fr: 'Affiche le nom sans sa dernière extension.', en: 'Print the name without its last extension.' },
		[
			['without_ext report.txt', 'report'],
			['without_ext archive.tar.gz', 'archive.tar']
		],
		['printf', "'%s\\n'", '"${1%.*}"'],
		['"${1%%.*}"', '"${1#*.}"', '"${2%.*}"'],
		{
			fr: '`%.*` retire le plus court suffixe ; `%%` mangerait aussi `archive.tar`.',
			en: '`%.*` strips the shortest suffix; `%%` would eat `archive.tar` too.'
		},
		"printf '%s\\n' \"${1%.*}\""
	),
	d(
		'difficile',
		{ fr: 'Remplacer partout', en: 'Replace everywhere' },
		'swap_all() {',
		{ fr: 'Remplace chaque `a` par `X` dans l’argument.', en: 'Replace every `a` with `X` in the argument.' },
		[
			['swap_all banana', 'bXnXnX'],
			['swap_all xyz', 'xyz']
		],
		['printf', "'%s\\n'", '"${1//a/X}"'],
		['"${1/a/X}"', '"${1/#a/X}"', '"${1/%a/X}"'],
		{
			fr: '`//` remplace toutes les occurrences ; `/` s’arrêterait à la première et `/#` exigerait le début du mot.',
			en: '`//` replaces every match; `/` would stop at the first one and `/#` would require the start of the word.'
		},
		"printf '%s\\n' \"${1//a/X}\""
	)
];
