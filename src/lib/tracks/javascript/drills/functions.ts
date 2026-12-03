import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme des arguments', en: 'Sum of the arguments' },
		signature: 'function sum(...numbers) {',
		prompt: {
			fr: 'Additionne tous les arguments reçus ; sans argument, la somme vaut 0.',
			en: 'Add up every argument received; with no argument, the sum is 0.'
		},
		examples: [
			['sum(1, 2, 3)', '6'],
			['sum()', '0']
		],
		solution: 'return numbers.reduce((total, n) => total + n, 0);',
		hints: [
			{
				fr: 'Un appel sans argument doit rendre `0`, pas lever : la liste reçue est alors vide.',
				en: 'A call with no argument must yield `0`, not throw: the received list is then empty.'
			},
			{
				fr: 'Le paramètre `rest` est un vrai tableau : `reduce` s’applique directement dessus.',
				en: 'The `rest` parameter is a real array: `reduce` applies straight to it.'
			}
		],
		why: {
			fr: 'Le paramètre `rest` est un vrai tableau, donc `reduce` s’applique ; `0` est la graine qui sauve l’appel vide.',
			en: 'The `rest` parameter is a real array, so `reduce` applies; `0` is the seed that saves the empty call.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur de repli', en: 'Fallback value' },
		signature: 'function withDefault(value, fallback = 0) {',
		prompt: {
			fr: 'Renvoie `fallback` quand `value` est `null` ou `undefined` ; `0` et `""` restent des valeurs.',
			en: 'Return `fallback` when `value` is `null` or `undefined`; `0` and `""` stay values.'
		},
		examples: [
			['withDefault(null, 5)', '5'],
			['withDefault(undefined, 5)', '5'],
			['withDefault(0, 5)', '0']
		],
		solution: 'return value ?? fallback;',
		hints: [
			{
				fr: '`0` et `""` sont des valeurs légitimes : seule l’absence de valeur déclenche le repli.',
				en: '`0` and `""` are legitimate values: only a missing value triggers the fallback.'
			},
			{
				fr: 'L’opérateur `??`, et pas `||` qui bascule aussi sur `0`.',
				en: 'The `??` operator, not `||`, which also falls back on `0`.'
			}
		],
		why: {
			fr: '`??` ne bascule que sur `null` et `undefined`, là où `||` bascule aussi sur `0`, `""` et `false`.',
			en: '`??` falls back only on `null` and `undefined`, whereas `||` also falls back on `0`, `""` and `false`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une fonction par valeur', en: 'One function per value' },
		signature: 'function makeAdders(values) {',
		prompt: {
			fr: 'Renvoie une fonction par valeur, qui ajoute cette valeur à son argument.',
			en: 'Return one function per value, adding that value to its argument.'
		},
		examples: [
			['makeAdders([1, 2]).map((add) => add(10))', '[11,12]'],
			['makeAdders([]).length', '0']
		],
		solution: 'return values.map((value) => (n) => n + value);',
		hints: [
			{
				fr: 'Chaque fonction doit garder sa propre valeur, pas la dernière de la liste : pas de variable partagée.',
				en: 'Each function must keep its own value, not the last of the list: no shared variable.'
			},
			{
				fr: 'Un `map` qui renvoie une fléchée capture la valeur de son tour de boucle.',
				en: 'A `map` returning an arrow captures the value of its own pass.'
			}
		],
		why: {
			fr: 'Chaque tour de `map` crée sa propre liaison `value` : la fléchée interne capte cette valeur-là, pas la dernière.',
			en: 'Each `map` pass creates its own `value` binding: the inner arrow captures that value, not the last one.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Composer de droite à gauche', en: 'Compose right to left' },
		signature: 'function compose(...fns) {',
		prompt: {
			fr: 'Renvoie une fonction qui applique `fns` de droite à gauche à sa valeur ; sans fonction, elle rend la valeur.',
			en: 'Return a function applying `fns` right to left to its value; with no function, it returns the value.'
		},
		examples: [
			['compose((n) => n + 1, (n) => n * 2)(3)', '7'],
			['compose()(3)', '3']
		],
		solution: 'return value => fns.reduceRight((total, fn) => fn(total), value);',
		hints: [
			{
				fr: 'La dernière fonction passe en premier, et sans aucune fonction la valeur ressort telle quelle.',
				en: 'The last function runs first, and with no function at all the value comes out unchanged.'
			},
			{
				fr: 'Renvoie une fléchée qui plie `fns` de droite à gauche avec `reduceRight`.',
				en: 'Return an arrow folding `fns` right to left with `reduceRight`.'
			}
		],
		why: {
			fr: '`compose` part de la dernière fonction : `reduceRight` descend la liste, et `value` sert de graine au cas vide.',
			en: '`compose` starts from the last function: `reduceRight` walks the list down, and `value` seeds the empty case.'
		}
	})
];
