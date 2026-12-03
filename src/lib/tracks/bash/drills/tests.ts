import type { DrillSeed } from '../../../types.ts';
import { d } from './helpers.ts';

export const drills: DrillSeed[] = [
	d({
		level: 'facile',
		title: { fr: 'Chaîne vide', en: 'Empty string' },
		signature: 'is_empty() {',
		prompt: {
			fr: 'Affiche `empty` si `$1` est vide, `filled` sinon.',
			en: 'Print `empty` when `$1` is empty, `filled` otherwise.'
		},
		examples: [
			['is_empty ""', 'empty'],
			['is_empty x', 'filled']
		],
		solution: "if [ -z \"$1\" ]; then\nprintf 'empty\\n'\nelse\nprintf 'filled\\n'\nfi",
		hints: [
			{
				fr: 'Deux sorties possibles, et la valeur vide doit être testée sans provoquer d’erreur.',
				en: 'Two possible outputs, and the empty value must be tested without raising an error.'
			},
			{
				fr: 'Un `if` sur `[ -z "$1" ]`, la variable citée entre guillemets.',
				en: 'An `if` on `[ -z "$1" ]`, with the variable quoted.'
			}
		],
		why: {
			fr: '`"$1"` est cité : le test reçoit toujours exactement deux arguments, même quand la valeur est vide.',
			en: '`"$1"` is quoted: the test always receives exactly two arguments, even when the value is empty.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Maximum de deux entiers', en: 'Larger of two integers' },
		signature: 'max2() {',
		prompt: {
			fr: 'Affiche le plus grand des deux entiers reçus.',
			en: 'Print the larger of the two integers received.'
		},
		examples: [
			['max2 3 9', '9'],
			['max2 7 7', '7']
		],
		solution: 'if [ "$1" -gt "$2" ]; then\nprintf \'%s\\n\' "$1"\nelse\nprintf \'%s\\n\' "$2"\nfi',
		hints: [
			{
				fr: 'Deux entiers, un seul résultat : compare-les et garde le plus grand, égalité comprise.',
				en: 'Two integers, one result: compare them and keep the larger one, ties included.'
			},
			{
				fr: '`-gt` dans un `[ ]`, puis un `if` qui affiche l’argument retenu.',
				en: '`-gt` inside a `[ ]`, then an `if` that prints the retained argument.'
			}
		],
		why: {
			fr: '`-gt` compare deux entiers ; `>` serait une redirection dans `[ ]` et `-lt` inverse le résultat.',
			en: '`-gt` compares two integers; `>` would be a redirection inside `[ ]`, and `-lt` inverts the result.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Signe d’un entier', en: 'Sign of an integer' },
		signature: 'sign() {',
		prompt: {
			fr: 'Affiche `pos`, `neg` ou `zero` selon le signe de `$1`.',
			en: 'Print `pos`, `neg` or `zero` depending on the sign of `$1`.'
		},
		examples: [
			['sign -3', 'neg'],
			['sign 0', 'zero']
		],
		solution:
			"if [ \"$1\" -gt 0 ]; then\nprintf 'pos\\n'\nelif [ \"$1\" -lt 0 ]; then\nprintf 'neg\\n'\nelse\nprintf 'zero\\n'\nfi",
		hints: [
			{
				fr: 'Trois cas à couvrir, et zéro a son propre mot : deux comparaisons suffisent.',
				en: 'Three cases to cover, and zero has its own word: two comparisons are enough.'
			},
			{
				fr: '`if`, `elif` et `else`, avec `-gt 0` puis `-lt 0`.',
				en: '`if`, `elif` and `else`, with `-gt 0` then `-lt 0`.'
			}
		],
		why: {
			fr: '`-lt 0` garde le cas négatif : `-le` avalerait le zéro et `else` ne verrait que le positif.',
			en: '`-lt 0` keeps the negative case: `-le` would swallow zero, and `else` would only see positives.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Classer des arguments', en: 'Classify arguments' },
		signature: 'classify() {',
		prompt: {
			fr: 'Pour chaque argument, affiche `num` s’il ne contient que des chiffres, `word` sinon.',
			en: 'For each argument, print `num` when it holds only digits, `word` otherwise.'
		},
		examples: [
			['classify 12 abc', 'num\nword'],
			['classify -5', 'word']
		],
		solution:
			"for arg in \"$@\"; do\nif [[ $arg =~ ^[0-9]+$ ]]; then\nprintf 'num\\n'\nelse\nprintf 'word\\n'\nfi\ndone",
		hints: [
			{
				fr: 'Chaque argument est jugé seul, et `-5` reste un mot : le motif n’accepte que des chiffres.',
				en: 'Each argument is judged on its own, and `-5` stays a word: the pattern takes digits only.'
			},
			{
				fr: 'Le matching `=~` de `[[ ]]`, la regex laissée sans guillemets.',
				en: 'The `=~` matching of `[[ ]]`, with the regex left unquoted.'
			}
		],
		why: {
			fr: '`=~` prend une regex non citée : entre guillemets, `^[0-9]+$` devient une chaîne littérale et `-5` aussi serait un mot.',
			en: '`=~` takes an unquoted regex: quoted, `^[0-9]+$` becomes a literal string, so `-5` is a word either way.'
		}
	})
];
