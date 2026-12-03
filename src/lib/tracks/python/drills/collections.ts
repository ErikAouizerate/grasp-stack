import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Top 3 des mots', en: 'Top 3 words' },
		'def top_words(words):',
		{ fr: 'Renvoie les trois mots les plus fréquents avec leur compte.', en: 'Return the three most frequent words with their count.' },
		[
			['top_words(["a", "b", "a", "c"])', "[('a', 2), ('b', 1), ('c', 1)]"],
			['top_words([])', '[]']
		],
		['return', 'Counter(', 'words', ')', '.most_common(', '3', ')'],
		['sorted(words)[:3]', 'set(words)', 'words.count(3)'],
		{ fr: '`most_common(3)` trie par compte décroissant ; l\'ordre à égalité n\'est pas garanti.', en: '`most_common(3)` sorts by descending count; the order on ties is not guaranteed.' },
		'return Counter(words).most_common(3)'
	),
	d(
		'moyen',
		{ fr: 'Regrouper par clé', en: 'Group by key' },
		'def group_by(rows):',
		{ fr: 'Regroupe les valeurs par clé dans des listes.', en: 'Group the values by key into lists.' },
		[
			['group_by([("a", 1), ("b", 2), ("a", 3)])', "{'a': [1, 3], 'b': [2]}"],
			['group_by([])', '{}']
		],
		['g', '=', 'defaultdict(list)', '\n', 'for k, v in rows', ':', '\n', '    g[k].append(v)', '\n', 'return', 'dict(g)'],
		['g = {}', 'g.setdefault(k)', 'defaultdict(set)'],
		{ fr: '`defaultdict(list)` crée la liste à la lecture ; `dict(g)` rend l\'objet imprimable et neutre.', en: '`defaultdict(list)` creates the list on read; `dict(g)` makes the object printable and neutral.' },
		'g = defaultdict(list)\nfor k, v in rows:\n    g[k].append(v)\nreturn dict(g)'
	),
	d(
		'facile',
		{ fr: 'Les n derniers éléments', en: 'The last n items' },
		'def last_n(xs, n):',
		{ fr: 'Renvoie les n derniers éléments sous forme de liste.', en: 'Return the last n items as a list.' },
		[
			['last_n([1, 2, 3, 4], 2)', '[3, 4]'],
			['last_n([1], 5)', '[1]']
		],
		['return', 'list(', 'deque(', 'xs,', 'maxlen=n', '))'],
		['xs[-n:]', 'xs[n:]', 'deque(xs, n)'],
		{ fr: '`deque(maxlen=n)` garde automatiquement les n derniers éléments de n\'importe quel itérable.', en: '`deque(maxlen=n)` automatically keeps the last n items of any iterable.' },
		'return list(deque(xs, maxlen=n))'
	),
	d(
		'difficile',
		{ fr: 'Différence de multi-ensembles', en: 'Multiset difference' },
		'def subtract(a, b):',
		{ fr: 'Renvoie les éléments de a en plus grand nombre que dans b, triés.', en: 'Return the items of a that occur more often than in b, sorted.' },
		[
			['subtract(["a", "a", "b"], ["a"])', "['a', 'b']"],
			['subtract([], ["a"])', '[]']
		],
		['return', 'sorted(', '(Counter(a) - Counter(b))', '.elements', '()', ')'],
		['set(a) - set(b)', 'a - b', 'Counter(a).subtract(b)'],
		{ fr: '`-` sur les Counter soustrait les comptes et jette les non-positifs ; `subtract` les garde.', en: '`-` on Counters subtracts the counts and drops the non-positive ones; `subtract` keeps them.' },
		'return sorted((Counter(a) - Counter(b)).elements())'
	),
	d(
		'facile',
		{ fr: 'Anagrammes', en: 'Anagrams' },
		'def is_anagram(a, b):',
		{ fr: 'Teste si deux mots ont exactement les mêmes lettres.', en: 'Test whether two words have exactly the same letters.' },
		[
			['is_anagram("abc", "bca")', 'True'],
			['is_anagram("abc", "abcd")', 'False']
		],
		['return', 'Counter(a)', '==', 'Counter(b)'],
		['sorted(a) == b', 'set(a) == set(b)', 'a in b'],
		{ fr: 'Un Counter est un multi-ensemble : `==` compare les comptes, pas les positions.', en: 'A Counter is a multiset: `==` compares the counts, not the positions.' },
		'return Counter(a) == Counter(b)'
	),
	d(
		'moyen',
		{ fr: 'Caractère le plus fréquent', en: 'Most frequent character' },
		'def most_frequent(text):',
		{ fr: 'Renvoie le caractère le plus fréquent.', en: 'Return the most frequent character.' },
		[
			['most_frequent("abac")', "'a'"],
			['most_frequent("z")', "'z'"]
		],
		['return', 'Counter(text)', '.most_common(', '1', ')', '[0][0]'],
		['max(text)', 'text[0]', 'Counter(text).most_common()'],
		{ fr: '`most_common(1)` renvoie un couple, `[0][0]` extrait le caractère.', en: '`most_common(1)` returns a pair, `[0][0]` extracts the character.' },
		'return Counter(text).most_common(1)[0][0]'
	)
];
