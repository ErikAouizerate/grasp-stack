import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une fonction surchargée trois fois : quelle signature s’exécute ?',
			en: 'A function overloaded three times: which signature runs?'
		},
		[
			{ fr: 'Celle du corps, la seule qui soit compilée.', en: 'The body’s, the only one that is compiled.' },
			{ fr: 'Celle qui correspond aux arguments reçus.', en: 'The one matching the arguments received.' },
			{ fr: 'La première déclarée.', en: 'The first declared.' },
			{ fr: 'Les trois, dans l’ordre.', en: 'The three, in order.' }
		],
		0,
		{
			fr: 'Les signatures de surcharge sont des types : le corps, lui, doit gérer tous les cas.',
			en: 'Overload signatures are types: the body has to handle every case.'
		}
	),
	q(
		'facile',
		{
			fr: '`function f(a?: number, b: number)` — que dit le compilateur ?',
			en: '`function f(a?: number, b: number)` — what does the compiler say?'
		},
		[
			{ fr: 'Erreur : un optionnel ne peut pas précéder un obligatoire.', en: 'Error: an optional cannot come before a required one.' },
			{ fr: 'Il accepte, `a` vaut `undefined` si absent.', en: 'It accepts, `a` is `undefined` when absent.' },
			{ fr: 'Il accepte et déplace `a` après `b`.', en: 'It accepts and moves `a` after `b`.' },
			{ fr: 'Erreur : `a` doit avoir une valeur par défaut.', en: 'Error: `a` must have a default value.' }
		],
		0,
		{
			fr: 'Un appel peut omettre la fin des arguments, pas le milieu : l’optionnel doit être le dernier.',
			en: 'A call can omit the end of the argument list, not the middle: optionals go last.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function f(a = 2)` : quel est le type de `a` dans le corps ?',
			en: '`function f(a = 2)`: what is the type of `a` inside the body?'
		},
		['number', 'number | undefined', 'any', '2'],
		0,
		{
			fr: 'Le défaut garantit une valeur : dans le corps, `a` est un `number`, jamais `undefined`.',
			en: 'The default guarantees a value: inside the body `a` is a `number`, never `undefined`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`function price(this: { base: number }, factor: number)` — que devient le paramètre `this` ?',
			en: '`function price(this: { base: number }, factor: number)` — what becomes of the `this` parameter?'
		},
		[
			{ fr: 'Il est effacé : c’est le site d’appel qui fournit `this`.', en: 'It is erased: the call site provides `this`.' },
			{ fr: 'Il devient le premier argument réel.', en: 'It becomes the first real argument.' },
			{ fr: 'Il est lié à l’objet du module.', en: 'It is bound to the module object.' },
			{ fr: 'Il devient `undefined` si absent.', en: 'It becomes `undefined` when absent.' }
		],
		0,
		{
			fr: '`this` est un paramètre factice : rien n’est passé, `price.call(obj, 2)` décide de tout.',
			en: '`this` is a phantom parameter: nothing is passed, `price.call(obj, 2)` decides everything.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une fonction typée `() => void` peut-elle rendre une valeur ?',
			en: 'Can a function typed `() => void` return a value?'
		},
		[
			{ fr: 'Oui, le `void` interdit seulement d’utiliser le retour.', en: 'Yes, `void` only forbids using the return value.' },
			{ fr: 'Non, il faut écrire `return;`.', en: 'No, `return;` is required.' },
			{ fr: 'Non, le retour devient `never`.', en: 'No, the return becomes `never`.' },
			{ fr: 'Oui, et l’appelant peut lire la valeur.', en: 'Yes, and the caller can read the value.' }
		],
		0,
		{
			fr: '`void` en type de retour d’un callback autorise tout retour : il signale que personne ne le lit.',
			en: '`void` as a callback’s return type allows any return: it signals that nobody reads it.'
		}
	),
	q(
		'moyen',
		{
			fr: '`type R = ReturnType<typeof makeUser>` — à quoi sert ce type utilitaire ?',
			en: '`type R = ReturnType<typeof makeUser>` — what is that utility type for?'
		},
		[
			{ fr: 'À récupérer le type de retour d’une fonction, sans le réécrire.', en: 'To recover a function’s return type, without rewriting it.' },
			{ fr: 'À appeler la fonction au runtime.', en: 'To call the function at runtime.' },
			{ fr: 'À récupérer les paramètres de la fonction.', en: 'To recover the function’s parameters.' },
			{ fr: 'À convertir la fonction en classe.', en: 'To convert the function into a class.' }
		],
		0,
		{
			fr: '`typeof func` donne son type, `ReturnType` en extrait le retour : rien ne s’exécute.',
			en: '`typeof func` gives its type, `ReturnType` extracts the return: nothing runs.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Avec `strictFunctionTypes`, pourquoi une méthode de classe accepte-t-elle un paramètre plus large que la fonction fléchée équivalente l’interdit-elle ?',
			en: 'With `strictFunctionTypes`, why does a class method accept a wider parameter where the equivalent arrow function forbids it?'
		},
		[
			{ fr: 'Les paramètres de méthode restent bivariants, les fonctions sont contravarinats.', en: 'Method parameters stay bivariant, functions are contravariant.' },
			{ fr: 'Les méthodes ignorent le mode strict.', en: 'Methods ignore strict mode.' },
			{ fr: 'Un `this` implicite change la signature.', en: 'An implicit `this` changes the signature.' },
			{ fr: 'Les méthodes sont toujours génériques.', en: 'Methods are always generic.' }
		],
		0,
		{
			fr: 'La bivariance des méthodes est une exception historique, gardée pour les tableaux et les classes.',
			en: 'Method bivariance is a historical exception, kept for arrays and classes.'
		}
	),
	q(
		'facile',
		{
			fr: '`function sum(...values: number[]): number` — comment s’écrit l’appel ?',
			en: '`function sum(...values: number[]): number` — how is it called?'
		},
		[
			{ fr: '`sum(1, 2, 3)` : les restes arrivent en tableau.', en: '`sum(1, 2, 3)`: the rest arrives as an array.' },
			{ fr: '`sum([1, 2, 3])` seulement.', en: '`sum([1, 2, 3])` only.' },
			{ fr: '`sum(1, [2, 3])`.', en: '`sum(1, [2, 3])`.' },
			{ fr: '`sum({ values: [1, 2, 3] })`.', en: '`sum({ values: [1, 2, 3] })`.' }
		],
		0,
		{
			fr: '`...` collecte les arguments restants : la fonction reçoit un vrai tableau, pas un objet `arguments`.',
			en: '`...` collects the remaining arguments: the function gets a real array, not an `arguments` object.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Avec `strictFunctionTypes`, `const f: (n: number) => void = (n: number | string) => {}` compile-t-il ?',
			en: 'With `strictFunctionTypes`, does `const f: (n: number) => void = (n: number | string) => {}` compile?'
		},
		[
			{ fr: 'Oui : un paramètre plus large est acceptable.', en: 'Yes: a wider parameter is acceptable.' },
			{ fr: 'Non : le paramètre doit être exactement `number`.', en: 'No: the parameter must be exactly `number`.' },
			{ fr: 'Non : il faut `unknown`.', en: 'No: `unknown` is required.' },
			{ fr: 'Oui, mais l’appel échoue à l’exécution.', en: 'Yes, but the call fails at runtime.' }
		],
		0,
		{
			fr: 'Un callback qui accepte plus de choses peut remplacer celui qui en accepte moins : la flèche va dans ce sens.',
			en: 'A callback accepting more can stand in for one accepting less: the arrow points that way.'
		}
	),
	q(
		'facile',
		{
			fr: '`double(2)` avant la ligne `function double(n: number) { ... }` : que se passe-t-il ?',
			en: '`double(2)` before the `function double(n: number) { ... }` line: what happens?'
		},
		[
			{ fr: 'Ça marche : la déclaration est hissée.', en: 'It works: the declaration is hoisted.' },
			{ fr: 'Erreur : la fonction n’existe pas encore.', en: 'Error: the function does not exist yet.' },
			{ fr: 'Erreur : TypeScript refuse l’usage avant déclaration.', en: 'Error: TypeScript refuses use before declaration.' },
			{ fr: '`undefined`', en: '`undefined`' }
		],
		0,
		{
			fr: 'Une déclaration de fonction est hissée à l’exécution ; une `const` fléchée, elle, ne l’est pas.',
			en: 'A function declaration is hoisted at runtime; an arrow `const` is not.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function f(x?: number)` appelé avec `f()` : que vaut `x` dans le corps ?',
			en: '`function f(x?: number)` called as `f()`: what is `x` inside the body?'
		},
		['undefined', '0', 'NaN', 'Une erreur'],
		0,
		{
			fr: '`?` veut dire `number | undefined` : sans défaut, l’absence arrive telle quelle.',
			en: '`?` means `number | undefined`: with no default, the absence arrives as is.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`function assertString(value: unknown): asserts value is string` — que fait cette signature ?',
			en: '`function assertString(value: unknown): asserts value is string` — what does that signature do?'
		},
		[
			{ fr: 'Elle rétrécit la valeur pour l’appelant, sans retour.', en: 'It narrows the value for the caller, with no return.' },
			{ fr: 'Elle rend un booléen.', en: 'It returns a boolean.' },
			{ fr: 'Elle convertit la valeur en chaîne.', en: 'It converts the value to a string.' },
			{ fr: 'Elle rend `never` quand le test échoue.', en: 'It returns `never` when the check fails.' }
		],
		0,
		{
			fr: '`asserts` est une signature d’assertion : après l’appel, le compilateur sait, le runtime ignore tout.',
			en: '`asserts` is an assertion signature: after the call the compiler knows, the runtime knows nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi une fonction fléchée ne peut-elle pas être une méthode d’objet avec `this` ?',
			en: 'Why can an arrow function not be an object method relying on `this`?'
		},
		[
			{ fr: 'Son `this` vient de la portée de définition, pas de l’appel.', en: 'Its `this` comes from the defining scope, not the call.' },
			{ fr: 'Une fléchée ne peut pas être stockée dans un objet.', en: 'An arrow cannot be stored in an object.' },
			{ fr: 'TypeScript l’interdit en mode strict.', en: 'TypeScript forbids it in strict mode.' },
			{ fr: 'Elle perd `arguments` seulement.', en: 'It only loses `arguments`.' }
		],
		0,
		{
			fr: 'Une fléchée capture `this` là où elle est écrite : dans un objet, ce n’est pas l’objet.',
			en: 'An arrow captures `this` where it is written: inside an object literal, that is not the object.'
		}
	)
];
