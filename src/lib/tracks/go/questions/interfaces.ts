import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`var p *int` puis `var a any = p` : que vaut `a == nil` ?',
			en: '`var p *int` then `var a any = p`: what is `a == nil`?'
		},
		['false', 'true', 'Une panique à l’exécution', 'Une erreur de compilation'],
		0,
		{
			fr: 'L’interface retient le type `*int` : elle n’est `nil` que sans type et sans valeur, donc `a` ne l’est pas.',
			en: 'The interface remembers the type `*int`: it is `nil` only without a type and without a value, so `a` is not.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `fmt.Println(a)` après `var a any` ?',
			en: 'What does `fmt.Println(a)` print after `var a any`?'
		},
		['<nil>', 'nil', '0', 'Une panique : fmt ne sait pas afficher une interface vide'],
		0,
		{
			fr: '`nil` seul n’a pas de type : `fmt` ne peut pas deviner comment l’afficher et écrit `<nil>`.',
			en: 'Lone `nil` has no type: `fmt` cannot guess how to print it and writes `<nil>`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`type Noiser interface { Noise() string }` et `func (Dog) Noise() string` : que fait `var n Noiser = Dog{}` ?',
			en: '`type Noiser interface { Noise() string }` and `func (Dog) Noise() string`: what does `var n Noiser = Dog{}` do?'
		},
		[
			{
				fr: 'Ça compile : Dog satisfait Noiser par ses méthodes, rien à déclarer',
				en: 'It compiles: Dog satisfies Noiser through its methods, nothing to declare'
			},
			{
				fr: 'Une erreur de compilation : Dog ne déclare pas implémenter Noiser',
				en: 'A compile error: Dog does not declare that it implements Noiser'
			},
			{
				fr: 'Ça ne compile que si Dog est un pointeur',
				en: 'It only compiles if Dog is a pointer'
			},
			{
				fr: 'Ça panique à l’exécution : n vaut nil',
				en: 'It panics at run time: n is nil'
			}
		],
		0,
		{
			fr: 'La satisfaction est structurelle : le *method set* est comparé au contrat, aucun mot-clé ne le déclare.',
			en: 'Satisfaction is structural: the method set is compared with the contract, and no keyword declares it.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que fait `var x int = 5; _ = x.(any)` ?',
			en: 'What does `var x int = 5; _ = x.(any)` do?'
		},
		[
			{
				fr: 'Une erreur de compilation : x n’est pas une interface',
				en: 'A compile error: x is not an interface'
			},
			{
				fr: 'x devient une any de valeur 5',
				en: 'x becomes an any holding 5'
			},
			{ fr: 'Une panique à l’exécution', en: 'A run-time panic' },
			'0'
		],
		0,
		{
			fr: 'Une assertion lit le type dynamique : elle n’existe que sur une valeur d’interface, jamais sur un type concret.',
			en: 'An assertion reads the dynamic type: it exists only on an interface value, never on a concrete type.'
		}
	),
	q(
		'facile',
		{
			fr: '`func (P) String() string { return "P!" }` : que fait `fmt.Println(a)` avec `var a any = P{1}` ?',
			en: '`func (P) String() string { return "P!" }`: what does `fmt.Println(a)` print with `var a any = P{1}`?'
		},
		['P!', '{1}', '&{1}', 'Une erreur de compilation'],
		0,
		{
			fr: '`fmt` teste `fmt.Stringer` sur la valeur qu’il reçoit, même rangée dans une `any` : la méthode est appelée.',
			en: '`fmt` checks `fmt.Stringer` on the value it receives, even boxed in an `any`: the method is called.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `n, ok := a.(int)` avec `var a any = "42"` ?',
			en: 'What does `n, ok := a.(int)` do with `var a any = "42"`?'
		},
		['0 false', '0 true', '42 true', 'Une panique'],
		0,
		{
			fr: 'La forme à deux résultats ne panique pas : elle rend la valeur zéro du type demandé et `false`, sans conversion.',
			en: 'The two-result form does not panic: it returns the zero value of the requested type and `false`, with no conversion.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`func (c *Counter) Inc()` avec `Incrementer interface { Inc() }` : que fait `var i Incrementer = Counter{}` ?',
			en: '`func (c *Counter) Inc()` with `Incrementer interface { Inc() }`: what does `var i Incrementer = Counter{}` do?'
		},
		[
			{
				fr: 'Une erreur de compilation : Inc a un récepteur pointeur',
				en: 'A compile error: Inc has a pointer receiver'
			},
			{
				fr: 'Ça compile : Counter{} est pris comme &Counter{}',
				en: 'It compiles: Counter{} is taken as &Counter{}'
			},
			{
				fr: 'Ça compile, mais Inc ne modifie rien',
				en: 'It compiles, but Inc changes nothing'
			},
			{ fr: 'Ça panique au premier appel', en: 'It panics on the first call' }
		],
		0,
		{
			fr: 'Le *method set* de `Counter` ne contient que les méthodes à récepteur valeur : `Inc` n’appartient qu’à `*Counter`.',
			en: 'The method set of `Counter` holds value-receiver methods only: `Inc` belongs to `*Counter` alone.'
		}
	),
	q(
		'moyen',
		{
			fr: '`var b *Box; var g interface{ Get() int } = b` : que vaut `g == nil, g.Get()` si `Get` gère le récepteur nil ?',
			en: '`var b *Box; var g interface{ Get() int } = b`: what is `g == nil, g.Get()` when `Get` handles a nil receiver?'
		},
		['false -1', 'true -1', 'true 0', 'Une panique : g vaut nil'],
		0,
		{
			fr: '`g` porte le type `*Box` : elle n’est pas `nil`, et un récepteur pointeur `nil` reste appelable tant que la méthode ne déréférence pas.',
			en: '`g` carries the type `*Box`: it is not `nil`, and a `nil` pointer receiver stays callable as long as the method does not dereference it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`var p *int; var a any = p` : dans quel `case` d’un type switch sur `a` tombe-t-on ?',
			en: '`var p *int; var a any = p`: which `case` of a type switch on `a` matches?'
		},
		[
			{ fr: 'case *int, avec v == nil', en: 'case *int, with v == nil' },
			'case nil',
			{ fr: 'case *int, avec v != nil', en: 'case *int, with v != nil' },
			{ fr: 'Aucun : le switch panique', en: 'None: the switch panics' }
		],
		0,
		{
			fr: 'Un `case nil` ne reçoit que l’interface sans type : celle qui porte `*int` tombe dans le `case *int`, avec une valeur `nil`.',
			en: 'A `case nil` only receives the type-less interface: the one carrying `*int` lands in `case *int`, with a `nil` value.'
		}
	),
	q(
		'moyen',
		{
			fr: '`ReadWriter` embarque `Reader` et `Writer`, `Pipe` a les deux méthodes : que fait `var r Reader = rw` ?',
			en: '`ReadWriter` embeds `Reader` and `Writer`, `Pipe` has both methods: what does `var r Reader = rw` do?'
		},
		[
			{
				fr: 'Ça compile : ReadWriter a toutes les méthodes de Reader',
				en: 'It compiles: ReadWriter has every method of Reader'
			},
			{
				fr: 'Une erreur de compilation : il faut une assertion rw.(Reader)',
				en: 'A compile error: an assertion rw.(Reader) is needed'
			},
			{
				fr: 'Une erreur de compilation : rw est une interface, pas un Pipe',
				en: 'A compile error: rw is an interface, not a Pipe'
			},
			{ fr: 'Ça panique : rw vaut nil', en: 'It panics: rw is nil' }
		],
		0,
		{
			fr: 'Embarquer une interface ajoute ses méthodes au *method set* : une valeur de `ReadWriter` est donc déjà une `Reader`.',
			en: 'Embedding an interface adds its methods to the method set: a `ReadWriter` value already is a `Reader`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que fait `fmt.Println(a == b)` avec `var a any = []int{1}; var b any = []int{1}` ?',
			en: 'What does `fmt.Println(a == b)` do with `var a any = []int{1}; var b any = []int{1}`?'
		},
		[
			{
				fr: 'Une panique à l’exécution : []int n’est pas comparable',
				en: 'A run-time panic: []int is not comparable'
			},
			'true',
			'false',
			{
				fr: 'Une erreur de compilation : []int n’est pas comparable',
				en: 'A compile error: []int is not comparable'
			}
		],
		0,
		{
			fr: 'Comparer deux `any` compare les types dynamiques puis les valeurs : une tranche n’est pas comparable, et le compilateur ne peut pas le voir.',
			en: 'Comparing two `any` compares the dynamic types then the values: a slice is not comparable, and the compiler cannot see it.'
		}
	),
	q(
		'difficile',
		{
			fr: '`boom` écrit `var p *MyErr; return p` et renvoie une `error` : que vaut `boom() == nil` ?',
			en: '`boom` writes `var p *MyErr; return p` and returns an `error`: what is `boom() == nil`?'
		},
		['false', 'true', 'Une panique à l’exécution', 'Une erreur de compilation'],
		0,
		{
			fr: 'Le retour range le pointeur `nil` dans une interface : l’erreur porte le type `*MyErr`, donc elle n’est pas `nil`.',
			en: 'The return boxes the `nil` pointer in an interface: the error carries the type `*MyErr`, so it is not `nil`.'
		},
		{ mono: true }
	)
];
