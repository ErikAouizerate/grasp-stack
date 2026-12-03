import { q } from './helpers.ts';

/**
 * Pièges: the grab bag of mechanisms that survive a careful read. Shadowing,
 * the scope `break` leaves, the copy `range` makes, the remainders of an
 * integer division. Each answer was run through the host toolchain before it
 * was written here.
 */
export const questions = [
	q(
		'facile',
		{
			fr: 'Que s’affiche-t-il ? `x := 1` puis `switch x { case 1: fmt.Print(1) ; case 2: fmt.Print(2) }`',
			en: 'What is printed? `x := 1` then `switch x { case 1: fmt.Print(1) ; case 2: fmt.Print(2) }`'
		},
		['1', '12', '2', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: 'Go ne tombe pas dans le `case` suivant : chaque `case` se termine tout seul, le `break` est implicite.',
			en: 'Go does not fall into the next `case`: each `case` ends on its own, the `break` is implicit.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `s` après `for _, v := range s { v *= 2 }`, avec `s := []int{1, 2, 3}` ?',
			en: 'What is `s` after `for _, v := range s { v *= 2 }`, with `s := []int{1, 2, 3}`?'
		},
		['[1 2 3]', '[2 4 6]', '[0 0 0]', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`v` est une copie de l’élément : le multiplier ne change que la variable de boucle, la slice garde ses valeurs.',
			en: '`v` is a copy of the element: multiplying it only changes the loop variable, the slice keeps its values.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`var err error`, puis dans un bloc `if` : `err := errors.New("boom")`. Que fait le `if err != nil` qui suit le bloc ?',
			en: '`var err error`, then inside an `if` block: `err := errors.New("boom")`. What does the `if err != nil` after the block test?'
		},
		[
			{
				fr: 'Il est faux : le `err` du dehors vaut toujours `nil`',
				en: 'It is false: the outer `err` is still `nil`'
			},
			{ fr: 'Il est vrai : `err` porte « boom »', en: 'It is true: `err` carries "boom"' },
			{ fr: 'Le programme ne compile pas', en: 'The program does not compile' },
			{ fr: 'Le programme panique', en: 'The program panics' }
		],
		0,
		{
			fr: '`:=` déclare une variable neuve dans le bloc : elle meurt à la fin du bloc et le `err` du dehors n’a pas bougé.',
			en: '`:=` declares a fresh variable inside the block: it dies at the end of the block and the outer `err` never moved.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que fait le compilateur devant `x := 42` déclaré dans une fonction et jamais relu ?',
			en: 'What does the compiler do with `x := 42` declared in a function and never read again?'
		},
		[
			{
				fr: 'Il refuse de compiler : variable déclarée et jamais utilisée',
				en: 'It refuses to compile: declared and not used'
			},
			{ fr: 'Il émet un avertissement et continue', en: 'It emits a warning and carries on' },
			{ fr: 'Il efface la variable du programme', en: 'It erases the variable from the program' },
			{ fr: 'Rien : c’est une constante déguisée', en: 'Nothing: it is a constant in disguise' }
		],
		0,
		{
			fr: 'Une variable locale jamais lue est une erreur de compilation ; `_ = x` la marque utilisée quand c’est volontaire.',
			en: 'A local variable that is never read is a compile error; `_ = x` marks it used when that is deliberate.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que valent `-7 / 2` et `-7 % 2` ?',
			en: 'What are `-7 / 2` and `-7 % 2`?'
		},
		['-3 -1', '-4 -1', '-3 1', '-4 1'],
		0,
		{
			fr: 'La division entière tronque vers zéro et le reste garde le signe du dividende : `-7 % 2` est négatif.',
			en: 'Integer division truncates toward zero and the remainder keeps the dividend’s sign: `-7 % 2` is negative.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que s’affiche-t-il ? `x := 1` puis `switch x { case 1: fmt.Print(1) ; fallthrough ; case 2: fmt.Print(2) }`',
			en: 'What is printed? `x := 1` then `switch x { case 1: fmt.Print(1) ; fallthrough ; case 2: fmt.Print(2) }`'
		},
		['12', '1', '2', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`fallthrough` exécute le `case` suivant sans tester sa valeur : le 2 sort alors que `x` vaut 1.',
			en: '`fallthrough` runs the next `case` without testing its value: the 2 prints even though `x` is 1.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que s’affiche-t-il ? `for i := 0; i < 3; i++ { switch i { case 1: break } ; fmt.Print(i) }`',
			en: 'What is printed? `for i := 0; i < 3; i++ { switch i { case 1: break } ; fmt.Print(i) }`'
		},
		['012', '02', '0', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`break` sort du `switch`, pas de la boucle : le `fmt.Print` qui suit le `switch` s’exécute quand même.',
			en: '`break` leaves the `switch`, not the loop: the `fmt.Print` after the `switch` runs all the same.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait la seconde ligne ? `n, err := 1, error(nil)` puis `n, err := 2, error(nil)`',
			en: 'What does the second line do? `n, err := 1, error(nil)` then `n, err := 2, error(nil)`'
		},
		[
			{
				fr: 'Erreur de compilation : aucune nouvelle variable à gauche de `:=`',
				en: 'Compile error: no new variables on the left of `:=`'
			},
			{ fr: 'Elle écrase `n` : `n` vaut 2', en: 'It overwrites `n`: `n` is 2' },
			{ fr: 'Elle est ignorée : `n` vaut 1', en: 'It is ignored: `n` is 1' },
			{
				fr: 'Elle redéclare les deux variables dans un nouveau bloc',
				en: 'It redeclares both variables in a new block'
			}
		],
		0,
		{
			fr: '`:=` exige au moins une variable neuve : `n` et `err` existent déjà dans ce bloc, donc la ligne est refusée.',
			en: '`:=` requires at least one new variable: `n` and `err` already exist in this block, so the line is rejected.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que coûte `s += w` répété dans une boucle sur 10 000 mots ?',
			en: 'What does `s += w` repeated in a loop over 10 000 words cost?'
		},
		[
			{
				fr: 'Une allocation et une recopie par tour : le total est quadratique',
				en: 'One allocation and one copy per turn: the total is quadratic'
			},
			{
				fr: 'Une seule allocation, réutilisée par le compilateur',
				en: 'A single allocation, reused by the compiler'
			},
			{ fr: 'Rien : `+=` écrit dans la chaîne en place', en: 'Nothing: `+=` writes into the string in place' },
			{
				fr: 'Rien ne compile : `+=` n’existe pas pour les chaînes',
				en: 'It does not compile: `+=` does not exist for strings'
			}
		],
		0,
		{
			fr: 'Une chaîne est immuable : `+=` alloue une chaîne neuve et recopie l’ancienne, donc n tours copient n² octets.',
			en: 'A string is immutable: `+=` allocates a new string and copies the old one, so n turns copy n² bytes.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que s’affiche-t-il pour `n := 150` ? `switch { case n > 0: fmt.Print(1) ; case n > 100: fmt.Print(2) }`',
			en: 'What is printed for `n := 150`? `switch { case n > 0: fmt.Print(1) ; case n > 100: fmt.Print(2) }`'
		},
		['1', '2', '12', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: 'Les `case` d’un `switch` sans expression sont testés dans l’ordre : `n > 0` attrape 150 avant `n > 100`.',
			en: 'The `case`s of a `switch` with no expression are tested in order: `n > 0` catches 150 before `n > 100`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `MB` ? `const ( _ = iota ; KB = 1 << (10 * iota) ; MB )`',
			en: 'What is `MB`? `const ( _ = iota ; KB = 1 << (10 * iota) ; MB )`'
		},
		['1048576', '1024', '1', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`iota` compte les lignes du bloc `const`, `_` compris : `KB` a `iota == 1`, `MB` a `iota == 2`.',
			en: '`iota` counts the lines of the `const` block, `_` included: `KB` has `iota == 1`, `MB` has `iota == 2`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que s’affiche-t-il ? `a := [2]int{1, 2}` puis `for i, v := range a { if i == 0 { a[1] = 9 } ; fmt.Print(v) }`',
			en: 'What is printed? `a := [2]int{1, 2}` then `for i, v := range a { if i == 0 { a[1] = 9 } ; fmt.Print(v) }`'
		},
		['12', '19', '99', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`range` recopie le tableau une fois, avant la boucle : le 9 écrit dans `a` n’atteint jamais la copie parcourue — sur une slice, le second tour lirait 9.',
			en: '`range` copies the array once, before the loop: the 9 written into `a` never reaches the copy being walked — over a slice, the second turn would read 9.'
		},
		{ mono: true }
	)
];
