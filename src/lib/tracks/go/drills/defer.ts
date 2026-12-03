import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Compte à rebours', en: 'Countdown' },
		signature: 'func Countdown(n int) {',
		prompt: {
			fr: 'Affiche les entiers de `n` à 1, un par ligne, puis `fin` sur sa propre ligne.',
			en: 'Print the integers from `n` down to 1, one per line, then `fin` on its own line.'
		},
		examples: [
			['Countdown(2)', '2\n1\nfin'],
			['Countdown(0)', 'fin']
		],
		solution: [
			'defer fmt.Println("fin")',
			'for i := n; i >= 1; i-- {',
			'    fmt.Println(i)',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'L’ordre demandé se lit à l’envers : le dernier message est celui qui est différé, la boucle imprime le reste.',
				en: 'The requested order reads backwards: the last message is the deferred one, the loop prints the rest.'
			},
			{
				fr: '`defer fmt.Println("fin")` en première ligne, puis une boucle décroissante.',
				en: '`defer fmt.Println("fin")` on the first line, then a decreasing loop.'
			}
		],
		why: {
			fr: 'Le `defer` s’exécute à la sortie de la fonction : il passe donc après la boucle, quel que soit l’endroit où il est écrit.',
			en: 'The `defer` runs when the function returns: it therefore lands after the loop, wherever it is written.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Ordre des defers', en: 'Defer order' },
		signature: 'func Order() (out string) {',
		prompt: {
			fr: 'Construis la chaîne `123` en trois étapes : le `1` tout de suite, le `2` puis le `3` par deux `defer`.',
			en: 'Build the string `123` in three steps: the `1` immediately, then `2` and `3` through two `defer`s.'
		},
		examples: [
			['fmt.Println(Order())', '123'],
			['fmt.Println(len(Order()))', '3']
		],
		solution: [
			'defer func() { out += "3" }()',
			'out += "1"',
			'defer func() { out += "2" }()',
			'return out'
		].join('\n'),
		hints: [
			{
				fr: 'Le résultat est nommé : un `defer` peut encore l’allonger après le `return`.',
				en: 'The result is named: a `defer` can still extend it after the `return`.'
			},
			{
				fr: 'Déclarer le `3` avant le `1` et le `2` après, pour que l’ordre de pile donne `1`, `2`, `3`.',
				en: 'Declare the `3` before the `1` and the `2` after it, so the stack order gives `1`, `2`, `3`.'
			}
		],
		why: {
			fr: 'Les `defer` s’exécutent en ordre inverse de déclaration : le `3`, déclaré en premier, part en dernier.',
			en: 'The `defer`s run in reverse declaration order: the `3`, declared first, leaves last.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Attraper une panique', en: 'Catch a panic' },
		signature: 'func Safe(call func()) (ok bool) {',
		prompt: {
			fr: 'Appelle `call` et renvoie `true` si elle rend la main, `false` si elle panique.',
			en: 'Call `call` and return `true` if it returns, `false` if it panics.'
		},
		examples: [
			['fmt.Println(Safe(func() { panic("boom") }))', 'false'],
			['fmt.Println(Safe(func() {}))', 'true']
		],
		solution: ['defer func() { ok = recover() == nil }()', 'call()', 'return true'].join('\n'),
		hints: [
			{
				fr: '`recover` ne sert à rien sans `defer` : c’est le déroulement de la pile qui l’appelle.',
				en: '`recover` is useless without `defer`: the stack unwinding is what calls it.'
			},
			{
				fr: 'Un `defer` qui lit `recover()` et affecte le résultat nommé, puis l’appel à `call()`.',
				en: 'A `defer` that reads `recover()` and assigns the named result, then the call to `call()`.'
			}
		],
		why: {
			fr: '`recover()` rend `nil` quand la fonction se termine normalement : c’est ce `nil` qui distingue les deux cas.',
			en: '`recover()` returns `nil` when the function ends normally: that `nil` is what tells the two cases apart.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Afficher à l’envers', en: 'Print backwards' },
		signature: 'func Backwards(items []int) {',
		prompt: {
			fr: 'Affiche les entiers de `items` un par ligne, du dernier au premier, en utilisant un `defer` par élément.',
			en: 'Print the integers of `items` one per line, last to first, using one `defer` per element.'
		},
		examples: [
			['Backwards([]int{1, 2, 3})', '3\n2\n1'],
			['Backwards(nil)\nfmt.Println("rien")', 'rien']
		],
		solution: ['for _, v := range items {', '    defer fmt.Println(v)', '}'].join('\n'),
		hints: [
			{
				fr: 'Chaque tour peut empiler son propre affichage : la pile rend les éléments dans l’ordre inverse.',
				en: 'Each iteration can stack its own print: the stack hands the elements back in reverse order.'
			},
			{
				fr: 'Un `defer` par élément, posé dans le corps de la boucle : la valeur du tour est celle qui sera imprimée.',
				en: 'One `defer` per element, placed in the loop body: the iteration’s value is the one that will be printed.'
			}
		],
		why: {
			fr: 'La valeur passée au `defer` est celle du tour courant : chaque appel différé garde son propre `v`.',
			en: 'The value handed to the `defer` is the current iteration’s: every deferred call keeps its own `v`.'
		}
	})
];
