import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Un argument, un mot', en: 'One argument, one word' },
		signature: 'print_each() {',
		prompt: {
			fr: 'Affiche chaque argument entre crochets, un par ligne.',
			en: 'Print each argument between brackets, one per line.'
		},
		examples: [
			['print_each "a b" c', '[a b]\n[c]'],
			['print_each ""', '[]']
		],
		solution: 'local item\nfor item in "$@"; do\nprintf \'[%s]\\n\' "$item"\ndone',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`"$@"` donne un mot par argument ; `$@` sans guillemets redécoupe `a b` en deux et fait apparaître un `[a]` de trop.',
			en: '`"$@"` yields one word per argument; unquoted `$@` splits `a b` in two and adds a spurious `[a]`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Valeur par défaut', en: 'Default value' },
		signature: 'label_of() {',
		prompt: {
			fr: 'Affiche l’argument, ou `anonymous` quand il est vide.',
			en: 'Print the argument, or `anonymous` when it is empty.'
		},
		examples: [
			['label_of alice', 'alice'],
			['label_of ""', 'anonymous']
		],
		solution: 'printf \'%s\\n\' "${1:-anonymous}"',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`:-` couvre l’absence ET la chaîne vide, `-` seulement l’absence : avec `-`, `label_of ""` affiche une ligne vide.',
			en: '`:-` covers both unset and empty, `-` only unset: with `-`, `label_of ""` prints an empty line.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Premier champ d’une ligne', en: 'First field of a line' },
		signature: 'first_field() {',
		prompt: {
			fr: 'Lit une ligne sur stdin et affiche ce qu’il y a avant le premier `:`.',
			en: 'Read one line on stdin and print what comes before the first `:`.'
		},
		examples: [
			['printf "a:b\\n" | first_field', 'a'],
			['printf ":x\\n" | first_field', '']
		],
		solution: 'local line\nIFS= read -r line\nprintf \'%s\\n\' "${line%%:*}"',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`-r` garde les barres obliques, et `%` coupe la plus courte fin alors que `%%` enlève tout depuis le premier `:`.',
			en: '`-r` keeps backslashes, and `%` cuts the shortest suffix while `%%` removes everything from the first `:`.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Compter sans sous-shell', en: 'Count without a subshell' },
		signature: 'count_output() {',
		prompt: {
			fr: 'Compte les lignes écrites par la commande passée en arguments.',
			en: 'Count the lines the command in the arguments writes.'
		},
		examples: [
			['count_output printf "a\\nb\\n"', '2'],
			['count_output true', '0']
		],
		solution:
			'local n=0 line\nwhile IFS= read -r line; do\nn=$((n + 1))\ndone < <("$@")\nprintf \'%s\\n\' "$n"',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`< <(cmd)` branche la sortie sans pipe : avec `"$@" | while`, la boucle tournerait dans un sous-shell et `n` resterait à 0.',
			en: '`< <(cmd)` feeds the output without a pipe: with `"$@" | while`, the loop would run in a subshell and `n` would stay 0.'
		}
	})
];
