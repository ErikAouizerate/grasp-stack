import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Joindre les arguments', en: 'Join the arguments' },
		'join_args() {',
		{
			fr: 'Affiche les arguments reçus joints par une virgule, sans casser les espaces internes.',
			en: 'Print the arguments joined by a comma, without breaking the spaces inside them.'
		},
		[
			['join_args "a b" c', 'a b,c'],
			['join_args ""', '']
		],
		['local', 'IFS=,', '\n', 'printf', "'%s\\n'", '"$*"'],
		['"$@"', '$*', '"$1"'],
		{
			fr: '`"$*"` joint les arguments avec le premier caractère de `IFS` ; `"$@"` les garde séparés et `printf` en imprimerait un par ligne.',
			en: '`"$*"` joins the arguments with the first character of `IFS`; `"$@"` keeps them apart and `printf` would print one per line.'
		},
		"local IFS=,\nprintf '%s\\n' \"$*\""
	),
	d(
		'facile',
		{ fr: 'Compter les arguments', en: 'Count the arguments' },
		'count_args() {',
		{
			fr: 'Affiche le nombre d’arguments reçus.',
			en: 'Print how many arguments were received.'
		},
		[
			['count_args a b c', '3'],
			['count_args', '0']
		],
		['printf', "'%s\\n'", '"$#"'],
		['"$*"', '"$@"', '"$1"'],
		{
			fr: '`$#` est le nombre de paramètres positionnels ; `"$@"` afficherait les arguments eux-mêmes, un par ligne.',
			en: '`$#` is the number of positional parameters; `"$@"` would print the arguments themselves, one per line.'
		},
		"printf '%s\\n' \"$#\""
	),
	d(
		'moyen',
		{ fr: 'Refuser une valeur vide', en: 'Reject an empty value' },
		'check() {',
		{
			fr: 'Affiche `ok` si l’argument est non vide, échoue avec le statut 1 sinon.',
			en: 'Print `ok` when the argument is not empty, fail with status 1 otherwise.'
		},
		[
			['check x', 'ok'],
			['check ""', '']
		],
		[
			'local',
			'value=$1',
			'\n',
			'[',
			'-n',
			'"$value"',
			']',
			'||',
			'return',
			'1',
			'\n',
			'printf',
			"'ok\\n'"
		],
		['-z', '&&', 'exit 1', '"$1"'],
		{
			fr: '`return 1` sort de la fonction avec un statut, sans tuer le script ; `exit 1` tuerait tout.',
			en: '`return 1` leaves the function with a status without killing the script; `exit 1` would kill everything.'
		},
		"local value=$1\n[ -n \"$value\" ] || return 1\nprintf 'ok\\n'"
	),
	d(
		'difficile',
		{ fr: 'Somme récursive', en: 'Recursive sum' },
		'sum_to() {',
		{
			fr: 'Additionne les entiers de 0 à n par récursion.',
			en: 'Add the integers from 0 to n, recursively.'
		},
		[
			['sum_to 4', '10'],
			['sum_to 0', '0']
		],
		[
			'local',
			'n=$1',
			'\n',
			'if',
			'[',
			'"$n"',
			'-le',
			'0',
			']',
			';',
			'then',
			'\n',
			'printf',
			"'%s\\n'",
			'0',
			'\n',
			'return',
			'\n',
			'fi',
			'\n',
			'printf',
			"'%s\\n'",
			'"$((n + $(sum_to $((n - 1)))))"'
		],
		['n=$1', '-lt', '$(sum_to n)'],
		{
			fr: '`local n` est ce qui rend la récursion juste : sans lui, chaque appel écrase le `n` de l’appelant.',
			en: '`local n` is what makes the recursion correct: without it, every call overwrites the caller’s `n`.'
		},
		"local n=$1\nif [ \"$n\" -le 0 ]; then\nprintf '%s\\n' 0\nreturn\nfi\nprintf '%s\\n' \"$((n + $(sum_to $((n - 1)))))\""
	)
];
