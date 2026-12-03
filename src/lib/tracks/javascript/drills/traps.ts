import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Entiers d’un tableau', en: 'Integers from an array' },
		signature: 'function toInts(values) {',
		prompt: {
			fr: 'Convertit chaque chaîne en entier base 10. Rappel : `map` passe trois arguments au callback.',
			en: 'Turn each string into a base-10 integer. Reminder: `map` passes three arguments to the callback.'
		},
		examples: [
			["toInts(['10', '10', '10'])", '[10,10,10]'],
			["toInts(['12px', '7'])", '[12,7]']
		],
		solution: 'return values.map(value => Number.parseInt(value, 10));',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`map` appelle le callback avec `(valeur, index, tableau)` : passé nu, `parseInt` prend l’index pour la base, d’où les `NaN`.',
			en: '`map` calls the callback with `(value, index, array)`: passed bare, `parseInt` takes the index as the radix, hence the `NaN`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Un de plus', en: 'Plus one' },
		signature: 'function plusOne(value) {',
		prompt: {
			fr: 'Ajoute 1, en traitant `null` et `undefined` comme zéro.',
			en: 'Add 1, treating `null` and `undefined` as zero.'
		},
		examples: [
			['plusOne(null)', '1'],
			['plusOne(undefined)', '1'],
			['plusOne(41)', '42']
		],
		solution: 'const n = value ?? 0;\nreturn n + 1;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`null + 1` vaut 1, mais `undefined + 1` vaut `NaN` : `??` ramène les deux absences à 0 avant l’addition.',
			en: '`null + 1` is 1, but `undefined + 1` is `NaN`: `??` brings both absences back to 0 before the addition.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Intervalle inclusif', en: 'Inclusive range' },
		signature: 'function between(x, lo, hi) {',
		prompt: {
			fr: 'Renvoie true si `x` est dans `[lo, hi]`, bornes comprises. Une comparaison ne s’enchaîne pas.',
			en: 'Return true when `x` sits in `[lo, hi]`, bounds included. Comparisons do not chain.'
		},
		examples: [
			['between(2, 0, 3)', 'true'],
			['between(-1, 0, 3)', 'false'],
			['between(0, 0, 3)', 'true']
		],
		solution: 'return lo <= x && x <= hi;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`lo <= x <= hi` compare le booléen `lo <= x` à `hi` : il faut deux comparaisons jointes par `&&`.',
			en: '`lo <= x <= hi` compares the boolean `lo <= x` with `hi`: you need two comparisons joined by `&&`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Mois d’une date ISO', en: 'Month of an ISO date' },
		signature: 'function monthIndex(iso) {',
		prompt: {
			fr: 'Renvoie l’index du mois (0 = janvier) d’une date écrite `AAAA-MM-JJ`, sans dépendre du fuseau de la machine.',
			en: 'Return the month index (0 = January) of a date written `YYYY-MM-DD`, without depending on the machine’s timezone.'
		},
		examples: [
			["monthIndex('2024-01-01')", '0'],
			["monthIndex('2024-12-31')", '11']
		],
		solution: 'return new Date(iso).getUTCMonth();',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`"2024-01-01"` est lu comme minuit UTC, alors que `getMonth` lit l’heure locale : à l’ouest de Greenwich, il renvoie le mois précédent.',
			en: '`"2024-01-01"` is read as UTC midnight, while `getMonth` reads the local time: west of Greenwich it returns the previous month.'
		}
	})
];
