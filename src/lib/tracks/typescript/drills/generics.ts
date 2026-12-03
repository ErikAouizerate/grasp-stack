import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Identité générique', en: 'Generic identity' },
		signature: 'function identity<T>(value: T): T {',
		prompt: {
			fr: 'Rends la valeur reçue, sans rien convertir.',
			en: 'Return the value received, without converting anything.'
		},
		examples: [
			['identity(3)', '3'],
			['identity<string | null>(null)', 'null']
		],
		solution: 'return value;',
		hints: [
			{
				fr: 'Le type de retour est celui de l’argument : la valeur traverse telle quelle.',
				en: 'The return type is the argument’s: the value goes through untouched.'
			},
			{
				fr: 'Aucun outil n’est nécessaire, une seule expression suffit.',
				en: 'No tool is needed, a single expression is enough.'
			}
		],
		why: {
			fr: '`identity<string | null>(null)` est accepté par le type et rend `null` : le générique ne teste rien.',
			en: '`identity<string | null>(null)` is accepted by the type and returns `null`: the generic checks nothing.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Paire', en: 'Pair' },
		signature: 'function pair<A, B>(first: A, second: B): [A, B] {',
		prompt: {
			fr: 'Rends les deux valeurs dans un tuple, dans l’ordre reçu.',
			en: 'Return both values in a tuple, in the order received.'
		},
		examples: [
			['pair("a", 1)', '["a",1]'],
			['pair(1, 2).length', '2']
		],
		solution: 'return [first, second];',
		hints: [
			{
				fr: 'Le type de retour est un tuple de deux éléments, pas un tableau.',
				en: 'The return type is a two-item tuple, not an array.'
			},
			{
				fr: 'Un littéral de tableau suffit, les deux paramètres dans l’ordre.',
				en: 'An array literal is enough, both parameters in order.'
			}
		],
		why: {
			fr: 'Un tuple est un tableau à l’exécution : seule sa longueur et ses positions sont typées.',
			en: 'A tuple is an array at runtime: only its length and positions are typed.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Extraire une colonne', en: 'Pluck a column' },
		signature: 'function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {',
		prompt: {
			fr: 'Rends la valeur de `key` pour chaque élément, dans l’ordre.',
			en: 'Return the value of `key` for every item, in order.'
		},
		examples: [
			['pluck([{ id: 1 }, { id: 2 }], "id")', '[1,2]'],
			['pluck([{ id: 1, name: "ada" }], "name")', '["ada"]']
		],
		solution: 'return items.map((item) => item[key]);',
		hints: [
			{
				fr: 'Une transformation élément par élément, donc une méthode de tableau.',
				en: 'A transformation item by item, so an array method.'
			},
			{
				fr: '`map` reçoit une fonction qui lit la propriété `key` de chaque élément.',
				en: '`map` takes a function that reads the `key` property of each item.'
			}
		],
		why: {
			fr: '`keyof T` lie `key` aux clés réelles : `pluck(items, "idx")` ne compilerait pas.',
			en: '`keyof T` ties `key` to the real keys: `pluck(items, "idx")` would not compile.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Grouper', en: 'Group by' },
		signature:
			'function groupBy<T, K extends string>(items: T[], key: (item: T) => K): Record<K, T[]> {',
		prompt: {
			fr: 'Range chaque élément dans la case rendue par `key`, en gardant l’ordre d’arrivée.',
			en: 'Put each item in the bucket `key` returns, keeping arrival order.'
		},
		examples: [
			['groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even"))', '{"odd":[1,3],"even":[2,4]}'],
			['groupBy([], (n: number) => String(n))', '{}']
		],
		solution: [
			'const out: Record<K, T[]> = {} as Record<K, T[]>;',
			'for (const item of items) {',
			'\tconst bucket = key(item);',
			'(out[bucket] ??= []).push(item);',
			'}',
			'return out;'
		].join('\n'),
		hints: [
			{
				fr: 'Un objet accumule les groupes : la case peut ne pas exister encore au premier élément.',
				en: 'An object accumulates the groups: the bucket may not exist yet on the first item.'
			},
			{
				fr: '`??=` crée la case manquante avant d’y pousser, sans test explicite.',
				en: '`??=` creates the missing bucket before pushing, with no explicit test.'
			}
		],
		why: {
			fr: 'L’ordre d’insertion des clés est celui de la première rencontre : `odd` arrive avant `even` pour `[1, 2, …]`.',
			en: 'Key insertion order follows the first encounter: `odd` lands before `even` for `[1, 2, …]`.'
		}
	})
];
