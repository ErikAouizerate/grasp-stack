import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait `var m map[string]int; m["a"] = 1` ?',
			en: 'What does `var m map[string]int; m["a"] = 1` do?'
		},
		['Elle panique : écriture dans une map nil', 'Elle ajoute la clé', 'Erreur de compilation', 'Elle écrit dans le vide'],
		0,
		{
			fr: 'Une map `nil` se lit, mais ne s’écrit pas : l’affectation panique, `make` ou un littéral la rendent utilisable.',
			en: 'A `nil` map can be read but not written: the assignment panics, `make` or a literal makes it usable.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `m["b"]` avec `m := map[string]int{"a": 1}` ?',
			en: 'What is `m["b"]` with `m := map[string]int{"a": 1}`?'
		},
		['0', 'nil', 'Une panique', 'Une erreur de compilation'],
		0,
		{
			fr: 'Lire une clé absente ne panique pas : la map renvoie la valeur zéro du type, ici `0`.',
			en: 'Reading a missing key does not panic: the map returns the type’s zero value, here `0`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `delete(m, "b")` quand `"b"` n’est pas dans `m` ?',
			en: 'What does `delete(m, "b")` do when `"b"` is not in `m`?'
		},
		['Rien, sans erreur', 'Une panique', 'Une erreur de compilation', 'Elle crée la clé à zéro'],
		0,
		{
			fr: '`delete` est une procédure sans effet sur une clé absente : elle ne panique pas et n’ajoute rien.',
			en: '`delete` is a no-op on a missing key: it does not panic and does not add anything.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `len(m)` après `m := map[string]int{"a": 1, "b": 2}; delete(m, "a")` ?',
			en: 'What is `len(m)` after `m := map[string]int{"a": 1, "b": 2}; delete(m, "a")`?'
		},
		['1', '2', '0', 'Une panique'],
		0,
		{
			fr: '`delete` retire la clé : `len` compte les clés présentes, pas les affectations passées.',
			en: '`delete` removes the key: `len` counts the keys present, not the assignments made.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `v, ok := m["b"]` pour `m := map[string]int{"a": 1}` ?',
			en: 'What does `v, ok := m["b"]` return for `m := map[string]int{"a": 1}`?'
		},
		['`0, false`', '`0, true`', '`nil, false`', '`1, false`'],
		0,
		{
			fr: 'La forme à deux retours distingue « absent » de « présent à zéro » : `v` est la valeur zéro, `ok` vaut `false`.',
			en: 'The two-result form tells "missing" from "present at zero": `v` is the zero value, `ok` is `false`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `m["a"].Count++` sur `map[string]struct{ Count int }` ?',
			en: 'What does `m["a"].Count++` do on a `map[string]struct{ Count int }`?'
		},
		[
			'Erreur de compilation : la valeur n’est pas adressable',
			'Elle incrémente le champ',
			'Elle panique',
			'Elle écrit dans une copie'
		],
		0,
		{
			fr: 'Un élément de map est une copie, jamais une adresse : il faut relire, modifier, réécrire la clé.',
			en: 'A map element is a copy, never an address: read it, change it, store it back under the key.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Dans quel ordre `for k := range m` parcourt-il les clés ?',
			en: 'In what order does `for k := range m` visit the keys?'
		},
		[
			'Un ordre aléatoire, différent à chaque tour',
			'L’ordre d’insertion',
			'L’ordre alphabétique',
			'L’ordre de hachage, stable entre deux exécutions'
		],
		0,
		{
			fr: 'Go brouille l’ordre exprès : un code qui dépend de l’ordre d’une map n’est pas reproductible.',
			en: 'Go randomises the order on purpose: code that depends on map order is not reproducible.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `len(m)` après `m := map[string]int{"a": 1}; m2 := m; m2["b"] = 2` ?',
			en: 'What is `len(m)` after `m := map[string]int{"a": 1}; m2 := m; m2["b"] = 2`?'
		},
		['2', '1', '0', 'Une panique'],
		0,
		{
			fr: 'Une map est une référence : `m2 := m` copie le pointeur, pas les données, et une fonction qui écrit modifie l’originale.',
			en: 'A map is a reference: `m2 := m` copies the pointer, not the data, and a function that writes changes the original.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Qu’affiche `fmt.Println(map[string]int{"b": 2, "a": 1})` ?',
			en: 'What does `fmt.Println(map[string]int{"b": 2, "a": 1})` print?'
		},
		['map[a:1 b:2]', 'map[b:2 a:1]', 'Un ordre variable', 'map[a:1, b:2]'],
		0,
		{
			fr: 'Exception à l’ordre aléatoire : `fmt` trie les clés depuis Go 1.12, seulement pour l’affichage.',
			en: 'The one exception to the random order: since Go 1.12 `fmt` sorts keys, for printing only.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `m == nil` avec `m := map[string]int{}` ?',
			en: 'What is `m == nil` with `m := map[string]int{}`?'
		},
		['false', 'true', 'Erreur de compilation : une map ne se compare pas', 'Elle panique'],
		0,
		{
			fr: 'Un littéral vide alloue la map : elle est utilisable en écriture, contrairement à la map `nil` que `var m` laisse.',
			en: 'An empty literal allocates the map: it can be written to, unlike the `nil` map `var m` leaves behind.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que fait `for k := range m { delete(m, k) }` ?',
			en: 'What does `for k := range m { delete(m, k) }` do?'
		},
		[
			'Elle vide la map, sans erreur : `delete` pendant un `range` est permis',
			'Elle panique : une map ne se modifie pas pendant un `range`',
			'Elle saute une clé sur deux',
			'Elle ne supprime que la dernière clé'
		],
		0,
		{
			fr: 'Supprimer la clé courante est défini : les clés pas encore atteintes restent visitées, les nouvelles peuvent être sautées.',
			en: 'Deleting the current key is defined: keys not yet reached are still visited, new keys may be skipped.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Deux goroutines écrivent dans la même map sans verrou. Que fait `go run` ?',
			en: 'Two goroutines write to the same map with no lock. What does `go run` do?'
		},
		[
			'`fatal error: concurrent map writes`, non récupérable par `recover`',
			'La dernière écriture gagne, en silence',
			'Une erreur renvoyée par la map',
			'Un `panic` ordinaire, rattrapable par `recover`'
		],
		0,
		{
			fr: 'Le runtime détecte l’écriture simultanée et tue le programme : le verrou (`sync.Mutex`) ou `sync.Map` décide qui écrit.',
			en: 'The runtime detects the simultaneous write and kills the program: a `sync.Mutex` or `sync.Map` decides who writes.'
		},
		{ mono: true }
	)
];
