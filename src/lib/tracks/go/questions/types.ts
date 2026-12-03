import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que contient `x` après `var x int` ?',
			en: 'What does `x` hold after `var x int`?'
		},
		['0', 'nil', 'Une valeur indéterminée', 'Une erreur de compilation'],
		0,
		{
			fr: 'Aucun type de base n’est `nil` : `var x int` vaut `0`, comme une chaîne vaut `""`.',
			en: 'No basic type is `nil`: `var x int` is `0`, just as a string is `""`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `var f float64 = 7 / 2` ?', en: 'What is `var f float64 = 7 / 2`?' },
		['3', '3.5', '4', 'Une erreur de compilation'],
		0,
		{
			fr: 'Les deux opérandes sont des constantes entières : la division est entière avant la conversion.',
			en: 'Both operands are integer constants: the division is an integer division before the conversion.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `len("héllo")` ?', en: 'What is `len("héllo")`?' },
		['6', '5', '7', 'Une erreur de compilation'],
		0,
		{
			fr: '`len` sur une chaîne compte les octets : `é` en occupe deux en UTF-8.',
			en: '`len` on a string counts bytes: `é` takes two in UTF-8.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `int(f)` avec `var f float64 = 9.99` ?',
			en: 'What is `int(f)` with `var f float64 = 9.99`?'
		},
		['9', '10', '9.99', 'Une erreur de compilation'],
		0,
		{
			fr: 'Sur une variable, la conversion vers `int` tronque : elle enlève la partie décimale au lieu d’arrondir.',
			en: 'On a variable, converting to `int` truncates: it drops the fractional part instead of rounding.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `len(s)` après `var s string` ?',
			en: 'What is `len(s)` after `var s string`?'
		},
		['0', 'nil', 'Une erreur de compilation : `s` n’est pas initialisée', 'Une valeur indéterminée'],
		0,
		{
			fr: 'La valeur zéro d’une chaîne est la chaîne vide, pas `nil` : `len` vaut `0` et l’affichage ne montre rien.',
			en: 'The zero value of a string is the empty string, not `nil`: `len` is `0` and printing shows nothing.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `len(string(\'é\'))` ?', en: 'What is `len(string(\'é\'))`?' },
		['2', '1', '4', 'Une erreur de compilation'],
		0,
		{
			fr: 'Convertir un `rune` en chaîne encode le caractère en UTF-8 : `é` prend deux octets.',
			en: 'Converting a `rune` to a string encodes the character in UTF-8: `é` takes two bytes.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que fait `var i int = 1.5` ?', en: 'What does `var i int = 1.5` do?' },
		[
			'Une erreur de compilation : la constante n’est pas entière',
			'`i` vaut 1',
			'`i` vaut 2',
			'`i` vaut 1.5'
		],
		0,
		{
			fr: 'Une constante non typée se convertit sans perte, sinon elle est refusée : pas de troncature silencieuse.',
			en: 'An untyped constant converts without loss or is rejected: no silent truncation.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `b` après `var b int8 = 127; b++` ?',
			en: 'What is `b` after `var b int8 = 127; b++`?'
		},
		['-128', '128', 'Une erreur à l’exécution : overflow', '127'],
		0,
		{
			fr: 'Les entiers se replient en silence : `int8` revient à la plus petite valeur possible.',
			en: 'Integers wrap silently: `int8` comes back to its smallest possible value.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `fmt.Println(b)` avec `var b byte = \'a\'` ?',
			en: 'What does `fmt.Println(b)` print with `var b byte = \'a\'`?'
		},
		['97', 'a', "'a'", "L'adresse de b"],
		0,
		{
			fr: '`byte` est un `uint8` : il s’affiche comme un nombre. Pour le caractère, convertir en `string`.',
			en: '`byte` is a `uint8`: it prints as a number. For the character, convert to `string`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `float64(1) / 3 * 3` ?', en: 'What is `float64(1) / 3 * 3`?' },
		['1', '0.9999999999999999', '3', '0'],
		0,
		{
			fr: '`1` se convertit en `1.0` avant la division : c’est une division flottante, et elle retombe sur 1.',
			en: '`1` becomes `1.0` before the division: it is a floating-point division, and it lands back on 1.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `a + b == 0.3` avec `var a, b float64 = 0.1, 0.2` ?',
			en: 'What is `a + b == 0.3` with `var a, b float64 = 0.1, 0.2`?'
		},
		['false', 'true', 'Une erreur de compilation', '0.30000000000000004'],
		0,
		{
			fr: 'Deux variables `float64` s’additionnent en binaire : `a + b` vaut `0.30000000000000004`, l’égalité est fausse.',
			en: 'Two `float64` variables add up in binary: `a + b` is `0.30000000000000004`, so the equality is false.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que fait `fmt.Println(constant)` avec `const constant = (1 << 62) * 4` ?',
			en: 'What does `fmt.Println(constant)` do with `const constant = (1 << 62) * 4`?'
		},
		[
			'Une erreur de compilation : la constante dépasse `int`',
			'Elle affiche 4611686018427387904',
			'Elle affiche 0',
			'Elle panique à l’exécution'
		],
		0,
		{
			fr: 'Les constantes ont une précision arbitraire, mais passer une constante non typée à `any` la force en `int` : 2⁶⁴ n’y tient pas.',
			en: 'Constants have arbitrary precision, but passing an untyped one to `any` forces it to `int`: 2⁶⁴ does not fit.'
		},
		{ mono: true }
	)
];
