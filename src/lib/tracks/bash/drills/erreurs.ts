import type { DrillSeed } from '../../../types.ts';
import { d } from './helpers.ts';

export const drills: DrillSeed[] = [
	d({
		level: 'facile',
		title: { fr: 'Argument absent', en: 'Missing argument' },
		signature: 'defaulted() {',
		prompt: {
			fr: 'Affiche `$1`, ou `none` quand il manque — sans provoquer d’erreur `unbound variable`.',
			en: 'Print `$1`, or `none` when it is missing — without raising an `unbound variable` error.'
		},
		examples: [
			['defaulted ok', 'ok'],
			['defaulted', 'none']
		],
		solution: 'printf \'%s\\n\' "${1:-none}"',
		hints: [
			{
				fr: 'L’argument peut manquer tout à fait : la fonction ne doit ni échouer ni afficher une ligne vide.',
				en: 'The argument may be missing entirely: the function must neither fail nor print a blank line.'
			},
			{
				fr: 'L’expansion `${1:-none}` couvre l’absence et la chaîne vide.',
				en: 'The `${1:-none}` expansion covers both absence and the empty string.'
			}
		],
		why: {
			fr: '`${1:-none}` remplace l’absence **et** le vide ; `$1` seul ferait échouer la fonction sous `set -u`.',
			en: '`${1:-none}` covers both absence **and** emptiness; bare `$1` would make the function fail under `set -u`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Statut d’une commande', en: 'Status of a command' },
		signature: 'status_of() {',
		prompt: {
			fr: 'Exécute la commande passée en arguments, en silence, et affiche son code de retour.',
			en: 'Run the command given as arguments, silently, and print its exit code.'
		},
		examples: [
			['status_of true', '0'],
			["status_of bash -c 'exit 3'", '3']
		],
		solution: '"$@" >/dev/null 2>&1\nprintf \'%s\\n\' "$?"',
		hints: [
			{
				fr: 'Le code de retour se lit juste après l’appel, avant que quoi que ce soit d’autre ne tourne.',
				en: 'The exit code is read right after the call, before anything else runs.'
			},
			{
				fr: '`"$@"` rendu muet par `>/dev/null 2>&1`, puis `$?` passé à `printf`.',
				en: '`"$@"` silenced with `>/dev/null 2>&1`, then `$?` handed to `printf`.'
			}
		],
		why: {
			fr: 'Le statut se lit **juste après** la commande : `"$@"` sans guillemets casserait les arguments contenant des espaces.',
			en: 'The status must be read **right after** the command: unquoted `"$@"` would break arguments containing spaces.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Division gardée', en: 'Guarded division' },
		signature: 'safe_div() {',
		prompt: {
			fr: 'Affiche le quotient entier de `$1` par `$2`, ou `error` et un statut d’échec si `$2` vaut 0.',
			en: 'Print the integer quotient of `$1` by `$2`, or `error` and a failing status when `$2` is 0.'
		},
		examples: [
			['safe_div 10 2', '5'],
			['safe_div 1 0', 'error']
		],
		solution:
			'if [ "$2" -eq 0 ]; then\nprintf \'error\\n\'\nreturn 1\nfi\nprintf \'%s\\n\' "$(( $1 / $2 ))"',
		hints: [
			{
				fr: 'Le diviseur nul est un cas à part : il écrit `error` et laisse un statut d’échec, sans arrêter le script.',
				en: 'Zero divisor is a separate case: it prints `error` and leaves a failing status, without stopping the script.'
			},
			{
				fr: 'Un test `-eq`, un `return 1`, et le quotient en `$(( ))`.',
				en: 'An `-eq` test, a `return 1`, and the quotient in `$(( ))`.'
			}
		],
		why: {
			fr: 'On garde avec `-eq` puis `return 1` : `exit` fermerait tout le script, pas seulement la fonction.',
			en: 'Guard with `-eq`, then `return 1`: `exit` would take the whole script down, not just the function.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Échec signalé', en: 'Reported failure' },
		signature: 'run_or_report() {',
		prompt: {
			fr: 'Exécute la commande en silence et affiche `ok` si elle réussit, `failed` sinon.',
			en: 'Run the command silently and print `ok` when it succeeds, `failed` otherwise.'
		},
		examples: [
			['run_or_report true', 'ok'],
			['run_or_report ls /nope', 'failed']
		],
		solution: "if ! \"$@\" 2>/dev/null; then\nprintf 'failed\\n'\nreturn 1\nfi\nprintf 'ok\\n'",
		hints: [
			{
				fr: 'Un seul affichage selon le statut de la commande, et son message d’erreur ne doit pas passer.',
				en: 'One single print depending on the command status, and its error message must not show.'
			},
			{
				fr: 'Le `!` devant `"$@"` dans un `if`, avec `2>/dev/null`.',
				en: 'The `!` in front of `"$@"` inside an `if`, with `2>/dev/null`.'
			}
		],
		why: {
			fr: '`2>/dev/null` cache le message mais pas le statut : c’est `!` qui renverse le test, pas la redirection.',
			en: '`2>/dev/null` hides the message, not the status: `!` is what reverses the test, not the redirection.'
		}
	})
];
