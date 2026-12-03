import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Dernier élément', en: 'Last item' },
		'function lastItem(xs) {',
		{
			fr: 'Renvoie le dernier élément, ou `undefined` quand le tableau est vide.',
			en: 'Return the last item, or `undefined` when the array is empty.'
		},
		[
			['lastItem([1, 2, 3])', '3'],
			['lastItem([])', 'undefined']
		],
		['return', 'xs.at(-1)', ';'],
		['xs[xs.length]', 'xs[-1]', 'xs.slice(-1)', 'xs.shift()'],
		{
			fr: '`at(-1)` compte depuis la fin, alors que `xs[xs.length]` lit la case juste après la dernière.',
			en: '`at(-1)` counts from the end, while `xs[xs.length]` reads the slot just past the last one.'
		},
		'return xs.at(-1);'
	),
	d(
		'moyen',
		{ fr: 'Tri croissant sans mutation', en: 'Ascending sort without mutation' },
		'function ascend(xs) {',
		{
			fr: 'Renvoie une copie triée par ordre croissant, sans toucher au tableau reçu.',
			en: 'Return a sorted copy in ascending order, without touching the given array.'
		},
		[
			['ascend([10, 9, 1])', '[1,9,10]'],
			['ascend([])', '[]']
		],
		['return', '[...xs]', '.sort(', '(a, b) => a - b', ');'],
		['xs.sort()', 'xs.sort((a, b) => b - a)', '[...xs].sort()', '[...xs].sort((a, b) => a > b)'],
		{
			fr: 'Sans comparateur, `sort` classe les nombres comme des chaînes ; les crochets de spread gardent le tableau d’origine intact.',
			en: 'Without a comparator, `sort` orders numbers as strings; the spread brackets keep the original array intact.'
		},
		'return [...xs].sort((a, b) => a - b);'
	),
	d(
		'moyen',
		{ fr: 'Retirer un élément sans mutation', en: 'Remove an item without mutation' },
		'function removeAt(xs, index) {',
		{
			fr: 'Renvoie une copie sans l’élément à la position index, sans modifier xs.',
			en: 'Return a copy without the item at position index, without modifying xs.'
		},
		[
			['removeAt([1, 2, 3], 1)', '[1,3]'],
			['removeAt([1], 0)', '[]']
		],
		['return', '[...xs.slice(0, index),', '...xs.slice(index + 1)', '];'],
		[
			'xs.splice(index, 1)',
			'xs.slice(0, index)',
			'[...xs.slice(0, index), ...xs.slice(index)]',
			'[...xs.slice(0, index), ...xs.slice(index + 2)]'
		],
		{
			fr: 'Deux `slice` recollés par spread construisent un nouveau tableau, là où `splice` modifierait l’original et renverrait l’élément retiré.',
			en: 'Two `slice` calls glued by spread build a new array, where `splice` would edit the original and return the removed item.'
		},
		'return [...xs.slice(0, index), ...xs.slice(index + 1)];'
	),
	d(
		'difficile',
		{ fr: 'Les n derniers éléments', en: 'The last n items' },
		'function lastN(xs, n) {',
		{
			fr: 'Renvoie les n derniers éléments, et un tableau vide dès que n vaut 0 ou moins.',
			en: 'Return the last n items, and an empty array as soon as n is 0 or less.'
		},
		[
			['lastN([1, 2, 3], 2)', '[2,3]'],
			['lastN([1, 2, 3], 0)', '[]'],
			['lastN([1, 2, 3], 9)', '[1,2,3]']
		],
		['return', 'n <= 0', '?', '[]', ':', 'xs.slice(-n)', ';'],
		['xs.slice(-n, xs.length)', 'xs.slice(0, n)', 'xs.slice(xs.length - n + 1)', 'xs.slice(-n - 1)'],
		{
			fr: '`slice(-0)` revient à `slice(0)` et renvoie tout : le garde `n <= 0` est ce qui rend le cas zéro correct.',
			en: '`slice(-0)` is `slice(0)` and returns everything: the `n <= 0` guard is what makes the zero case correct.'
		},
		'return n <= 0 ? [] : xs.slice(-n);'
	)
];
