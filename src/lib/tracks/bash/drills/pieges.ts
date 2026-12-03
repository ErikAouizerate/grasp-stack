import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Un argument, un mot', en: 'One argument, one word' },
		'print_each() {',
		{
			fr: 'Affiche chaque argument entre crochets, un par ligne.',
			en: 'Print each argument between brackets, one per line.'
		},
		[
			['print_each "a b" c', '[a b]\n[c]'],
			['print_each ""', '[]']
		],
		[
			'local',
			'item',
			'\n',
			'for',
			'item',
			'in',
			'"$@"',
			';',
			'do',
			'\n',
			'printf',
			"'[%s]\\n'",
			'"$item"',
			'\n',
			'done'
		],
		['$@', '$*', '"$*"'],
		{
			fr: '`"$@"` donne un mot par argument ; `$@` sans guillemets redécoupe `a b` en deux et fait apparaître un `[a]` de trop.',
			en: '`"$@"` yields one word per argument; unquoted `$@` splits `a b` in two and adds a spurious `[a]`.'
		},
		'local item\nfor item in "$@"; do\nprintf \'[%s]\\n\' "$item"\ndone'
	),
	d(
		'facile',
		{ fr: 'Valeur par défaut', en: 'Default value' },
		'label_of() {',
		{
			fr: 'Affiche l’argument, ou `anonymous` quand il est vide.',
			en: 'Print the argument, or `anonymous` when it is empty.'
		},
		[
			['label_of alice', 'alice'],
			['label_of ""', 'anonymous']
		],
		['printf', "'%s\\n'", '"${1:-anonymous}"'],
		['"${1-anonymous}"', '"$1"', '"${1:=anonymous}"'],
		{
			fr: '`:-` couvre l’absence ET la chaîne vide, `-` seulement l’absence : avec `-`, `label_of ""` affiche une ligne vide.',
			en: '`:-` covers both unset and empty, `-` only unset: with `-`, `label_of ""` prints an empty line.'
		},
		"printf '%s\\n' \"${1:-anonymous}\""
	),
	d(
		'moyen',
		{ fr: 'Premier champ d’une ligne', en: 'First field of a line' },
		'first_field() {',
		{
			fr: 'Lit une ligne sur stdin et affiche ce qu’il y a avant le premier `:`.',
			en: 'Read one line on stdin and print what comes before the first `:`.'
		},
		[
			['printf "a:b\\n" | first_field', 'a'],
			['printf ":x\\n" | first_field', '']
		],
		[
			'local',
			'line',
			'\n',
			'IFS=',
			'read',
			'-r',
			'line',
			'\n',
			'printf',
			"'%s\\n'",
			'"${line%%:*}"'
		],
		['-n', '"${line%:*}"', '"${line#*:}"'],
		{
			fr: '`-r` garde les barres obliques, et `%` coupe la plus courte fin alors que `%%` enlève tout depuis le premier `:`.',
			en: '`-r` keeps backslashes, and `%` cuts the shortest suffix while `%%` removes everything from the first `:`.'
		},
		"local line\nIFS= read -r line\nprintf '%s\\n' \"${line%%:*}\""
	),
	d(
		'difficile',
		{ fr: 'Compter sans sous-shell', en: 'Count without a subshell' },
		'count_output() {',
		{
			fr: 'Compte les lignes écrites par la commande passée en arguments.',
			en: 'Count the lines the command in the arguments writes.'
		},
		[
			['count_output printf "a\\nb\\n"', '2'],
			['count_output true', '0']
		],
		[
			'local',
			'n=0',
			'line',
			'\n',
			'while',
			'IFS=',
			'read',
			'-r',
			'line',
			';',
			'do',
			'\n',
			'n=$((n + 1))',
			'\n',
			'done',
			'<',
			'<("$@")',
			'\n',
			'printf',
			"'%s\\n'",
			'"$n"'
		],
		['|', '>', '<(', '$@'],
		{
			fr: '`< <(cmd)` branche la sortie sans pipe : avec `"$@" | while`, la boucle tournerait dans un sous-shell et `n` resterait à 0.',
			en: '`< <(cmd)` feeds the output without a pipe: with `"$@" | while`, the loop would run in a subshell and `n` would stay 0.'
		},
		"local n=0 line\nwhile IFS= read -r line; do\nn=$((n + 1))\ndone < <(\"$@\")\nprintf '%s\\n' \"$n\""
	)
];
