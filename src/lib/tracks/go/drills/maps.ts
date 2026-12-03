import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Compter les mots', en: 'Count the words' },
		signature: 'func CountWords(text string) map[string]int {',
		prompt: {
			fr: 'Compte les occurrences de chaque mot de `text`, séparés par des espaces.',
			en: 'Count the occurrences of each word of `text`, separated by spaces.'
		},
		examples: [
			['fmt.Println(CountWords("a b a"))', 'map[a:2 b:1]'],
			['fmt.Println(CountWords(""))', 'map[]']
		],
		solution: [
			'counts := make(map[string]int)',
			'for _, word := range strings.Fields(text) {',
			'    counts[word]++',
			'}',
			'return counts'
		].join('\n'),
		hints: [
			{
				fr: 'La map doit exister avant la première écriture : `var counts map[string]int` compilerait puis paniquerait.',
				en: 'The map has to exist before the first write: `var counts map[string]int` would compile and then panic.'
			},
			{
				fr: '`strings.Fields` découpe sur les espaces, et `counts[word]++` fonctionne sur une clé absente.',
				en: '`strings.Fields` splits on spaces, and `counts[word]++` works on a missing key.'
			}
		],
		why: {
			fr: 'Lire une clé absente rend `0`, donc `++` incrémente le compte sans test : c’est l’idiome du compteur en Go.',
			en: 'Reading a missing key gives `0`, so `++` increments the count with no test: that is Go’s counter idiom.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Clé présente', en: 'Key present' },
		signature: 'func Has(m map[string]int, key string) bool {',
		prompt: {
			fr: 'Dit si `key` est une clé de `m`, même quand sa valeur vaut `0`.',
			en: 'Report whether `key` is a key of `m`, even when its value is `0`.'
		},
		examples: [
			['fmt.Println(Has(map[string]int{"a": 0}, "a"))', 'true'],
			['fmt.Println(Has(map[string]int{"a": 1}, "b"))', 'false']
		],
		solution: ['_, ok := m[key]', 'return ok'].join('\n'),
		hints: [
			{
				fr: 'Comparer la valeur à `0` ne répond pas à la question : une clé présente peut valoir zéro.',
				en: 'Comparing the value to `0` does not answer the question: a present key can hold zero.'
			},
			{
				fr: 'La forme à deux résultats, `_, ok := m[key]`, sépare la valeur de la présence.',
				en: 'The two-result form, `_, ok := m[key]`, separates the value from the presence.'
			}
		],
		why: {
			fr: '`m[key]` seul confond « absent » et « présent à la valeur zéro » : seul le second retour le dit.',
			en: '`m[key]` alone confuses "missing" with "present at the zero value": only the second result says which.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Inverser une map', en: 'Invert a map' },
		signature: 'func Invert(m map[string]int) map[int]string {',
		prompt: {
			fr: 'Renvoie la map inverse, des valeurs vers les clés ; la dernière clé vue gagne en cas de doublon.',
			en: 'Return the inverted map, from values to keys; the last key seen wins on a duplicate.'
		},
		examples: [
			['fmt.Println(Invert(map[string]int{"a": 1, "b": 2}))', 'map[1:a 2:b]'],
			['fmt.Println(Invert(nil))', 'map[]']
		],
		solution: [
			'inverted := make(map[int]string, len(m))',
			'for key, value := range m {',
			'    inverted[value] = key',
			'}',
			'return inverted'
		].join('\n'),
		hints: [
			{
				fr: 'Une map `nil` se parcourt sans erreur mais ne s’écrit pas : le résultat doit être alloué, même vide.',
				en: 'A `nil` map ranges without error but cannot be written: the result must be allocated, even when empty.'
			},
			{
				fr: '`make(map[int]string, len(m))` puis une affectation par paire, la valeur devenant la clé.',
				en: '`make(map[int]string, len(m))` then one assignment per pair, the value becoming the key.'
			}
		],
		why: {
			fr: 'Parcourir une map `nil` ne fait rien du tout : la boucle n’a pas un seul tour, donc aucune panique.',
			en: 'Ranging over a `nil` map does nothing at all: the loop has no iteration, so no panic.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clés triées', en: 'Sorted keys' },
		signature: 'func Keys(m map[string]int) []string {',
		prompt: {
			fr: 'Renvoie les clés de `m` triées par ordre alphabétique.',
			en: 'Return the keys of `m` sorted alphabetically.'
		},
		examples: [
			['fmt.Println(Keys(map[string]int{"b": 1, "a": 2}))', '[a b]'],
			['fmt.Println(Keys(nil))', '[]']
		],
		solution: [
			'keys := make([]string, 0, len(m))',
			'for key := range m {',
			'    keys = append(keys, key)',
			'}',
			'sort.Strings(keys)',
			'return keys'
		].join('\n'),
		hints: [
			{
				fr: 'L’ordre de parcours change à chaque exécution : le tri doit venir après la collecte, jamais pendant.',
				en: 'The iteration order changes on every run: the sort has to come after the collection, never during it.'
			},
			{
				fr: '`make([]string, 0, len(m))` puis `sort.Strings` sur la tranche.',
				en: '`make([]string, 0, len(m))` then `sort.Strings` on the slice.'
			}
		],
		why: {
			fr: '`make(..., 0, len(m))` donne une tranche vide de bonne capacité : `len` vaut 0, donc un `range` vide rend `[]`.',
			en: '`make(..., 0, len(m))` gives an empty slice with the right capacity: `len` is 0, so an empty `range` returns `[]`.'
		}
	})
];
