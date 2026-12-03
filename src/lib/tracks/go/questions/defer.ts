import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Dans quel ordre s’exécutent trois `defer` déclarés à la suite ?', en: 'In what order do three `defer` statements declared in a row run?' },
		['Le dernier déclaré d’abord, puis les autres en remontant', 'Dans l’ordre de déclaration', 'Dans un ordre indéterminé', 'Seulement le premier'],
		0,
		{
			fr: 'Les `defer` s’empilent : chaque appel différé passe en tête, donc l’ordre d’exécution est l’inverse de l’ordre d’écriture.',
			en: 'Deferred calls are stacked: each one goes on top, so execution order is the reverse of writing order.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Dans un `if`, un `defer` s’exécute quand ?',
			en: 'Inside an `if`, when does a `defer` run?'
		},
		[
			'À la sortie de la fonction, pas du bloc',
			'À la fin du bloc `if`',
			'Immédiatement',
			'Jamais, un `defer` dans un `if` est ignoré'
		],
		0,
		{
			fr: '`defer` est lié à la fonction, pas à la portée : un bloc, une boucle ou un `if` ne le déclenche pas.',
			en: '`defer` is tied to the function, not to a scope: a block, a loop or an `if` does not trigger it.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que font les `defer` quand la fonction panique ?', en: 'What do the `defer`s do when the function panics?' },
		['Ils s’exécutent, pendant le déroulement de la pile', 'Ils sont sautés', 'Seulement le premier', 'Seulement si `recover` est appelé'],
		0,
		{
			fr: 'Une panique déroule la pile en exécutant les `defer` de chaque fonction traversée : c’est là que `recover` peut agir.',
			en: 'A panic unwinds the stack running each function’s `defer`s: that is where `recover` can act.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche `x := 1; defer fmt.Println(x); x = 2` ?',
			en: 'What does `x := 1; defer fmt.Println(x); x = 2` print?'
		},
		['1', '2', 'Rien', 'Une erreur de compilation'],
		0,
		{
			fr: 'Les arguments d’un `defer` sont évalués à l’instruction, pas à l’exécution : `x` est copié à `1`.',
			en: 'The arguments of a `defer` are evaluated at the statement, not at execution: `x` is copied as `1`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `for _, name := range names { defer cleanup(name) }` ?',
			en: 'What does `for _, name := range names { defer cleanup(name) }` do?'
		},
		[
			'Elle empile tous les appels : ils s’exécutent à la sortie, à l’envers',
			'Elle appelle `cleanup` à chaque tour',
			'Elle n’appelle `cleanup` qu’une fois, pour la dernière valeur',
			'Elle ne compile pas'
		],
		0,
		{
			fr: 'Chaque tour ajoute un appel différé : une boucle de mille éléments en garde mille jusqu’au retour de la fonction.',
			en: 'Each iteration pushes a deferred call: a thousand-element loop keeps a thousand of them until the function returns.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `func f() (n int) { defer func() { n++ }(); return 3 }` ?',
			en: 'What does `func f() (n int) { defer func() { n++ }(); return 3 }` return?'
		},
		['4', '3', '0', 'Une erreur de compilation'],
		0,
		{
			fr: 'Avec un résultat nommé, `return 3` affecte `n` puis exécute les `defer` : l’incrément est donc renvoyé.',
			en: 'With a named result, `return 3` assigns `n` then runs the `defer`s: the increment is what comes back.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Qu’affiche `x := 1; defer func() { fmt.Println(x) }(); x = 2` ?',
			en: 'What does `x := 1; defer func() { fmt.Println(x) }(); x = 2` print?'
		},
		['2', '1', 'Rien', 'Une erreur de compilation'],
		0,
		{
			fr: 'La fonction anonyme capture la variable, pas sa valeur : elle lit `x` au moment où elle s’exécute.',
			en: 'The closure captures the variable, not its value: it reads `x` when it runs.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `for i := 0; i < 3; i++ { defer func() { fmt.Print(i) }() }` depuis Go 1.22 ?',
			en: 'What does `for i := 0; i < 3; i++ { defer func() { fmt.Print(i) }() }` do since Go 1.22?'
		},
		['Affiche 210', 'Affiche 012', 'Affiche 222', 'Affiche 000'],
		0,
		{
			fr: 'Depuis 1.22 la variable de boucle est recréée à chaque tour : chaque fermeture capture la sienne, et l’empilement inverse l’ordre.',
			en: 'Since 1.22 the loop variable is recreated per iteration: each closure captures its own, and the stack reverses the order.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `defer f.Close()` quand `f` est réaffecté ensuite ?',
			en: 'What does `defer f.Close()` do when `f` is reassigned afterwards?'
		},
		[
			'Elle ferme le `f` du moment du `defer` : le récepteur est évalué là',
			'Elle ferme le nouveau `f`',
			'Elle ne ferme rien',
			'Elle panique'
		],
		0,
		{
			fr: 'Le récepteur d’une méthode différée est évalué à l’instruction, comme les arguments : la cible est figée.',
			en: 'The receiver of a deferred method is evaluated at the statement, like the arguments: the target is frozen.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `x` après `x := 1; { x := 2; _ = x }` ?',
			en: 'What is `x` after `x := 1; { x := 2; _ = x }`?'
		},
		['1', '2', '0', 'Une erreur de compilation'],
		0,
		{
			fr: '`:=` dans un bloc intérieur déclare une nouvelle variable : l’extérieure n’est jamais touchée, c’est l’ombrage.',
			en: '`:=` inside an inner block declares a new variable: the outer one is never touched, that is shadowing.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Une goroutine panique. Que fait le `recover` du `defer` de la fonction qui l’a lancée ?',
			en: 'A goroutine panics. What does the `recover` in the defer of the function that launched it do?'
		},
		[
			'Rien : la panique n’appartient pas à sa pile, le programme meurt',
			'Elle l’attrape normalement',
			'Elle transforme la panique en erreur',
			'Elle attend la goroutine suivante'
		],
		0,
		{
			fr: '`recover` n’agit que sur la pile de la goroutine où il s’exécute : chaque goroutine qui peut paniquer a besoin de son propre `defer`.',
			en: '`recover` only acts on the stack of the goroutine running it: every goroutine that can panic needs its own `defer`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que renvoie `func f() (n int) { defer func() { n++ }(); defer func() { n *= 10 }(); return 1 }` ?',
			en: 'What does `func f() (n int) { defer func() { n++ }(); defer func() { n *= 10 }(); return 1 }` return?'
		},
		['11', '20', '1', '21'],
		0,
		{
			fr: 'Les `defer` passent à l’envers de leur déclaration : `n` vaut 1, `× 10` donne 10, puis `++` donne 11.',
			en: 'The `defer`s run in reverse declaration order: `n` is 1, `× 10` gives 10, then `++` gives 11.'
		},
		{ mono: true }
	)
];
