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
			{
				fr: 'Un classement par fréquence, tronqué à trois, rendu sous la forme de couples.',
				en: 'A frequency ranking, cut to three, handed back as pairs.'
			},
			{
				fr: 'Un `Counter` construit sur la liste, puis `most_common` avec le nombre demandé.',
				en: 'A `Counter` built on the list, then `most_common` with the requested number.'
			}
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
			{
				fr: 'Chaque clé reçoit une liste qui doit déjà exister au premier passage.',
				en: 'Each key gets a list that must already exist on the first pass.'
			},
			{
				fr: '`defaultdict` avec une `list` en fabrique, et un `dict` à la sortie.',
				en: '`defaultdict` with a `list` factory, and a `dict` on the way out.'
			}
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
			{
				fr: 'Quand n dépasse la longueur, tout ressort : ni erreur, ni remplissage.',
				en: 'When n exceeds the length, everything comes out: no error, no padding.'
			},
			{
				fr: '`deque` avec `maxlen`, puis `list` pour la sortie demandée.',
				en: '`deque` with `maxlen`, then `list` for the requested output.'
			}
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
			{
				fr: 'Chaque exemplaire de b retire un exemplaire de a, sans descendre sous zéro.',
				en: 'Each copy in b removes one from a, never going below zero.'
			},
			{
				fr: '`Counter` se soustrait par `-`, `elements` redonne les exemplaires, `sorted` range.',
				en: '`Counter` subtracts with `-`, `elements` gives the copies back, `sorted` orders.'
			}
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
			{
				fr: "Même longueur et mêmes lettres, chacune au bon nombre d'exemplaires.",
				en: 'Same length and the same letters, each in the right number of copies.'
			},
			{
				fr: 'Deux `Counter` comparés par `==` suffisent, sans trier les lettres.',
				en: 'Two `Counter` objects compared with `==` are enough, with no letter sorting.'
			}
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
			{
				fr: 'Le résultat voulu est un caractère, pas le couple que te rend le comptage.',
				en: 'The wanted result is a character, not the pair the counting hands back.'
			},
			{
				fr: "`Counter` puis `most_common` avec `1`, et l'indexation jusqu'au caractère.",
				en: '`Counter` then `most_common` with `1`, and indexing down to the character.'
			}
		],
		why: {
			fr: '`most_common(1)` renvoie un couple, `[0][0]` extrait le caractère.',
			en: '`most_common(1)` returns a pair, `[0][0]` extracts the character.'
		}
	})
];
