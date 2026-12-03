import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Échange sur place', en: 'Swap in place' },
		signature: 'func Swap(xs []int, i, j int) {',
		prompt: {
			fr: 'Échange les éléments d’indice `i` et `j` dans `xs`, sur place : l’appelant doit voir l’échange.',
			en: 'Swap the elements at index `i` and `j` in `xs`, in place: the caller has to see the swap.'
		},
		setup: ['var base = []int{1, 2, 3, 4}'],
		examples: [
			['Swap(base, 0, 3)\nfmt.Println(base)', '[4 2 3 1]'],
			['Swap(base, 2, 2)\nfmt.Println(base)', '[1 2 3 4]']
		],
		solution: 'xs[i], xs[j] = xs[j], xs[i]',
		hints: [
			{
				fr: 'La fonction ne renvoie rien : c’est `xs` qui doit changer, pas une copie locale.',
				en: 'The function returns nothing: `xs` itself has to change, not a local copy.'
			},
			{
				fr: 'Go affecte plusieurs variables en une instruction : `a, b = b, a`, sans variable temporaire.',
				en: 'Go assigns several variables in one statement: `a, b = b, a`, with no temporary variable.'
			}
		],
		why: {
			fr: 'L’en-tête du slice est copié à l’appel, pas le tableau : écrire `xs[i]` atteint le tableau de l’appelant.',
			en: 'The slice header is copied at the call, not the array: writing `xs[i]` reaches the caller’s array.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Tronquer sans copier', en: 'Truncate without copying' },
		signature: 'func Clip(xs []int, n int) []int {',
		prompt: {
			fr: 'Renvoie au plus les `n` premiers éléments de `xs`, sans copier le tableau. `n` n’est jamais négatif.',
			en: 'Return at most the first `n` elements of `xs`, without copying the array. `n` is never negative.'
		},
		examples: [
			['fmt.Println(Clip([]int{1, 2, 3}, 2))', '[1 2]'],
			['fmt.Println(Clip([]int{1, 2, 3}, 5))', '[1 2 3]'],
			['fmt.Println(Clip(nil, 2))', '[]']
		],
		solution: ['if n > len(xs) {', '    return xs', '}', 'return xs[:n]'].join('\n'),
		hints: [
			{
				fr: 'Découper avec `xs[:n]` ne copie rien, mais ne pardonne pas un `n` hors des bornes : décide du cas trop grand avant de découper.',
				en: 'Cutting with `xs[:n]` copies nothing, but does not forgive an `n` out of bounds: decide the too-large case before cutting.'
			},
			{
				fr: 'La longueur se lit avec `len(xs)` et se compare à `n` avant de découper.',
				en: 'The length reads with `len(xs)` and compares against `n` before cutting.'
			}
		],
		why: {
			fr: 'Une découpe reste légale tant qu’elle ne dépasse pas la capacité, pas la longueur : `len` est la seule borne qui dit combien d’éléments existent vraiment.',
			en: 'A cut stays legal as long as it does not pass the capacity, not the length: `len` is the only bound that says how many elements really exist.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Retirer un élément', en: 'Remove one element' },
		signature: 'func Remove(xs []int, i int) []int {',
		prompt: {
			fr: 'Renvoie `xs` sans l’élément d’indice `i`, qui est toujours valide, sans allouer un second tableau.',
			en: 'Return `xs` without the element at index `i`, which is always valid, without allocating a second array.'
		},
		examples: [
			['fmt.Println(Remove([]int{1, 2, 3}, 0))', '[2 3]'],
			['fmt.Println(Remove([]int{1, 2, 3}, 2))', '[1 2]'],
			['fmt.Println(Remove([]int{7}, 0))', '[]']
		],
		solution: 'return append(xs[:i], xs[i+1:]...)',
		hints: [
			{
				fr: 'Un slice n’a pas de `delete` : il faut décaler d’un cran tout ce qui suit `i`.',
				en: 'A slice has no `delete`: everything after `i` has to shift down one slot.'
			},
			{
				fr: '`append` sait recopier un slice dans un autre : la tête `xs[:i]` et la queue `xs[i+1:]` avec `...`.',
				en: '`append` can recopy one slice into another: the head `xs[:i]` and the tail `xs[i+1:]` with `...`.'
			}
		],
		why: {
			fr: '`xs[:i]` et `xs[i+1:]` pointent dans le même tableau : `append` recopie la queue un cran plus bas, sur place, et la longueur du résultat recule de un.',
			en: '`xs[:i]` and `xs[i+1:]` point into the same array: `append` recopies the tail one slot down, in place, and the result is one element shorter.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Capacité ramenée à la longueur', en: 'Capacity cut down to length' },
		signature: 'func Exact(xs []int) []int {',
		prompt: {
			fr: 'Renvoie `xs` avec une capacité égale à sa longueur, pour qu’un `append` ultérieur ne puisse plus écrire dans le tableau d’origine.',
			en: 'Return `xs` with a capacity equal to its length, so that a later `append` can no longer write into the original array.'
		},
		examples: [
			[
				'base := []int{1, 2, 3}\nout := Exact(base)\nout = append(out, 9)\nfmt.Println(base)',
				'[1 2 3]'
			],
			['fmt.Println(len(Exact([]int{1, 2, 3})), cap(Exact([]int{1, 2, 3})))', '3 3'],
			['fmt.Println(Exact(nil))', '[]']
		],
		solution: 'return xs[:len(xs):len(xs)]',
		hints: [
			{
				fr: 'Une découpe ordinaire garde la capacité du parent : `append` peut alors écrire après la longueur, dans le tableau d’origine.',
				en: 'An ordinary cut keeps the parent’s capacity: `append` can then write past the length, into the original array.'
			},
			{
				fr: 'La forme à trois indices, `xs[début:fin:capacité]`, fixe la capacité du résultat.',
				en: 'The three-index form, `xs[low:high:capacity]`, sets the result’s capacity.'
			}
		],
		why: {
			fr: 'La forme à trois indices borne la capacité en plus de la longueur : le prochain `append` ne trouve plus de place et alloue un nouveau tableau au lieu d’écrire dans l’ancien.',
			en: 'The three-index form bounds the capacity as well as the length: the next `append` finds no room and allocates a new array instead of writing into the old one.'
		}
	})
];
