import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Joindre les arguments', en: 'Join the arguments' },
		signature: 'join_args() {',
		prompt: {
			fr: 'Affiche les arguments reçus joints par une virgule, sans casser les espaces internes.',
			en: 'Print the arguments joined by a comma, without breaking the spaces inside them.'
		},
		examples: [
			['join_args "a b" c', 'a b,c'],
			['join_args ""', '']
		],
		solution: 'local IFS=,\nprintf \'%s\\n\' "$*"',
		hints: [
			{
				fr: 'Un seul affichage doit produire une seule ligne, les arguments réunis par une virgule.',
				en: 'A single print must yield a single line, with the arguments joined by a comma.'
			},
			{
				fr: '`IFS=,` déclaré en `local`, puis `"$*"`, qui joint les arguments.',
				en: '`IFS=,` declared `local`, then `"$*"`, which joins the arguments.'
			}
		],
		why: {
			fr: '`"$*"` joint les arguments avec le premier caractère de `IFS` ; `"$@"` les garde séparés et `printf` en imprimerait un par ligne.',
			en: '`"$*"` joins the arguments with the first character of `IFS`; `"$@"` keeps them apart and `printf` would print one per line.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Compter les arguments', en: 'Count the arguments' },
		signature: 'count_args() {',
		prompt: {
			fr: 'Affiche le nombre d’arguments reçus.',
			en: 'Print how many arguments were received.'
		},
		examples: [
			['count_args a b c', '3'],
			['count_args', '0']
		],
		solution: 'printf \'%s\\n\' "$#"',
		hints: [
			{
				fr: 'Le nombre d’arguments est déjà dans une variable du shell, inutile de les parcourir.',
				en: 'The argument count is already in a shell variable, no need to loop over them.'
			},
			{
				fr: '`$#` la donne, et `printf` l’affiche sans `echo`.',
				en: '`$#` gives it, and `printf` prints it without `echo`.'
			}
		],
		why: {
			fr: '`$#` est le nombre de paramètres positionnels ; `"$@"` afficherait les arguments eux-mêmes, un par ligne.',
			en: '`$#` is the number of positional parameters; `"$@"` would print the arguments themselves, one per line.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Refuser une valeur vide', en: 'Reject an empty value' },
		signature: 'check() {',
		prompt: {
			fr: 'Affiche `ok` si l’argument est non vide, échoue avec le statut 1 sinon.',
			en: 'Print `ok` when the argument is not empty, fail with status 1 otherwise.'
		},
		examples: [
			['check x', 'ok'],
			['check ""', '']
		],
		solution: 'local value=$1\n[ -n "$value" ] || return 1\nprintf \'ok\\n\'',
		hints: [
			{
				fr: 'Une valeur vide arrête la fonction avec un statut d’échec, sans arrêter le script.',
				en: 'An empty value stops the function with a failing status, without stopping the script.'
			},
			{
				fr: '`return 1` après un test `-n`, avec la valeur capturée dans un `local`.',
				en: '`return 1` after an `-n` test, with the value captured in a `local`.'
			}
		],
		why: {
			fr: '`return 1` sort de la fonction avec un statut, sans tuer le script ; `exit 1` tuerait tout.',
			en: '`return 1` leaves the function with a status without killing the script; `exit 1` would kill everything.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Somme récursive', en: 'Recursive sum' },
		signature: 'sum_to() {',
		prompt: {
			fr: 'Additionne les entiers de 0 à n par récursion.',
			en: 'Add the integers from 0 to n, recursively.'
		},
		examples: [
			['sum_to 4', '10'],
			['sum_to 0', '0']
		],
		solution:
			'local n=$1\nif [ "$n" -le 0 ]; then\nprintf \'%s\\n\' 0\nreturn\nfi\nprintf \'%s\\n\' "$((n + $(sum_to $((n - 1)))))"',
		hints: [
			{
				fr: 'La fonction s’appelle elle-même sur `n - 1` et s’arrête à zéro, chaque appel gardant son propre `n`.',
				en: 'The function calls itself on `n - 1` and stops at zero, each call keeping its own `n`.'
			},
			{
				fr: '`local` pour le paramètre, l’appel capturé par `$( )` et l’addition en `$(( ))`.',
				en: '`local` for the parameter, the call captured with `$( )` and the addition in `$(( ))`.'
			}
		],
		why: {
			fr: '`local n` est ce qui rend la récursion juste : sans lui, chaque appel écrase le `n` de l’appelant.',
			en: '`local n` is what makes the recursion correct: without it, every call overwrites the caller’s `n`.'
		}
	})
];
