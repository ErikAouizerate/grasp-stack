import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Top 3 des mots', en: 'Top 3 words' },
		signature: 'def top_words(words):',
		prompt: {
			fr: 'Renvoie les trois mots les plus fréquents avec leur compte.',
			en: 'Return the three most frequent words with their count.'
		},
		examples: [
			['top_words(["a", "b", "a", "c"])', "[('a', 2), ('b', 1), ('c', 1)]"],
			['top_words([])', '[]']
		],
		solution: 'return Counter(words).most_common(3)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`most_common(3)` trie par compte décroissant ; l'ordre à égalité n'est pas garanti.",
			en: '`most_common(3)` sorts by descending count; the order on ties is not guaranteed.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Regrouper par clé', en: 'Group by key' },
		signature: 'def group_by(rows):',
		prompt: {
			fr: 'Regroupe les valeurs par clé dans des listes.',
			en: 'Group the values by key into lists.'
		},
		examples: [
			['group_by([("a", 1), ("b", 2), ("a", 3)])', "{'a': [1, 3], 'b': [2]}"],
			['group_by([])', '{}']
		],
		solution: 'g = defaultdict(list)\nfor k, v in rows:\n    g[k].append(v)\nreturn dict(g)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`defaultdict(list)` crée la liste à la lecture ; `dict(g)` rend l'objet imprimable et neutre.",
			en: '`defaultdict(list)` creates the list on read; `dict(g)` makes the object printable and neutral.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Les n derniers éléments', en: 'The last n items' },
		signature: 'def last_n(xs, n):',
		prompt: {
			fr: 'Renvoie les n derniers éléments sous forme de liste.',
			en: 'Return the last n items as a list.'
		},
		examples: [
			['last_n([1, 2, 3, 4], 2)', '[3, 4]'],
			['last_n([1], 5)', '[1]']
		],
		solution: 'return list(deque(xs, maxlen=n))',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`deque(maxlen=n)` garde automatiquement les n derniers éléments de n'importe quel itérable.",
			en: '`deque(maxlen=n)` automatically keeps the last n items of any iterable.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Différence de multi-ensembles', en: 'Multiset difference' },
		signature: 'def subtract(a, b):',
		prompt: {
			fr: 'Renvoie les éléments de a en plus grand nombre que dans b, triés.',
			en: 'Return the items of a that occur more often than in b, sorted.'
		},
		examples: [
			['subtract(["a", "a", "b"], ["a"])', "['a', 'b']"],
			['subtract([], ["a"])', '[]']
		],
		solution: 'return sorted((Counter(a) - Counter(b)).elements())',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`-` sur les Counter soustrait les comptes et jette les non-positifs ; `subtract` les garde.',
			en: '`-` on Counters subtracts the counts and drops the non-positive ones; `subtract` keeps them.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Anagrammes', en: 'Anagrams' },
		signature: 'def is_anagram(a, b):',
		prompt: {
			fr: 'Teste si deux mots ont exactement les mêmes lettres.',
			en: 'Test whether two words have exactly the same letters.'
		},
		examples: [
			['is_anagram("abc", "bca")', 'True'],
			['is_anagram("abc", "abcd")', 'False']
		],
		solution: 'return Counter(a) == Counter(b)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Un Counter est un multi-ensemble : `==` compare les comptes, pas les positions.',
			en: 'A Counter is a multiset: `==` compares the counts, not the positions.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Caractère le plus fréquent', en: 'Most frequent character' },
		signature: 'def most_frequent(text):',
		prompt: {
			fr: 'Renvoie le caractère le plus fréquent.',
			en: 'Return the most frequent character.'
		},
		examples: [
			['most_frequent("abac")', "'a'"],
			['most_frequent("z")', "'z'"]
		],
		solution: 'return Counter(text).most_common(1)[0][0]',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`most_common(1)` renvoie un couple, `[0][0]` extrait le caractère.',
			en: '`most_common(1)` returns a pair, `[0][0]` extracts the character.'
		}
	})
];
