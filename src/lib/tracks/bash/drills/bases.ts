import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Un argument par ligne', en: 'One argument per line' },
		'each_line() {',
		{ fr: 'Affiche chaque argument sur sa propre ligne.', en: 'Print each argument on its own line.' },
		[
			['each_line a b', 'a\nb'],
			['each_line "a b"', 'a b']
		],
		['printf', "'%s\\n'", '"$@"'],
		["'%s '", '"$*"', '$@'],
		{
			fr: '`"$@"` passe chaque argument comme un mot entier : `$@` nu le découperait et `"$*"` en ferait un seul.',
			en: '`"$@"` passes each argument as one whole word: bare `$@` would split it and `"$*"` would merge them.'
		},
		"printf '%s\\n' \"$@\""
	),
	d(
		'facile',
		{ fr: 'Dire quand même', en: 'Say it anyway' },
		'say() {',
		{
			fr: 'Affiche l’argument, même quand il ressemble à une option.',
			en: 'Print the argument, even when it looks like an option.'
		},
		[
			['say hi', 'hi'],
			['say -n', '-n']
		],
		['printf', "'%s\\n'", '"$1"'],
		['echo', '$1', "'%s'"],
		{
			fr: '`echo` avale un `-n` en tête d’arguments ; `printf` affiche le texte tel quel.',
			en: '`echo` swallows a leading `-n`; `printf` prints the text as it is.'
		},
		"printf '%s\\n' \"$1\""
	),
	d(
		'moyen',
		{ fr: 'Annoncer si non vide', en: 'Announce when non-empty' },
		'announce() {',
		{
			fr: 'Affiche `ok` seulement si l’argument est non vide.',
			en: 'Print `ok` only when the argument is non-empty.'
		},
		[
			['announce x', 'ok'],
			['announce ""', '']
		],
		['[', '-n', '"$1"', ']', '&&', 'printf', "'ok\\n'"],
		['-z', '||', 'echo'],
		{
			fr: '`&&` n’exécute la suite que sur un statut 0 : `||` inverserait la condition, et un `-z` aussi.',
			en: '`&&` only runs the rest on status 0: `||` would invert the condition, and so would `-z`.'
		},
		'[ -n "$1" ] && printf \'ok\\n\''
	),
	d(
		'difficile',
		{ fr: 'Supprimer un nom qui commence par un tiret', en: 'Delete a name that starts with a dash' },
		'drop_file() {',
		{
			fr: 'Supprime le fichier nommé dans `$1`, même quand le nom commence par `-`.',
			en: 'Remove the file named in `$1`, even when the name starts with `-`.'
		},
		[
			['touch ./a && drop_file ./a && echo gone', 'gone'],
			['touch ./-x && drop_file -x && echo gone', 'gone']
		],
		['rm', '--', '"$1"'],
		['-f', '"$@"', '--force'],
		{
			fr: 'Sans `--`, `rm` lit `-x` comme une option et refuse de supprimer le fichier.',
			en: 'Without `--`, `rm` reads `-x` as an option and refuses to delete the file.'
		},
		'rm -- "$1"'
	)
];
