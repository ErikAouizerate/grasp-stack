import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Aucune variable `notDeclared` n’existe : que vaut `typeof notDeclared` ?',
			en: 'No `notDeclared` variable exists: what is `typeof notDeclared`?'
		},
		["'undefined'", "'object'", "'null'", 'ReferenceError'],
		0,
		{
			fr: '`typeof` est le seul opérateur qui tolère un identifiant non déclaré ; écrit seul, `notDeclared` lèverait une `ReferenceError`.',
			en: '`typeof` is the only operator that tolerates an undeclared identifier; on its own, `notDeclared` would throw a `ReferenceError`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `f()` pour `const f = () => { a: 1 };` ?',
			en: 'What is `f()` for `const f = () => { a: 1 };`?'
		},
		['undefined', '{ a: 1 }', '1', 'TypeError'],
		0,
		{
			fr: 'Les accolades sont un corps de fonction, pas un objet : il faut `() => ({ a: 1 })` pour rendre l’objet.',
			en: 'The braces are a function body, not an object: returning the object takes `() => ({ a: 1 })`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que renvoie une fonction dont le corps est `return`, un saut de ligne, puis `42;` ?',
			en: 'What does a function return when its body is `return`, a line break, then `42;`?'
		},
		['undefined', '42', 'SyntaxError', 'ReferenceError'],
		0,
		{
			fr: 'L’insertion automatique de point-virgule ferme la ligne : `return` rend `undefined`, et `42;` n’est jamais atteint.',
			en: 'Automatic semicolon insertion closes the line: `return` yields `undefined`, and `42;` is never reached.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Avec `const f = (a, b) => [a, b]`, que vaut `f(1)` ?',
			en: 'With `const f = (a, b) => [a, b]`, what is `f(1)`?'
		},
		['[1, undefined]', '[1, null]', '[1]', 'TypeError'],
		0,
		{
			fr: 'Un argument manquant vaut `undefined` : rien ne lève, et le tableau garde ses deux cases.',
			en: 'A missing argument is `undefined`: nothing throws, and the array keeps both slots.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Avec `const greet = () => {}`, que vaut `greet.name` ?',
			en: 'With `const greet = () => {}`, what is `greet.name`?'
		},
		["'greet'", "''", "'anonymous'", 'ReferenceError'],
		0,
		{
			fr: 'Une fonction anonyme prend le nom de la variable qui la reçoit ; seule une valeur sans nom garde `name` à `""`.',
			en: 'An anonymous function takes the name of the variable that receives it; only a value with no name keeps `name` at `""`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait un appel `double(2)` placé avant la ligne `const double = (n) => n * 2;` ?',
			en: 'What does a `double(2)` call placed before the line `const double = (n) => n * 2;` do?'
		},
		['ReferenceError', 'NaN', '4', 'TypeError'],
		0,
		{
			fr: '`const` est hissé mais reste dans la zone morte tant que la ligne n’est pas passée : l’appel lève.',
			en: '`const` is hoisted but stays in the temporal dead zone until that line runs: the call throws.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `const f = (a, b = a + 1) => b`, que vaut `f(5)` ?',
			en: 'With `const f = (a, b = a + 1) => b`, what is `f(5)`?'
		},
		['6', '5', 'NaN', 'ReferenceError'],
		0,
		{
			fr: 'Les valeurs par défaut sont évaluées à chaque appel, de gauche à droite : `b` peut lire `a`.',
			en: 'Default values are evaluated at every call, left to right: `b` can read `a`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `const f = (a, b = 1, c) => 0`, que vaut `f.length` ?',
			en: 'With `const f = (a, b = 1, c) => 0`, what is `f.length`?'
		},
		['1', '3', '2', '0'],
		0,
		{
			fr: '`length` compte les paramètres avant le premier défaut, et s’arrête là : `c` n’est pas compté non plus.',
			en: '`length` counts the parameters before the first default and stops there: `c` is not counted either.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `function outer() { const inner = () => arguments[0]; return inner(); }`, que vaut `outer(7)` ?',
			en: 'With `function outer() { const inner = () => arguments[0]; return inner(); }`, what is `outer(7)`?'
		},
		['7', 'undefined', 'TypeError', 'ReferenceError'],
		0,
		{
			fr: 'Une fonction fléchée n’a pas d’`arguments` à elle : elle lit celui de la fonction qui l’englobe.',
			en: 'An arrow function has no `arguments` of its own: it reads the one of the function around it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `const fns = []; for (var i = 0; i < 3; i++) fns.push(() => i);`, que vaut `fns.map((fn) => fn())` ?',
			en: 'With `const fns = []; for (var i = 0; i < 3; i++) fns.push(() => i);`, what is `fns.map((fn) => fn())`?'
		},
		['[3, 3, 3]', '[0, 1, 2]', '[0, 0, 0]', '[2, 2, 2]'],
		0,
		{
			fr: 'Une fermeture capte la variable, pas sa valeur : les trois fonctions lisent le même `i`, qui vaut 3 après la boucle.',
			en: 'A closure captures the variable, not its value: all three functions read the same `i`, which is 3 once the loop ends.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `function f() { return typeof arguments.map; }`, que vaut `f(1, 2)` ?',
			en: 'With `function f() { return typeof arguments.map; }`, what is `f(1, 2)`?'
		},
		["'undefined'", "'function'", "'object'", "'array'"],
		0,
		{
			fr: '`arguments` est array-like, pas un tableau : il n’a pas `map`, et `Array.from(arguments)` en fabrique un.',
			en: '`arguments` is array-like, not an array: it has no `map`, and `Array.from(arguments)` builds one.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Avec `var x = 1;` puis `function f(a = x) { var x = 2; return a; }`, que vaut `f()` ?',
			en: 'With `var x = 1;` then `function f(a = x) { var x = 2; return a; }`, what is `f()`?'
		},
		['1', '2', 'undefined', 'ReferenceError'],
		0,
		{
			fr: 'Une liste de paramètres non simple crée sa propre portée : `a = x` lit le `x` extérieur, pas le `var x` du corps.',
			en: 'A non-simple parameter list gets its own scope: `a = x` reads the outer `x`, not the body’s `var x`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `[1, 2, 3].map(parseInt)` ?',
			en: 'What is `[1, 2, 3].map(parseInt)`?'
		},
		['[1, NaN, NaN]', '[1, 2, 3]', '[NaN, NaN, NaN]', 'TypeError'],
		0,
		{
			fr: '`map` passe trois arguments : `parseInt` reçoit l’index comme base, donc `parseInt(2, 1)` et `parseInt(3, 2)` rendent `NaN`.',
			en: '`map` passes three arguments: `parseInt` receives the index as its radix, so `parseInt(2, 1)` and `parseInt(3, 2)` return `NaN`.'
		},
		{ mono: true }
	)
];
