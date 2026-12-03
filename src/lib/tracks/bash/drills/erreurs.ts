import type { DrillSeed } from '../../../types.ts';
import { d } from './helpers.ts';

export const drills: DrillSeed[] = [
	d(
		'facile',
		{ fr: 'Argument absent', en: 'Missing argument' },
		'defaulted() {',
		{
			fr: 'Affiche `$1`, ou `none` quand il manque — sans provoquer d’erreur `unbound variable`.',
			en: 'Print `$1`, or `none` when it is missing — without raising an `unbound variable` error.'
		},
		[
			['defaulted ok', 'ok'],
			['defaulted', 'none']
		],
		['printf', "'%s\\n'", '"${1:-none}"'],
		['"$1"', '"${1}"', '"${1-none}"'],
		{
			fr: '`${1:-none}` remplace l’absence **et** le vide ; `$1` seul ferait échouer la fonction sous `set -u`.',
			en: '`${1:-none}` covers both absence **and** emptiness; bare `$1` would make the function fail under `set -u`.'
		},
		'printf \'%s\\n\' "${1:-none}"'
	),
	d(
		'facile',
		{ fr: 'Statut d’une commande', en: 'Status of a command' },
		'status_of() {',
		{
			fr: 'Exécute la commande passée en arguments, en silence, et affiche son code de retour.',
			en: 'Run the command given as arguments, silently, and print its exit code.'
		},
		[
			['status_of true', '0'],
			["status_of bash -c 'exit 3'", '3']
		],
		['"$@"', '>/dev/null', '2>&1', '\n', 'printf', "'%s\\n'", '"$?"'],
		['$@', '"$*"', '$?'],
		{
			fr: 'Le statut se lit **juste après** la commande : `"$@"` sans guillemets casserait les arguments contenant des espaces.',
			en: 'The status must be read **right after** the command: unquoted `"$@"` would break arguments containing spaces.'
		},
		'"$@" >/dev/null 2>&1\nprintf \'%s\\n\' "$?"'
	),
	d(
		'moyen',
		{ fr: 'Division gardée', en: 'Guarded division' },
		'safe_div() {',
		{
			fr: 'Affiche le quotient entier de `$1` par `$2`, ou `error` et un statut d’échec si `$2` vaut 0.',
			en: 'Print the integer quotient of `$1` by `$2`, or `error` and a failing status when `$2` is 0.'
		},
		[
			['safe_div 10 2', '5'],
			['safe_div 1 0', 'error']
		],
		[
			'if',
			'[',
			'"$2"',
			'-eq',
			'0',
			']',
			';',
			'then',
			'\n',
			'printf',
			"'error\\n'",
			'\n',
			'return',
			'1',
			'\n',
			'fi',
			'\n',
			'printf',
			"'%s\\n'",
			'"$(( $1 / $2 ))"'
		],
		['exit', '-ne', '-le', '$(( $2 / $1 ))'],
		{
			fr: 'On garde avec `-eq` puis `return 1` : `exit` fermerait tout le script, pas seulement la fonction.',
			en: 'Guard with `-eq`, then `return 1`: `exit` would take the whole script down, not just the function.'
		},
		'if [ "$2" -eq 0 ]; then\nprintf \'error\\n\'\nreturn 1\nfi\nprintf \'%s\\n\' "$(( $1 / $2 ))"'
	),
	d(
		'difficile',
		{ fr: 'Échec signalé', en: 'Reported failure' },
		'run_or_report() {',
		{
			fr: 'Exécute la commande en silence et affiche `ok` si elle réussit, `failed` sinon.',
			en: 'Run the command silently and print `ok` when it succeeds, `failed` otherwise.'
		},
		[
			['run_or_report true', 'ok'],
			['run_or_report ls /nope', 'failed']
		],
		['if', '!', '"$@"', '2>/dev/null', ';', 'then', '\n', 'printf', "'failed\\n'", '\n', 'return', '1', '\n', 'fi', '\n', 'printf', "'ok\\n'"],
		['&&', '2>&1', '$?'],
		{
			fr: '`2>/dev/null` cache le message mais pas le statut : c’est `!` qui renverse le test, pas la redirection.',
			en: '`2>/dev/null` hides the message, not the status: `!` is what reverses the test, not the redirection.'
		},
		'if ! "$@" 2>/dev/null; then\nprintf \'failed\\n\'\nreturn 1\nfi\nprintf \'ok\\n\''
	)
];
