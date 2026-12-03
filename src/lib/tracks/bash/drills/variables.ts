import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Valeur de repli', en: 'Fallback value' },
		signature: 'with_default() {',
		prompt: {
			fr: 'Affiche l’argument, ou `none` quand il est vide ou absent.',
			en: 'Print the argument, or `none` when it is empty or missing.'
		},
		examples: [
			['with_default x', 'x'],
			['with_default ""', 'none']
		],
		solution: 'printf \'%s\\n\' "${1:-none}"',
		hints: [
			{
				fr: 'Une valeur absente ou vide tombe sur `none`, et `none` doit sortir, pas une ligne vide.',
				en: 'A missing or empty value falls back to `none`, and `none` must be printed, not a blank line.'
			},
			{
				fr: 'L’expansion `${1:-none}` traite les deux cas en une substitution.',
				en: 'The `${1:-none}` expansion covers both cases in one substitution.'
			}
		],
		why: {
			fr: '`${1:-none}` remplace aussi quand la valeur est vide ; `${1-none}` laisserait passer la chaîne vide.',
			en: '`${1:-none}` also substitutes when the value is empty; `${1-none}` would let the empty string through.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Mettre en majuscules', en: 'Uppercase it' },
		signature: 'shout() {',
		prompt: { fr: 'Affiche l’argument en majuscules.', en: 'Print the argument in uppercase.' },
		examples: [
			["shout 'hi there'", 'HI THERE'],
			["shout 'a1'", 'A1']
		],
		solution: 'printf \'%s\\n\' "${1^^}"',
		hints: [
			{
				fr: 'Aucun découpage en mots : l’argument entier passe en majuscules d’un seul coup.',
				en: 'No word splitting: the whole argument goes uppercase in one shot.'
			},
			{
				fr: 'L’opérateur `^^` sur l’expansion de `$1` change la casse.',
				en: 'The `^^` operator on the `$1` expansion changes the case.'
			}
		],
		why: {
			fr: '`${1^^}` met en majuscules sans lancer de processus ; l’autre chemin serait `tr a-z A-Z`.',
			en: '`${1^^}` uppercases without spawning a process; the other road would be `tr a-z A-Z`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sans extension', en: 'Without the extension' },
		signature: 'without_ext() {',
		prompt: {
			fr: 'Affiche le nom sans sa dernière extension.',
			en: 'Print the name without its last extension.'
		},
		examples: [
			['without_ext report.txt', 'report'],
			['without_ext archive.tar.gz', 'archive.tar']
		],
		solution: 'printf \'%s\\n\' "${1%.*}"',
		hints: [
			{
				fr: 'Seule la dernière extension part : `archive.tar.gz` doit garder `archive.tar`.',
				en: 'Only the last extension goes: `archive.tar.gz` must keep `archive.tar`.'
			},
			{
				fr: 'Un `%` avec `.*` retire le suffixe le plus court de l’expansion.',
				en: 'A `%` with `.*` strips the shortest suffix from the expansion.'
			}
		],
		why: {
			fr: '`%.*` retire le plus court suffixe ; `%%` mangerait aussi `archive.tar`.',
			en: '`%.*` strips the shortest suffix; `%%` would eat `archive.tar` too.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Remplacer partout', en: 'Replace everywhere' },
		signature: 'swap_all() {',
		prompt: {
			fr: 'Remplace chaque `a` par `X` dans l’argument.',
			en: 'Replace every `a` with `X` in the argument.'
		},
		examples: [
			['swap_all banana', 'bXnXnX'],
			['swap_all xyz', 'xyz']
		],
		solution: 'printf \'%s\\n\' "${1//a/X}"',
		hints: [
			{
				fr: 'Chaque `a` de l’argument change, pas seulement le premier : `banana` n’en garde aucun.',
				en: 'Every `a` of the argument changes, not just the first: `banana` keeps none.'
			},
			{
				fr: 'Une substitution dans l’expansion, avec la barre oblique doublée.',
				en: 'A substitution inside the expansion, with the slash doubled.'
			}
		],
		why: {
			fr: '`//` remplace toutes les occurrences ; `/` s’arrêterait à la première et `/#` exigerait le début du mot.',
			en: '`//` replaces every match; `/` would stop at the first one and `/#` would require the start of the word.'
		}
	})
];
