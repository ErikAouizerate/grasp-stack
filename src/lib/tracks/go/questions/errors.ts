import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `errors.New("boom") == errors.New("boom")` ?', en: 'What is `errors.New("boom") == errors.New("boom")`?' },
		['false', 'true', { fr: 'Une erreur de compilation', en: 'A compile error' }, { fr: 'Une panique', en: 'A panic' }],
		0,
		{
			fr: '`errors.New` rend un pointeur vers une erreur neuve : deux erreurs qui affichent le même texte restent deux valeurs distinctes.',
			en: '`errors.New` returns a pointer to a fresh error: two errors that print the same text are still two distinct values.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche `fmt.Println(fmt.Errorf("load: %w", io.EOF))` ?',
			en: 'What does `fmt.Println(fmt.Errorf("load: %w", io.EOF))` print?'
		},
		['load: EOF', 'EOF', 'load: <nil>', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`%w` écrit le message de l’erreur enveloppée après le préfixe, et garde l’erreur elle-même dans la chaîne.',
			en: '`%w` writes the wrapped error’s message after the prefix, and keeps the error itself in the chain.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Qu’affiche `fmt.Println(err)` avec `var err error` ?', en: 'What does `fmt.Println(err)` print, with `var err error`?' },
		['<nil>', 'nil', '(nil)', { fr: 'Rien du tout', en: 'Nothing at all' }],
		0,
		{
			fr: 'Une interface `nil` s’affiche `<nil>` : `fmt.Println` distingue une valeur absente d’une chaîne vide.',
			en: 'A `nil` interface prints as `<nil>`: `fmt.Println` tells an absent value apart from an empty string.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche un `defer func() { fmt.Println(recover()) }()` après `panic("boom")` ?',
			en: 'What does a `defer func() { fmt.Println(recover()) }()` print after `panic("boom")`?'
		},
		['boom', 'panic: boom', '"boom"', '<nil>'],
		0,
		{
			fr: '`recover` rend la valeur passée à `panic`, telle quelle : ici une chaîne, que `Println` affiche sans guillemets.',
			en: '`recover` returns the value given to `panic`, as is: here a string, which `Println` prints without quotes.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche `fmt.Println(errors.Unwrap(errors.New("boom")))` ?',
			en: 'What does `fmt.Println(errors.Unwrap(errors.New("boom")))` print?'
		},
		['<nil>', 'boom', 'nil', { fr: 'Une panique', en: 'A panic' }],
		0,
		{
			fr: '`Unwrap` lit une méthode `Unwrap() error` : `errors.New` n’en a pas, donc la chaîne s’arrête et `Unwrap` rend `nil`.',
			en: '`Unwrap` reads an `Unwrap() error` method: `errors.New` has none, so the chain ends and `Unwrap` returns `nil`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`p` est un `*MyErr` qui vaut `nil`, et sa méthode `Error` rend `"mine"` sans déréférencer. Qu’affiche `fmt.Println(error(p))` ?',
			en: '`p` is a `*MyErr` that is `nil`, and its `Error` method returns `"mine"` without dereferencing. What does `fmt.Println(error(p))` print?'
		},
		['mine', '<nil>', 'nil', { fr: 'Une panique', en: 'A panic' }],
		0,
		{
			fr: 'L’interface porte un type et une valeur `nil` : elle n’est pas `nil` elle-même, donc `Println` appelle `Error`.',
			en: 'The interface carries a type and a `nil` value: it is not `nil` itself, so `Println` calls `Error`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `err := fmt.Errorf("wrap: %v", io.EOF)`, que vaut `errors.Is(err, io.EOF)` ?',
			en: 'With `err := fmt.Errorf("wrap: %v", io.EOF)`, what is `errors.Is(err, io.EOF)`?'
		},
		['false', 'true', { fr: 'Une erreur de compilation', en: 'A compile error' }, { fr: 'Une panique', en: 'A panic' }],
		0,
		{
			fr: '`%v` recopie le message et ne garde pas l’erreur : le résultat n’a pas de méthode `Unwrap` et la chaîne s’arrête là.',
			en: '`%v` copies the message and does not keep the error: the result has no `Unwrap` method and the chain stops there.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `err := fmt.Errorf("db: %w", ErrNotFound)`, qu’affiche `fmt.Println(err == ErrNotFound, errors.Is(err, ErrNotFound))` ?',
			en: 'With `err := fmt.Errorf("db: %w", ErrNotFound)`, what does `fmt.Println(err == ErrNotFound, errors.Is(err, ErrNotFound))` print?'
		},
		['false true', 'true true', 'false false', 'true false'],
		0,
		{
			fr: '`==` compare l’enveloppe extérieure à la sentinelle ; `Is` descend la chaîne jusqu’à retrouver la sentinelle.',
			en: '`==` compares the outer wrapper with the sentinel; `Is` walks the chain down to the sentinel.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `var target *MyErr` et un `err` qui enveloppe un `*MyErr`, que fait `errors.As(err, target)` ?',
			en: 'With `var target *MyErr` and an `err` that wraps a `*MyErr`, what does `errors.As(err, target)` do?'
		},
		[
			{ fr: 'Elle panique : errors.As veut l’adresse de la cible', en: 'It panics: errors.As wants the target’s address' },
			'false',
			'true',
			{ fr: 'Elle renvoie une erreur', en: 'It returns an error' }
		],
		0,
		{
			fr: '`As` écrit dans la cible : il lui faut un pointeur non nul vers la variable, donc `&target` et non `target`.',
			en: '`As` writes into the target: it needs a non-nil pointer to the variable, so `&target`, not `target`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`recover()` est appelé par une fonction intermédiaire, elle-même appelée depuis le `defer`. Que rend-il ?',
			en: '`recover()` is called by an intermediate function, itself called from the `defer`. What does it return?'
		},
		[
			'nil',
			'boom',
			{ fr: 'La valeur de la panique, et la panique s’arrête', en: 'The panic value, and the panic stops' },
			{ fr: 'Une erreur de compilation', en: 'A compile error' }
		],
		0,
		{
			fr: '`recover` ne rend la panique qu’appelé directement par la fonction déférée : sinon il rend `nil` et la panique continue.',
			en: '`recover` only returns the panic when called directly by the deferred function: otherwise it returns `nil` and the panic goes on.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `fmt.Errorf("%w", nil) == nil` ?', en: 'What is `fmt.Errorf("%w", nil) == nil`?' },
		['false', 'true', { fr: 'Une erreur de compilation', en: 'A compile error' }, { fr: 'Une panique', en: 'A panic' }],
		0,
		{
			fr: 'Un opérande `nil` n’est pas enveloppable : le verbe écrit `%!w(<nil>)` et l’erreur rendue n’est pas nulle.',
			en: 'A `nil` operand cannot be wrapped: the verb writes `%!w(<nil>)` and the returned error is not nil.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Avec `err := fmt.Errorf("%w / %w", io.EOF, strconv.ErrRange)`, que vaut `errors.Is(err, strconv.ErrRange)` ?',
			en: 'With `err := fmt.Errorf("%w / %w", io.EOF, strconv.ErrRange)`, what is `errors.Is(err, strconv.ErrRange)`?'
		},
		[
			'true',
			'false',
			{ fr: 'Une erreur de compilation : le verbe ne s’écrit qu’une fois', en: 'A compile error: the verb can appear only once' },
			{ fr: 'Une panique à l’exécution', en: 'A panic at run time' }
		],
		0,
		{
			fr: 'Depuis Go 1.20, `%w` accepte plusieurs opérandes : l’erreur porte `Unwrap() []error` et `Is` parcourt les deux branches.',
			en: 'Since Go 1.20, `%w` takes several operands: the error carries `Unwrap() []error` and `Is` walks both branches.'
		},
		{ mono: true }
	)
];
