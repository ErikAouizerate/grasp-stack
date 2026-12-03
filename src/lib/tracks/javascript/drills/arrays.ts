import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Dernier élément', en: 'Last item' },
		signature: 'function lastItem(xs) {',
		prompt: {
			fr: 'Renvoie le dernier élément, ou `undefined` quand le tableau est vide.',
			en: 'Return the last item, or `undefined` when the array is empty.'
		},
		examples: [
			['lastItem([1, 2, 3])', '3'],
			['lastItem([])', 'undefined']
		],
		solution: 'return xs.at(-1);',
		hints: [
			{
				fr: 'Le tableau vide ne doit pas lever : la lecture doit rester sûre sur la fin du tableau.',
				en: 'An empty array must not throw: reading from the end has to stay safe.'
			},
			{
				fr: '`at` accepte un index négatif, contrairement aux crochets.',
				en: '`at` takes a negative index, unlike the brackets.'
			}
		],
		why: {
			fr: '`at(-1)` compte depuis la fin, alors que `xs[xs.length]` lit la case juste après la dernière.',
			en: '`at(-1)` counts from the end, while `xs[xs.length]` reads the slot just past the last one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tri croissant sans mutation', en: 'Ascending sort without mutation' },
		signature: 'function ascend(xs) {',
		prompt: {
			fr: 'Renvoie une copie triée par ordre croissant, sans toucher au tableau reçu.',
			en: 'Return a sorted copy in ascending order, without touching the given array.'
		},
		examples: [
			['ascend([10, 9, 1])', '[1,9,10]'],
			['ascend([])', '[]']
		],
		solution: 'return [...xs].sort((a, b) => a - b);',
		hints: [
			{
				fr: 'Le tableau reçu doit ressortir intact, et l’ordre par défaut de `sort` classe les nombres comme du texte.',
				en: 'The given array must come out intact, and the default `sort` order ranks numbers as text.'
			},
			{
				fr: 'Le spread `[...xs]` copie, et `sort` prend un comparateur pour les nombres.',
				en: 'The spread `[...xs]` copies, and `sort` takes a comparator for numbers.'
			}
		],
		why: {
			fr: 'Sans comparateur, `sort` classe les nombres comme des chaînes ; les crochets de spread gardent le tableau d’origine intact.',
			en: 'Without a comparator, `sort` orders numbers as strings; the spread brackets keep the original array intact.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Retirer un élément sans mutation', en: 'Remove an item without mutation' },
		signature: 'function removeAt(xs, index) {',
		prompt: {
			fr: 'Renvoie une copie sans l’élément à la position index, sans modifier xs.',
			en: 'Return a copy without the item at position index, without modifying xs.'
		},
		examples: [
			['removeAt([1, 2, 3], 1)', '[1,3]'],
			['removeAt([1], 0)', '[]']
		],
		solution: 'return [...xs.slice(0, index), ...xs.slice(index + 1)];',
		hints: [
			{
				fr: '`xs` ne bouge pas : la suppression doit bâtir un nouveau tableau, pas retirer sur place.',
				en: '`xs` must not move: the removal builds a new array, it does not cut in place.'
			},
			{
				fr: 'Deux `slice`, avant et après l’index, recollés par spread.',
				en: 'Two `slice` calls, before and after the index, glued by spread.'
			}
		],
		why: {
			fr: 'Deux `slice` recollés par spread construisent un nouveau tableau, là où `splice` modifierait l’original et renverrait l’élément retiré.',
			en: 'Two `slice` calls glued by spread build a new array, where `splice` would edit the original and return the removed item.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Les n derniers éléments', en: 'The last n items' },
		signature: 'function lastN(xs, n) {',
		prompt: {
			fr: 'Renvoie les n derniers éléments, et un tableau vide dès que n vaut 0 ou moins.',
			en: 'Return the last n items, and an empty array as soon as n is 0 or less.'
		},
		examples: [
			['lastN([1, 2, 3], 2)', '[2,3]'],
			['lastN([1, 2, 3], 0)', '[]'],
			['lastN([1, 2, 3], 9)', '[1,2,3]']
		],
		solution: 'return n <= 0 ? [] : xs.slice(-n);',
		hints: [
			{
				fr: 'Le cas `n` nul ou négatif doit rendre un tableau vide, ce qu’un découpage négatif ne donne pas.',
				en: 'A `n` of zero or less must yield an empty array, which a negative slice does not give.'
			},
			{
				fr: 'Un garde `n <= 0`, puis `slice` avec un index négatif.',
				en: 'A `n <= 0` guard, then `slice` with a negative index.'
			}
		],
		why: {
			fr: '`slice(-0)` revient à `slice(0)` et renvoie tout : le garde `n <= 0` est ce qui rend le cas zéro correct.',
			en: '`slice(-0)` is `slice(0)` and returns everything: the `n <= 0` guard is what makes the zero case correct.'
		}
	})
];
