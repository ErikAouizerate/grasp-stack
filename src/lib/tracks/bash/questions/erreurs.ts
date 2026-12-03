import type { QuestionSeed } from '../../../types.ts';
import { q } from './helpers.ts';

export const questions: QuestionSeed[] = [
	q(
		'facile',
		{ fr: '`if false; then :; fi; echo $?` affiche quoi ?', en: '`if false; then :; fi; echo $?` prints what?' },
		['`0`', '`1`', '`2`', { fr: 'Rien : `$?` est vide', en: 'Nothing: `$?` is empty' }],
		0,
		{
			fr: 'Un `if` dont aucune branche ne s’exécute réussit : son statut est 0, ce qui efface l’échec du `false`.',
			en: 'An `if` where no branch runs succeeds: its status is 0, which wipes out the `false` failure.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Sous `set -e`, que fait `if grep -q motif fichier; then` quand `grep` échoue ?',
			en: 'Under `set -e`, what does `if grep -q pattern file; then` do when `grep` fails?'
		},
		[
			{
				fr: 'Rien : `set -e` ne s’applique pas dans la condition d’un `if`',
				en: 'Nothing: `set -e` does not apply to an `if` condition'
			},
			{ fr: 'Le script s’arrête net', en: 'The script stops dead' },
			{ fr: 'Le script s’arrête si `grep` renvoie 2', en: 'The script stops when `grep` returns 2' },
			{ fr: '`grep` est relancé une fois', en: '`grep` is run once more' }
		],
		0,
		{
			fr: 'La condition d’un `if` est une commande « en test » : `errexit` l’ignore, sinon aucun `if` ne pourrait tester un échec.',
			en: 'An `if` condition is a command "under test": `errexit` ignores it, or no `if` could ever test a failure.'
		}
	),
	q(
		'facile',
		{
			fr: '`grep -q motif /nope 2>/dev/null; echo $?` : qu’affiche la seconde commande ?',
			en: '`grep -q pattern /nope 2>/dev/null; echo $?`: what does the second command print?'
		},
		[
			{
				fr: 'Un statut non nul : la redirection cache le message, pas l’échec',
				en: 'A non-zero status: the redirection hides the message, not the failure'
			},
			{ fr: '`0` : l’erreur a été redirigée', en: '`0`: the error was redirected' },
			{ fr: '`1` : `grep` n’a rien trouvé', en: '`1`: `grep` found nothing' },
			{
				fr: 'Rien : `$?` n’existe plus après une redirection',
				en: 'Nothing: `$?` no longer exists after a redirection'
			}
		],
		0,
		{
			fr: '`2>/dev/null` ne touche que le flux d’erreur ; le code de retour reste celui de `grep`.',
			en: '`2>/dev/null` only touches the error stream; the exit code is still `grep`’s.'
		}
	),
	q(
		'facile',
		{
			fr: 'Dans une fonction, quelle commande arrête **seulement** la fonction ?',
			en: 'Inside a function, which command stops **only** the function?'
		},
		['`return 1`', '`exit 1`', '`break 1`', '`continue 1`'],
		0,
		{
			fr: '`exit` ferme le shell courant, donc tout le script ; `break` et `continue` ne parlent qu’aux boucles.',
			en: '`exit` closes the current shell, hence the whole script; `break` and `continue` only talk to loops.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Sous `set -u`, un script appelé sans argument qui fait `echo "$1"` : que se passe-t-il ?',
			en: 'Under `set -u`, a script called with no argument that runs `echo "$1"`: what happens?'
		},
		[
			{ fr: 'Il s’arrête sur `unbound variable`', en: 'It aborts on `unbound variable`' },
			{ fr: 'Il affiche une ligne vide', en: 'It prints an empty line' },
			{ fr: 'Il affiche `0`', en: 'It prints `0`' },
			{ fr: 'Il continue, avec `$1` à `null`', en: 'It continues, with `$1` set to `null`' }
		],
		0,
		{
			fr: '`set -u` refuse toute variable non définie, `$1` compris ; `${1:-}` est la façon d’accepter l’absence.',
			en: '`set -u` rejects any undefined variable, `$1` included; `${1:-}` is how you accept the absence.'
		}
	),
	q(
		'moyen',
		{ fr: '`set -o pipefail; false | true; echo $?` affiche quoi ?', en: '`set -o pipefail; false | true; echo $?` prints what?' },
		['`1`', '`0`', '`2`', { fr: '`1` seulement si `set -e` est actif', en: '`1` only when `set -e` is on' }],
		0,
		{
			fr: 'Sans `pipefail`, le statut d’un pipeline est celui de la dernière commande ; avec, c’est celui de la dernière qui a échoué.',
			en: 'Without `pipefail`, a pipeline’s status is the last command’s; with it, the status is that of the last command that failed.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`set -e; f() { local x=$(false); echo encore; }; f; echo fin`. Qu’affiche ce script ?',
			en: '`set -e; f() { local x=$(false); echo encore; }; f; echo fin`. What does this script print?'
		},
		[
			{ fr: '`encore` puis `fin`', en: '`encore` then `fin`' },
			{ fr: 'Rien : le script s’arrête sur `false`', en: 'Nothing: the script stops on `false`' },
			{ fr: '`fin` seulement', en: '`fin` only' },
			{
				fr: '`encore` puis une erreur `unbound variable`',
				en: '`encore` then an `unbound variable` error'
			}
		],
		0,
		{
			fr: '`local` renvoie son propre statut, 0 : l’échec de la substitution est avalé et `set -e` ne voit rien.',
			en: '`local` returns its own status, 0: the substitution failure is swallowed and `set -e` sees nothing.'
		}
	),
	q(
		'moyen',
		{
			fr: '`set -e; cd /nope && tar xf app.tar; rm -rf build`. Que fait ce script ?',
			en: '`set -e; cd /nope && tar xf app.tar; rm -rf build`. What does this script do?'
		},
		[
			{
				fr: 'Il saute le `tar`, puis `rm -rf build` s’exécute là où on est',
				en: 'It skips `tar`, then `rm -rf build` runs wherever we already are'
			},
			{ fr: 'Il s’arrête au `cd` : `set -e`', en: 'It stops at `cd`: `set -e`' },
			{ fr: 'Il exécute `tar` dans `/`', en: 'It runs `tar` in `/`' },
			{
				fr: 'Il n’exécute rien : `set -e` annule la ligne entière',
				en: 'It runs nothing: `set -e` cancels the whole line'
			}
		],
		0,
		{
			fr: 'Un `cd` dans une liste `&&` n’est pas la dernière commande : `errexit` l’ignore et la suite repart du répertoire courant.',
			en: 'A `cd` inside an `&&` list is not the last command: `errexit` ignores it and the rest resumes from the current directory.'
		}
	),
	q(
		'moyen',
		{
			fr: '`trap "rm -rf $tmp" EXIT` posé **avant** `tmp=$(mktemp -d)` : qu’efface le trap ?',
			en: '`trap "rm -rf $tmp" EXIT` set **before** `tmp=$(mktemp -d)`: what does the trap delete?'
		},
		[
			{
				fr: 'Rien : `$tmp` est développé à la pose du trap, quand il est encore vide',
				en: 'Nothing: `$tmp` is expanded when the trap is set, while it is still empty'
			},
			{ fr: 'Le répertoire temporaire, à la sortie', en: 'The temporary directory, on exit' },
			{ fr: 'Le répertoire courant', en: 'The current directory' },
			{ fr: '`/tmp` tout entier', en: 'The whole of `/tmp`' }
		],
		0,
		{
			fr: 'Les guillemets doubles développent `$tmp` tout de suite ; `trap \'rm -rf "$tmp"\' EXIT` lit la variable au moment où le trap se déclenche.',
			en: 'Double quotes expand `$tmp` right away; `trap \'rm -rf "$tmp"\' EXIT` reads the variable when the trap fires.'
		}
	),
	q(
		'moyen',
		{
			fr: '`set -e; grep -q motif /nope || true; echo "fin $?"`. Qu’affiche ce script ?',
			en: '`set -e; grep -q pattern /nope || true; echo "fin $?"`. What does this script print?'
		},
		[
			{
				fr: '`fin 0`, avec le message de `grep` sur la sortie d’erreur',
				en: '`fin 0`, with `grep`’s message on the error stream'
			},
			{ fr: '`fin 2`', en: '`fin 2`' },
			{ fr: 'Rien : `set -e` arrête le script', en: 'Nothing: `set -e` stops the script' },
			{ fr: '`fin 0`, et le message est masqué', en: '`fin 0`, and the message is hidden' }
		],
		0,
		{
			fr: '`|| true` rend la liste réussie, donc `$?` vaut 0 : le statut de `grep` est perdu, mais son message reste affiché.',
			en: '`|| true` makes the list succeed, so `$?` is 0: `grep`’s status is lost, but its message is still printed.'
		}
	),
	q(
		'difficile',
		{
			fr: '`set -e; f() { false; echo dedans; }; if f; then echo ok; fi`. Qu’affiche ce script ?',
			en: '`set -e; f() { false; echo dedans; }; if f; then echo ok; fi`. What does this script print?'
		},
		[
			{ fr: '`dedans` puis `ok`', en: '`dedans` then `ok`' },
			{ fr: 'Rien : `set -e` arrête tout sur `false`', en: 'Nothing: `set -e` stops everything on `false`' },
			{ fr: '`dedans` seulement', en: '`dedans` only' },
			{ fr: '`ok` seulement', en: '`ok` only' }
		],
		0,
		{
			fr: 'Une fonction appelée dans une condition hérite de l’exception : `errexit` est désactivé dans tout son corps, pas seulement sur la ligne d’appel.',
			en: 'A function called in a condition inherits the exception: `errexit` is off in its whole body, not just on the calling line.'
		}
	),
	q(
		'difficile',
		{
			fr: '`trap "echo err" ERR; if false; then :; fi; echo fin`. Qu’affiche ce script ?',
			en: '`trap "echo err" ERR; if false; then :; fi; echo fin`. What does this script print?'
		},
		[
			'`fin`',
			{ fr: '`err` puis `fin`', en: '`err` then `fin`' },
			{ fr: '`err` seulement', en: '`err` only' },
			{ fr: '`err` puis `fin`, puis une erreur', en: '`err` then `fin`, then an error' }
		],
		0,
		{
			fr: '`ERR` suit les règles de `set -e` : la condition d’un `if` en est exemptée, donc le trap ne se déclenche pas.',
			en: '`ERR` follows the rules of `set -e`: an `if` condition is exempt, so the trap never fires.'
		},
		{ mono: true }
	)
];
