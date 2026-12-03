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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Les points de suspension occupent une place dans `max`, donc on coupe à `max - 1`, et `<=` épargne une chaîne qui tient pile.',
			en: 'The ellipsis takes one slot of `max`, so the cut is at `max - 1`, and `<=` spares a string that fits exactly.'
		}
	})
];
