import type { DrillSeed } from '../../../types.ts';
import { d } from './helpers.ts';

export const drills: DrillSeed[] = [
	d(
		'facile',
		{ fr: 'Chaîne vide', en: 'Empty string' },
		'is_empty() {',
		{ fr: 'Affiche `empty` si `$1` est vide, `filled` sinon.', en: 'Print `empty` when `$1` is empty, `filled` otherwise.' },
		[
			['is_empty ""', 'empty'],
			['is_empty x', 'filled']
		],
		['if', '[', '-z', '"$1"', ']', ';', 'then', '\n', 'printf', "'empty\\n'", '\n', 'else', '\n', 'printf', "'filled\\n'", '\n', 'fi'],
		['-n', '-e', '-s'],
		{
			fr: '`"$1"` est cité : le test reçoit toujours exactement deux arguments, même quand la valeur est vide.',
			en: '`"$1"` is quoted: the test always receives exactly two arguments, even when the value is empty.'
		},
		'if [ -z "$1" ]; then\nprintf \'empty\\n\'\nelse\nprintf \'filled\\n\'\nfi'
	),
	d(
		'facile',
		{ fr: 'Maximum de deux entiers', en: 'Larger of two integers' },
		'max2() {',
		{ fr: 'Affiche le plus grand des deux entiers reçus.', en: 'Print the larger of the two integers received.' },
		[
			['max2 3 9', '9'],
			['max2 7 7', '7']
		],
		['if', '[', '"$1"', '-gt', '"$2"', ']', ';', 'then', '\n', 'printf', "'%s\\n'", '"$1"', '\n', 'else', '\n', 'printf', "'%s\\n'", '"$2"', '\n', 'fi'],
		['-lt', '>', '-eq'],
		{
			fr: '`-gt` compare deux entiers ; `>` serait une redirection dans `[ ]` et `-lt` inverse le résultat.',
			en: '`-gt` compares two integers; `>` would be a redirection inside `[ ]`, and `-lt` inverts the result.'
		},
		'if [ "$1" -gt "$2" ]; then\nprintf \'%s\\n\' "$1"\nelse\nprintf \'%s\\n\' "$2"\nfi'
	),
	d(
		'moyen',
		{ fr: 'Signe d’un entier', en: 'Sign of an integer' },
		'sign() {',
		{ fr: 'Affiche `pos`, `neg` ou `zero` selon le signe de `$1`.', en: 'Print `pos`, `neg` or `zero` depending on the sign of `$1`.' },
		[
			['sign -3', 'neg'],
			['sign 0', 'zero']
		],
		[
			'if',
			'[',
			'"$1"',
			'-gt',
			'0',
			']',
			';',
			'then',
			'\n',
			'printf',
			"'pos\\n'",
			'\n',
			'elif',
			'[',
			'"$1"',
			'-lt',
			'0',
			']',
			';',
			'then',
			'\n',
			'printf',
			"'neg\\n'",
			'\n',
			'else',
			'\n',
			'printf',
			"'zero\\n'",
			'\n',
			'fi'
		],
		['-ge', '-le', '-eq'],
		{
			fr: '`-lt 0` garde le cas négatif : `-le` avalerait le zéro et `else` ne verrait que le positif.',
			en: '`-lt 0` keeps the negative case: `-le` would swallow zero, and `else` would only see positives.'
		},
		'if [ "$1" -gt 0 ]; then\nprintf \'pos\\n\'\nelif [ "$1" -lt 0 ]; then\nprintf \'neg\\n\'\nelse\nprintf \'zero\\n\'\nfi'
	),
	d(
		'difficile',
		{ fr: 'Classer des arguments', en: 'Classify arguments' },
		'classify() {',
		{
			fr: 'Pour chaque argument, affiche `num` s’il ne contient que des chiffres, `word` sinon.',
			en: 'For each argument, print `num` when it holds only digits, `word` otherwise.'
		},
		[
			['classify 12 abc', 'num\nword'],
			['classify -5', 'word']
		],
		[
			'for',
			'arg',
			'in',
			'"$@"',
			';',
			'do',
			'\n',
			'if',
			'[[',
			'$arg',
			'=~',
			'^[0-9]+$',
			']]',
			';',
			'then',
			'\n',
			'printf',
			"'num\\n'",
			'\n',
			'else',
			'\n',
			'printf',
			"'word\\n'",
			'\n',
			'fi',
			'\n',
			'done'
		],
		['==', '^[0-9]', '"^[0-9]+$"'],
		{
			fr: '`=~` prend une regex non citée : entre guillemets, `^[0-9]+$` devient une chaîne littérale et `-5` aussi serait un mot.',
			en: '`=~` takes an unquoted regex: quoted, `^[0-9]+$` becomes a literal string, so `-5` is a word either way.'
		},
		'for arg in "$@"; do\nif [[ $arg =~ ^[0-9]+$ ]]; then\nprintf \'num\\n\'\nelse\nprintf \'word\\n\'\nfi\ndone'
	)
];
