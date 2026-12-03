import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `(\'5\' as unknown as number) + 1` ?', en: 'What is `(\'5\' as unknown as number) + 1`?' },
		["'51'", '6', '51', 'NaN'],
		0,
		{
			fr: '`as` disparaît à la compilation : `\'5\'` reste une chaîne, et `+` concatène.',
			en: '`as` is gone after compilation: `\'5\'` stays a string, and `+` concatenates.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Combien de JavaScript produit `interface User { name: string }` ?',
			en: 'How much JavaScript does `interface User { name: string }` produce?'
		},
		[
			{ fr: 'Aucune ligne : l’interface est effacée.', en: 'None: the interface is erased.' },
			{ fr: 'Un objet `{ name: String }` exporté.', en: 'An exported `{ name: String }` object.' },
			{ fr: 'Une classe `User` sans méthode.', en: 'A `User` class with no method.' },
			{ fr: 'Une fonction de validation runtime.', en: 'A runtime validation function.' }
		],
		0,
		{
			fr: 'Une interface n’existe que pour le compilateur : rien à charger, rien à importer.',
			en: 'An interface exists for the compiler only: nothing to load, nothing to import.'
		}
	),
	q(
		'facile',
		{
			fr: '`const id = payload.id as string;` — que garantit ce `as` à l’exécution ?',
			en: '`const id = payload.id as string;` — what does that `as` guarantee at runtime?'
		},
		[
			{ fr: 'Rien : le cast est effacé.', en: 'Nothing: the cast is erased.' },
			{ fr: 'Une conversion vers `string`.', en: 'A conversion to `string`.' },
			{ fr: 'Un contrôle de type au runtime.', en: 'A runtime type check.' },
			{ fr: 'Une erreur si la valeur n’est pas une chaîne.', en: 'An error if the value is not a string.' }
		],
		0,
		{
			fr: '`as` est une assertion lue par le compilateur seulement : V8 ne voit que `payload.id`.',
			en: '`as` is an assertion only the compiler reads: V8 sees just `payload.id`.'
		}
	),
	q(
		'facile',
		{
			fr: '`import type { User } from \'./user.ts\';` — que fait-il à l’exécution ?',
			en: '`import type { User } from \'./user.ts\';` — what does it do at runtime?'
		},
		[
			{ fr: 'Rien : l’import est retiré du JavaScript.', en: 'Nothing: the import is dropped from the JavaScript.' },
			{ fr: 'Il charge le module et ignore l’export.', en: 'It loads the module and ignores the export.' },
			{ fr: 'Il lève une erreur si le fichier manque.', en: 'It throws if the file is missing.' },
			{ fr: 'Il devient un `require` paresseux.', en: 'It becomes a lazy `require`.' }
		],
		0,
		{
			fr: '`import type` ne déclare qu’un type : le code émis ne contient aucun import.',
			en: '`import type` declares a type only: the emitted code contains no import.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function head(s?: string) { return s!.length }` — que fait `head()` ?',
			en: '`function head(s?: string) { return s!.length }` — what does `head()` do?'
		},
		[
			{ fr: 'Lève un `TypeError`.', en: 'It throws a `TypeError`.' },
			{ fr: 'Renvoie `0`.', en: 'It returns `0`.' },
			{ fr: 'Renvoie `undefined`.', en: 'It returns `undefined`.' },
			{ fr: 'Refuse de compiler, donc rien ne s’exécute.', en: 'It refuses to compile, so nothing runs.' }
		],
		0,
		{
			fr: '`!` est effacé : `s` vaut `undefined` et lire `.length` dessus lève.',
			en: '`!` is erased: `s` is `undefined`, and reading `.length` on it throws.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function first<T>(xs: T[]): T { return xs[0] }` — que renvoie `first<number>([\'a\' as unknown as number])` ?',
			en: '`function first<T>(xs: T[]): T { return xs[0] }` — what does `first<number>([\'a\' as unknown as number])` return?'
		},
		["'a'", 'NaN', 'undefined', 'Un `TypeError`'],
		0,
		{
			fr: 'Les paramètres de type sont effacés : rien ne vérifie le contenu du tableau.',
			en: 'Type parameters are erased: nothing checks what the array holds.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`const o = { a: 1, b: 2 } satisfies { a: number };` — que contient `o` ?',
			en: '`const o = { a: 1, b: 2 } satisfies { a: number };` — what does `o` hold?'
		},
		[
			{ fr: 'Deux clés : `satisfies` ne retire rien.', en: 'Two keys: `satisfies` removes nothing.' },
			{ fr: 'Une seule clé : `b` est retirée.', en: 'One key: `b` is removed.' },
			{ fr: 'Deux clés, dans un objet gelé.', en: 'Two keys, in a frozen object.' },
			{ fr: 'Trois clés, dont `satisfies`.', en: 'Three keys, one of them `satisfies`.' }
		],
		0,
		{
			fr: '`satisfies` vérifie la forme sans toucher à la valeur : la clé en trop reste.',
			en: '`satisfies` checks the shape without touching the value: the extra key stays.'
		}
	),
	q(
		'moyen',
		{
			fr: '`declare const VERSION: string; console.log(VERSION);` — que se passe-t-il ?',
			en: '`declare const VERSION: string; console.log(VERSION);` — what happens?'
		},
		[
			{ fr: 'Un `ReferenceError` : `declare` ne crée rien.', en: 'A `ReferenceError`: `declare` creates nothing.' },
			{ fr: 'Il affiche `undefined`.', en: 'It prints `undefined`.' },
			{ fr: 'Il affiche `VERSION`.', en: 'It prints `VERSION`.' },
			{ fr: 'Le compilateur remplace `VERSION` par une chaîne.', en: 'The compiler replaces `VERSION` with a string.' }
		],
		0,
		{
			fr: '`declare` annonce un symbole fourni ailleurs : la déclaration disparaît, la variable n’existe pas.',
			en: '`declare` announces a symbol provided elsewhere: the declaration goes, the variable does not exist.'
		}
	),
	q(
		'moyen',
		{
			fr: '`interface Point { x: number; y: number }`, puis `const p: Point = { x: 1, y: 2 };` — que vaut `Object.keys(p)` ?',
			en: '`interface Point { x: number; y: number }`, then `const p: Point = { x: 1, y: 2 };` — what is `Object.keys(p)`?'
		},
		["['x', 'y']", '[]', "['x', 'y', '__proto__']", "['Point']"],
		0,
		{
			fr: 'L’annotation ne s’exécute pas : `p` est l’objet littéral, rien d’autre.',
			en: 'The annotation never runs: `p` is the object literal, nothing more.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi un `enum` est-il compilé alors qu’une `interface` disparaît ?',
			en: 'Why is an `enum` compiled while an `interface` disappears?'
		},
		[
			{
				fr: 'Un `enum` est une valeur : il produit un objet, l’interface n’est qu’un type.',
				en: 'An `enum` is a value: it produces an object, an interface is only a type.'
			},
			{ fr: 'Parce que les `enum` sont plus récents.', en: 'Because enums are newer.' },
			{ fr: 'Parce qu’une interface coûterait trop cher au runtime.', en: 'Because an interface would cost too much at runtime.' },
			{ fr: 'Parce qu’un `enum` est du JavaScript natif.', en: 'Because an enum is native JavaScript.' }
		],
		0,
		{
			fr: 'On lit un `enum` à l’exécution (`Http.Ok`) : il doit exister comme objet, mapping inverse compris.',
			en: 'An `enum` is read at runtime (`Http.Ok`): it must exist as an object, reverse mapping included.'
		}
	),
	q(
		'difficile',
		{
			fr: '`const d = \'2024-01-01\' as unknown as Date; d.getTime()` — que se passe-t-il ?',
			en: '`const d = \'2024-01-01\' as unknown as Date; d.getTime()` — what happens?'
		},
		[
			{ fr: 'Un `TypeError` : la chaîne n’a pas `getTime`.', en: 'A `TypeError`: the string has no `getTime`.' },
			{ fr: 'Un timestamp en millisecondes.', en: 'A timestamp in milliseconds.' },
			{ fr: '`NaN`.', en: '`NaN`.' },
			{ fr: 'Une erreur de syntaxe à la compilation.', en: 'A syntax error at compile time.' }
		],
		0,
		{
			fr: 'Deux `as` ne fabriquent pas un `Date` : la valeur reste la chaîne, sans la méthode.',
			en: 'Two `as` do not build a `Date`: the value stays the string, without the method.'
		}
	),
	q(
		'facile',
		{
			fr: '`let value: unknown = \'ok\'; (value as string).toUpperCase()` — que vaut l’expression ?',
			en: '`let value: unknown = \'ok\'; (value as string).toUpperCase()` — what is the expression?'
		},
		["'OK'", 'Un `TypeError`', 'undefined', "'ok'"],
		0,
		{
			fr: 'La valeur **est** déjà une chaîne : le cast lève seulement l’incertitude du compilateur.',
			en: 'The value **is** already a string: the cast only lifts the compiler’s doubt.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que devient `const fn = (x: number): number => x * 2` une fois les types effacés ?',
			en: 'What is left of `const fn = (x: number): number => x * 2` once the types are erased?'
		},
		[
			{ fr: '`const fn = (x) => x * 2`', en: '`const fn = (x) => x * 2`' },
			{ fr: 'Une fonction qui vérifie que `x` est un nombre.', en: 'A function that checks `x` is a number.' },
			{ fr: '`const fn = (x) => Number(x) * 2`', en: '`const fn = (x) => Number(x) * 2`' },
			{ fr: 'Rien : la fonction est retirée.', en: 'Nothing: the function is removed.' }
		],
		0,
		{
			fr: 'Les annotations de paramètre et de retour sont supprimées ; le corps, lui, est intact.',
			en: 'The parameter and return annotations are dropped; the body is untouched.'
		},
		{ mono: true }
	)
];
