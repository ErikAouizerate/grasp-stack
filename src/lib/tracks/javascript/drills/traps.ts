import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Entiers d’un tableau', en: 'Integers from an array' },
		'function toInts(values) {',
		{
			fr: 'Convertit chaque chaîne en entier base 10. Rappel : `map` passe trois arguments au callback.',
			en: 'Turn each string into a base-10 integer. Reminder: `map` passes three arguments to the callback.'
		},
		[
			["toInts(['10', '10', '10'])", '[10,10,10]'],
			["toInts(['12px', '7'])", '[12,7]']
		],
		[
			'return',
			'values',
			'.map(',
			'value',
			'=>',
			'Number.parseInt(',
			'value',
			',',
			'10',
			')',
			')',
			';'
		],
		[
			'values.map(Number.parseInt)',
			'values.map(parseInt)',
			'values.map(Number)',
			'values.forEach(Number.parseInt)'
		],
		{
			fr: '`map` appelle le callback avec `(valeur, index, tableau)` : passé nu, `parseInt` prend l’index pour la base, d’où les `NaN`.',
			en: '`map` calls the callback with `(value, index, array)`: passed bare, `parseInt` takes the index as the radix, hence the `NaN`.'
		},
		'return values.map(value => Number.parseInt(value, 10));'
	),
	d(
		'facile',
		{ fr: 'Un de plus', en: 'Plus one' },
		'function plusOne(value) {',
		{
			fr: 'Ajoute 1, en traitant `null` et `undefined` comme zéro.',
			en: 'Add 1, treating `null` and `undefined` as zero.'
		},
		[
			['plusOne(null)', '1'],
			['plusOne(undefined)', '1'],
			['plusOne(41)', '42']
		],
		['const', 'n', '=', 'value', '??', '0', ';', '\n', 'return', 'n', '+', '1', ';'],
		['const n = Number(value);', 'const n = value;', 'const n = value + 0;'],
		{
			fr: '`null + 1` vaut 1, mais `undefined + 1` vaut `NaN` : `??` ramène les deux absences à 0 avant l’addition.',
			en: '`null + 1` is 1, but `undefined + 1` is `NaN`: `??` brings both absences back to 0 before the addition.'
		},
		'const n = value ?? 0;\nreturn n + 1;'
	),
	d(
		'moyen',
		{ fr: 'Intervalle inclusif', en: 'Inclusive range' },
		'function between(x, lo, hi) {',
		{
			fr: 'Renvoie true si `x` est dans `[lo, hi]`, bornes comprises. Une comparaison ne s’enchaîne pas.',
			en: 'Return true when `x` sits in `[lo, hi]`, bounds included. Comparisons do not chain.'
		},
		[
			['between(2, 0, 3)', 'true'],
			['between(-1, 0, 3)', 'false'],
			['between(0, 0, 3)', 'true']
		],
		['return', 'lo', '<=', 'x', '&&', 'x', '<=', 'hi', ';'],
		['lo <= x <= hi', 'x > lo && x < hi', 'Math.min(x, lo) <= hi'],
		{
			fr: '`lo <= x <= hi` compare le booléen `lo <= x` à `hi` : il faut deux comparaisons jointes par `&&`.',
			en: '`lo <= x <= hi` compares the boolean `lo <= x` with `hi`: you need two comparisons joined by `&&`.'
		},
		'return lo <= x && x <= hi;'
	),
	d(
		'moyen',
		{ fr: 'Mois d’une date ISO', en: 'Month of an ISO date' },
		'function monthIndex(iso) {',
		{
			fr: 'Renvoie l’index du mois (0 = janvier) d’une date écrite `AAAA-MM-JJ`, sans dépendre du fuseau de la machine.',
			en: 'Return the month index (0 = January) of a date written `YYYY-MM-DD`, without depending on the machine’s timezone.'
		},
		[
			["monthIndex('2024-01-01')", '0'],
			["monthIndex('2024-12-31')", '11']
		],
		['return', 'new', 'Date(', 'iso', ')', '.getUTCMonth(', ')', ';'],
		[
			'new Date(iso).getMonth()',
			'new Date(iso).getUTCDay()',
			'new Date(iso).getUTCDate()',
			'Date.parse(iso)'
		],
		{
			fr: '`"2024-01-01"` est lu comme minuit UTC, alors que `getMonth` lit l’heure locale : à l’ouest de Greenwich, il renvoie le mois précédent.',
			en: '`"2024-01-01"` is read as UTC midnight, while `getMonth` reads the local time: west of Greenwich it returns the previous month.'
		},
		'return new Date(iso).getUTCMonth();'
	)
];
