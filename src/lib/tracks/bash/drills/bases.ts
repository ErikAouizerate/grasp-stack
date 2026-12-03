import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Un argument par ligne', en: 'One argument per line' },
		signature: 'each_line() {',
		prompt: {
			fr: 'Affiche chaque argument sur sa propre ligne.',
			en: 'Print each argument on its own line.'
		},
		examples: [
			['each_line a b', 'a\nb'],
			['each_line "a b"', 'a b']
		],
		solution: 'printf \'%s\\n\' "$@"',
		hints: [
			{
				fr: 'Un argument peut contenir des espaces : chaque argument sort entier, sur sa propre ligne.',
				en: 'An argument may hold spaces: each one comes out whole, on its own line.'
			},
			{
				fr: '`printf` avec un format unique, appliqué à `"$@"` cité.',
				en: '`printf` with a single format, applied to quoted `"$@"`.'
			}
		],
		why: {
			fr: '`"$@"` passe chaque argument comme un mot entier : `$@` nu le découperait et `"$*"` en ferait un seul.',
			en: '`"$@"` passes each argument as one whole word: bare `$@` would split it and `"$*"` would merge them.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Dire quand même', en: 'Say it anyway' },
		signature: 'say() {',
		prompt: {
			fr: 'Affiche l’argument, même quand il ressemble à une option.',
			en: 'Print the argument, even when it looks like an option.'
		},
		examples: [
			['say hi', 'hi'],
			['say -n', '-n']
		],
		solution: 'printf \'%s\\n\' "$1"',
		hints: [
			{
				fr: 'L’argument peut ressembler à une option : la sortie doit afficher `-n` tel quel, sans l’interpréter.',
				en: 'The argument may look like an option: the output must show `-n` as it is, untouched.'
			},
			{
				fr: '`printf` plutôt qu’`echo`, avec un format `%s` explicite.',
				en: '`printf` rather than `echo`, with an explicit `%s` format.'
			}
		],
		why: {
			fr: '`echo` avale un `-n` en tête d’arguments ; `printf` affiche le texte tel quel.',
			en: '`echo` swallows a leading `-n`; `printf` prints the text as it is.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Annoncer si non vide', en: 'Announce when non-empty' },
		signature: 'announce() {',
		prompt: {
			fr: 'Affiche `ok` seulement si l’argument est non vide.',
			en: 'Print `ok` only when the argument is non-empty.'
		},
		examples: [
			['announce x', 'ok'],
			['announce ""', '']
		],
		solution: '[ -n "$1" ] && printf \'ok\\n\'',
		hints: [
			{
				fr: 'Rien à afficher quand l’argument est vide : le test doit décider seul de la sortie.',
				en: 'Nothing to print when the argument is empty: the test alone decides the output.'
			},
			{
				fr: 'Un test `-n` entre `[ ]`, enchaîné à l’affichage par `&&`.',
				en: 'An `-n` test inside `[ ]`, chained to the print with `&&`.'
			}
		],
		why: {
			fr: '`&&` n’exécute la suite que sur un statut 0 : `||` inverserait la condition, et un `-z` aussi.',
			en: '`&&` only runs the rest on status 0: `||` would invert the condition, and so would `-z`.'
		}
	}),
	d({
		level: 'difficile',
		title: {
			fr: 'Supprimer un nom qui commence par un tiret',
			en: 'Delete a name that starts with a dash'
		},
		signature: 'drop_file() {',
		prompt: {
			fr: 'Supprime le fichier nommé dans `$1`, même quand le nom commence par `-`.',
			en: 'Remove the file named in `$1`, even when the name starts with `-`.'
		},
		examples: [
			['touch ./a && drop_file ./a && echo gone', 'gone'],
			['touch ./-x && drop_file -x && echo gone', 'gone']
		],
		solution: 'rm -- "$1"',
		hints: [
			{
				fr: 'Le nom vient d’un argument : un `-x` en tête ne doit pas être lu comme une option.',
				en: 'The name comes from an argument: a leading `-x` must not be read as an option.'
			},
			{
				fr: '`rm` accepte `--` pour clore ses options et lire le reste comme un chemin.',
				en: '`rm` accepts `--` to end its options and take the rest as paths.'
			}
		],
		why: {
			fr: 'Sans `--`, `rm` lit `-x` comme une option et refuse de supprimer le fichier.',
			en: 'Without `--`, `rm` reads `-x` as an option and refuses to delete the file.'
		}
	})
];
