import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `len(s)` après `var s []int` ?', en: 'What is `len(s)` after `var s []int`?' },
		['0', 'nil', 'Une panique', 'Une erreur de compilation'],
		0,
		{
			fr: 'Un slice `nil` est utilisable : `len` vaut 0, `cap` vaut 0, `range` ne fait rien. Seul l’accès à un indice panique.',
			en: 'A `nil` slice is usable: `len` is 0, `cap` is 0, `range` does nothing. Only an index access panics.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `fmt.Println(make([]int, 2, 3))` ?', en: 'What does `fmt.Println(make([]int, 2, 3))` print?' },
		['[0 0]', '[0 0 0]', '[]', 'Une erreur de compilation'],
		0,
		{
			fr: '`make` reçoit la longueur puis la capacité : le slice a deux éléments à zéro, la capacité n’en ajoute aucun.',
			en: '`make` takes the length, then the capacity: the slice has two zeroed elements, and the capacity adds none.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `a` après `a := []int{1, 2, 3}; b := a; b[0] = 9` ?',
			en: 'What is `a` after `a := []int{1, 2, 3}; b := a; b[0] = 9`?'
		},
		['[9 2 3]', '[1 2 3]', '[9 9 9]', 'Une erreur de compilation'],
		0,
		{
			fr: 'L’affectation copie l’en-tête du slice — pointeur, longueur, capacité — pas le tableau : les deux noms voient le même tableau.',
			en: 'The assignment copies the slice header — pointer, length, capacity — not the array: both names see the same array.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `len(s)` après `s := []int{1}; _ = append(s, 2)` ?',
			en: 'What is `len(s)` after `s := []int{1}; _ = append(s, 2)`?'
		},
		['1', '2', '3', 'Une erreur de compilation'],
		0,
		{
			fr: '`append` renvoie un nouvel en-tête, il ne modifie pas celui de `s` : en jetant le résultat, l’élément ajouté est perdu.',
			en: '`append` returns a new header, it does not change the one in `s`: discarding the result throws the new element away.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `cap(s)` après `s := make([]int, 0, 3); s = append(s, 1)` ?',
			en: 'What is `cap(s)` after `s := make([]int, 0, 3); s = append(s, 1)`?'
		},
		['3', '1', '4', 'Une panique'],
		0,
		{
			fr: '`append` ne touche à la capacité que lorsque la longueur l’atteint : la place est déjà là, le tableau ne bouge pas.',
			en: '`append` only touches the capacity when the length reaches it: the room is already there, the array does not move.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `a` après `a := []int{1, 2, 3}; b := a[:2]; b = append(b, 9)` ?',
			en: 'What is `a` after `a := []int{1, 2, 3}; b := a[:2]; b = append(b, 9)`?'
		},
		['[1 2 9]', '[1 2 3]', '[9 2 3]', 'Une panique'],
		0,
		{
			fr: 'La découpe garde la capacité du parent : `append` écrit à l’indice 2 du tableau partagé, donc `a` change.',
			en: 'The sub-slice keeps the parent’s capacity: `append` writes at index 2 of the shared array, so `a` changes.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `a` après `a := []int{1, 2}; b := append(a, 3); b[0] = 9` ?',
			en: 'What is `a` after `a := []int{1, 2}; b := append(a, 3); b[0] = 9`?'
		},
		['[1 2]', '[9 2]', '[9 2 3]', 'Une panique'],
		0,
		{
			fr: '`cap(a)` vaut `len(a)` : `append` alloue un second tableau et le recopie, donc `b` et `a` ne partagent plus rien.',
			en: '`cap(a)` equals `len(a)`: `append` allocates a second array and copies into it, so `b` and `a` share nothing any more.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `copy(dst, src)` avec `dst := make([]int, 0, 3)` et `src := []int{1, 2, 3}` ?',
			en: 'What does `copy(dst, src)` return with `dst := make([]int, 0, 3)` and `src := []int{1, 2, 3}`?'
		},
		['0', '3', '2', 'Une panique'],
		0,
		{
			fr: '`copy` remplit la longueur de la destination, pas sa capacité : avec `len(dst) == 0`, rien n’est copié.',
			en: '`copy` fills the destination’s length, not its capacity: with `len(dst) == 0`, nothing is copied.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `len(s)` après `s := make([]int, 1, 2); grow(s)`, avec `func grow(s []int) { s = append(s, 1) }` ?',
			en: 'What is `len(s)` after `s := make([]int, 1, 2); grow(s)`, with `func grow(s []int) { s = append(s, 1) }`?'
		},
		['1', '2', '3', 'Une panique'],
		0,
		{
			fr: 'Le paramètre est une copie de l’en-tête : `append` réassigne cette copie, et la longueur de l’appelant ne bouge jamais.',
			en: 'The parameter is a copy of the header: `append` reassigns that copy, and the caller’s length never moves.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `s == nil` après `s := []int{}` ?', en: 'What is `s == nil` after `s := []int{}`?' },
		['false', 'true', 'Une erreur de compilation', 'Une panique'],
		0,
		{
			fr: 'Un littéral vide a un tableau valide de longueur 0 : `nil` et vide s’affichent pareil mais ne se comparent pas pareil.',
			en: 'An empty literal has a valid array of length 0: `nil` and empty print the same but do not compare the same.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `a` après `a := []int{1, 2, 3, 4}; b := a[1:3:3]; b = append(b, 9)` ?',
			en: 'What is `a` after `a := []int{1, 2, 3, 4}; b := a[1:3:3]; b = append(b, 9)`?'
		},
		['[1 2 3 4]', '[1 2 3 9]', '[1 2 9 4]', 'Une panique'],
		0,
		{
			fr: 'La forme à trois indices borne la capacité à `3-1` : `append` ne trouve plus de place et alloue au lieu d’écrire dans `a`.',
			en: 'The three-index form caps the capacity at `3-1`: `append` finds no room and allocates instead of writing into `a`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `s` après `s := make([]int, 2, 4); s = s[:4]` ?',
			en: 'What is `s` after `s := make([]int, 2, 4); s = s[:4]`?'
		},
		[
			'[0 0 0 0]',
			'[0 0]',
			'Une panique : les indices dépassent la longueur',
			'Une erreur de compilation'
		],
		0,
		{
			fr: 'On peut découper jusqu’à la capacité, pas seulement jusqu’à la longueur : les deux éléments gagnés sont les zéros déjà présents dans le tableau.',
			en: 'A slice can be cut up to its capacity, not only up to its length: the two extra elements are the zeros already in the array.'
		},
		{ mono: true }
	)
];
