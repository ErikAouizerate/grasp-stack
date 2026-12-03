import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Indice du maximum', en: 'Index of the maximum' },
		signature: 'def argmax(xs):',
		prompt: {
			fr: "Renvoie l'indice de la plus grande valeur (le premier en cas d'égalité).",
			en: 'Return the index of the largest value (the first one on ties).'
		},
		examples: [
			['argmax([3, 9, 2])', '1'],
			['argmax([1, 1])', '0']
		],
		solution: 'return max(range(len(xs)), key=xs.__getitem__)',
		hints: [
			{
				fr: "À égalité, le premier emplacement gagne : une recherche qui écrase l'indice raterait ce cas.",
				en: 'On ties the first slot wins: a search that overwrites the index would miss that case.'
			},
			{
				fr: "`max` avec une `key` qui lit la liste : `__getitem__` fait l'affaire.",
				en: '`max` with a `key` that reads the list: `__getitem__` does the job.'
			}
		],
		why: {
			fr: '`max(..., key=...)` sur les indices garde le premier maximum, sans boucle explicite.',
			en: '`max(..., key=...)` over the indices keeps the first maximum, with no explicit loop.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Indexer une liste', en: 'Indexing a list' },
		signature: 'def index(xs):',
		prompt: {
			fr: 'Renvoie un dict {position: valeur} avec des positions à partir de 1.',
			en: 'Return a dict {position: value} with positions starting at 1.'
		},
		examples: [
			['index(["a", "b"])', "{1: 'a', 2: 'b'}"],
			['index([])', '{}']
		],
		solution: 'return {i: x for i, x in enumerate(xs, 1)}',
		hints: [
			{
				fr: "La sortie est un dict, avec une position par valeur, dans l'ordre reçu.",
				en: 'The output is a dict, with one position per value, in the order received.'
			},
			{
				fr: '`enumerate` avec un second argument, dans une compréhension de dict.',
				en: '`enumerate` with a second argument, inside a dict comprehension.'
			}
		],
		why: {
			fr: "`enumerate(xs, 1)` décale l'index sans addition dans la boucle.",
			en: '`enumerate(xs, 1)` shifts the index without adding inside the loop.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Dict depuis deux listes', en: 'Dict from two lists' },
		signature: 'def to_dict(keys, values):',
		prompt: {
			fr: 'Construit un dict en associant les deux listes.',
			en: 'Build a dict by pairing up the two lists.'
		},
		examples: [
			['to_dict(["a", "b"], [1, 2])', "{'a': 1, 'b': 2}"],
			['to_dict([], [])', '{}']
		],
		solution: 'return dict(zip(keys, values))',
		hints: [
			{
				fr: "Les deux listes peuvent différer en longueur : la plus courte arrête l'association.",
				en: 'The two lists may differ in length: the shortest one stops the pairing.'
			},
			{
				fr: '`dict` accepte directement une suite de couples, et `zip` en produit.',
				en: '`dict` takes a sequence of pairs straight away, and `zip` produces them.'
			}
		],
		why: {
			fr: '`zip` fabrique les paires, `dict` les transforme en mapping (le plus court gagne).',
			en: '`zip` builds the pairs, `dict` turns them into a mapping (the shortest wins).'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Cumuls', en: 'Running totals' },
		signature: 'def running_total(xs):',
		prompt: { fr: 'Renvoie les sommes cumulées.', en: 'Return the running sums.' },
		examples: [
			['running_total([1, 2, 3])', '[1, 3, 6]'],
			['running_total([])', '[]']
		],
		solution: 'return list(accumulate(xs))',
		hints: [
			{
				fr: 'Chaque position cumule tout ce qui précède : le total court, il ne repart pas de zéro.',
				en: 'Each position adds up everything before it: the total runs on, it never restarts.'
			},
			{
				fr: '`accumulate` du module `itertools`, puis `list` pour la sortie.',
				en: '`accumulate` from `itertools`, then `list` for the output.'
			}
		],
		why: {
			fr: "`itertools.accumulate` fait les cumuls en une ligne, avec n'importe quel opérateur.",
			en: '`itertools.accumulate` does the running totals in one line, with any operator.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Aplatir sans double boucle', en: 'Flatten without a double loop' },
		signature: 'def flatten(rows):',
		prompt: {
			fr: 'Aplatit une liste de listes en un seul niveau.',
			en: 'Flatten a list of lists to a single level.'
		},
		examples: [
			['flatten([[1, 2], [3]])', '[1, 2, 3]'],
			['flatten([])', '[]']
		],
		solution: 'return list(chain.from_iterable(rows))',
		hints: [
			{
				fr: 'Le résultat est plat : chaque ligne est parcourue, jamais recopiée telle quelle.',
				en: 'The result is flat: each row is walked, never copied over as it is.'
			},
			{
				fr: '`chain` du module `itertools`, avec `from_iterable`, et `list`.',
				en: '`chain` from `itertools`, together with `from_iterable`, and `list` to finish.'
			}
		],
		why: {
			fr: '`chain.from_iterable` concatène les sous-listes en un seul flux.',
			en: '`chain.from_iterable` concatenates the sublists into a single stream.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Prendre les n premiers', en: 'Take the first n' },
		signature: 'def take(it, n):',
		prompt: {
			fr: "Renvoie les n premiers éléments d'un itérable, même infini.",
			en: 'Return the first n items of an iterable, even an infinite one.'
		},
		examples: [
			['take(iter([1, 2, 3]), 2)', '[1, 2]'],
			['take([], 5)', '[]']
		],
		solution: 'return list(islice(it, n))',
		hints: [
			{
				fr: 'Un itérable peut être infini : tirer tous les éléments avant de couper ne rendrait jamais la main.',
				en: 'An iterable may be infinite: pulling everything before cutting would never return.'
			},
			{
				fr: "`islice` sur l'itérable, et `list` pour la sortie.",
				en: '`islice` on the iterable, and `list` for the output.'
			}
		],
		why: {
			fr: '`islice` ne consomme que ce qui est nécessaire : indispensable sur un générateur infini.',
			en: '`islice` consumes only what is needed: essential on an infinite generator.'
		}
	})
];
