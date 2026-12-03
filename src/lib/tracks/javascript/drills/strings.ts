import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Première lettre en majuscule', en: 'Uppercase first letter' },
		signature: 'function upperFirst(text) {',
		prompt: {
			fr: 'Renvoie text avec sa première lettre en majuscule, le reste inchangé.',
			en: 'Return text with its first letter uppercased, the rest unchanged.'
		},
		examples: [
			['upperFirst("abc")', '"Abc"'],
			['upperFirst("")', '""']
		],
		solution: 'return text.charAt(0).toUpperCase() + text.slice(1);',
		hints: [
			{
				fr: 'La chaîne vide doit ressortir intacte : le premier caractère ne peut pas être lu par un index.',
				en: 'An empty string must come out intact: the first character cannot be read through an index.'
			},
			{
				fr: '`charAt(0)`, `slice(1)` et `toUpperCase` font le travail ensemble.',
				en: '`charAt(0)`, `slice(1)` and `toUpperCase` do the job together.'
			}
		],
		why: {
			fr: '`charAt(0)` sur une chaîne vide renvoie `""`, alors que `text[0]` est `undefined` et lève.',
			en: '`charAt(0)` on an empty string returns `""`, while `text[0]` is `undefined` and throws.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compter une sous-chaîne', en: 'Count a substring' },
		signature: 'function countChar(text, char) {',
		prompt: {
			fr: 'Compte les occurrences de char dans text.',
			en: 'Count the occurrences of char in text.'
		},
		examples: [
			['countChar("banana", "a")', '3'],
			['countChar("banana", "na")', '2'],
			['countChar("", "a")', '0']
		],
		solution: 'return text.split(char).length - 1;',
		hints: [
			{
				fr: 'Le motif peut faire plusieurs caractères : le comptage vaut pour un mot comme pour une lettre.',
				en: 'The pattern may span several characters: the count works for a word as for a letter.'
			},
			{
				fr: 'Découpe avec `split` autour du motif, puis compte les morceaux moins un.',
				en: 'Cut with `split` around the pattern, then count the pieces minus one.'
			}
		],
		why: {
			fr: '`split` découpe autour de chaque occurrence : le nombre de morceaux vaut les occurrences plus un.',
			en: '`split` cuts around each occurrence: the number of pieces is the occurrences plus one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Normaliser un libellé', en: 'Normalise a label' },
		signature: 'function normalizeLabel(text) {',
		prompt: {
			fr: 'Réduit un libellé à sa forme d’ancre : minuscules, sans espaces autour, mots joints par un tiret.',
			en: 'Reduce a label to its anchor form: lowercase, no surrounding spaces, words joined by a dash.'
		},
		examples: [
			['normalizeLabel("  Hello World ")', '"hello-world"'],
			['normalizeLabel("A b C")', '"a-b-c"'],
			['normalizeLabel("")', '""']
		],
		solution: "return text.trim().toLowerCase().replaceAll(' ', '-');",
		hints: [
			{
				fr: 'Les espaces de bord ne doivent pas devenir des tirets : l’ordre des étapes décide du résultat.',
				en: 'Edge spaces must not turn into dashes: the order of the steps decides the result.'
			},
			{
				fr: 'Trois méthodes de chaîne s’enchaînent : `trim`, `toLowerCase`, `replaceAll`.',
				en: 'Three string methods chain up: `trim`, `toLowerCase`, `replaceAll`.'
			}
		],
		why: {
			fr: 'L’ordre compte : `trim` d’abord, puis la casse, puis le remplacement, sinon les espaces de bord deviennent des tirets.',
			en: 'Order matters: `trim` first, then case, then replacement, otherwise edge spaces turn into dashes.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Tronquer avec des points de suspension', en: 'Truncate with an ellipsis' },
		signature: 'function truncate(text, max) {',
		prompt: {
			fr: 'Renvoie text à max caractères au plus, points de suspension compris, ou tel quel s’il tient déjà.',
			en: 'Return text in at most max characters, ellipsis included, or unchanged if it already fits.'
		},
		examples: [
			['truncate("abcdef", 4)', '"abc…"'],
			['truncate("abc", 3)', '"abc"'],
			['truncate("abcdef", 9)', '"abcdef"']
		],
		solution: "return text.length <= max ? text : text.slice(0, max - 1) + '…';",
		hints: [
			{
				fr: 'Les points de suspension occupent une place de `max`, et une chaîne qui tient pile reste entière.',
				en: 'The ellipsis takes one slot of `max`, and a string that fits exactly stays whole.'
			},
			{
				fr: '`length`, un ternaire, et `slice` qui coupe une place pour le `…`.',
				en: '`length`, a ternary, and `slice` leaving one slot for the `…`.'
			}
		],
		why: {
			fr: 'Les points de suspension occupent une place dans `max`, donc on coupe à `max - 1`, et `<=` épargne une chaîne qui tient pile.',
			en: 'The ellipsis takes one slot of `max`, so the cut is at `max - 1`, and `<=` spares a string that fits exactly.'
		}
	})
];
