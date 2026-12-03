import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`function id<T>(x: T): T { return x }` — quel est le type de `id(\'a\')` ?',
			en: '`function id<T>(x: T): T { return x }` — what is the type of `id(\'a\')`?'
		},
		["'a'", 'string', 'T', 'any'],
		0,
		{
			fr: 'Le paramètre de type est inféré de l’argument : le littéral est conservé, sans élargissement.',
			en: 'The type parameter is inferred from the argument: the literal is kept, with no widening.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Et pour `id<string>(\'a\')` ?',
			en: 'And for `id<string>(\'a\')`?'
		},
		['string', "'a'", 'T', 'unknown'],
		0,
		{
			fr: 'Un argument de type explicite remplace l’inférence : `T` vaut `string`, le littéral est élargi.',
			en: 'An explicit type argument replaces inference: `T` is `string`, the literal widens.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'À quoi sert `T extends { length: number }` ?',
			en: 'What is `T extends { length: number }` for?'
		},
		[
			{ fr: 'À n’accepter que les types qui ont une propriété `length`.', en: 'To accept only the types that have a `length` property.' },
			{ fr: 'À imposer que `T` soit un tableau.', en: 'To require `T` to be an array.' },
			{ fr: 'À convertir `T` en `number`.', en: 'To convert `T` into `number`.' },
			{ fr: 'À rendre `T` optionnel.', en: 'To make `T` optional.' }
		],
		0,
		{
			fr: 'La contrainte ouvre le corps : `T` reste générique, mais son `length` devient lisible.',
			en: 'The constraint opens the body: `T` stays generic, but its `length` becomes readable.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function pluck<T, K extends keyof T>(xs: T[], key: K): T[K][]` — que représente `T[K]` ?',
			en: '`function pluck<T, K extends keyof T>(xs: T[], key: K): T[K][]` — what is `T[K]`?'
		},
		[
			{ fr: 'Le type de la propriété `K` de `T`.', en: 'The type of `T`’s property `K`.' },
			{ fr: 'Toujours `string`.', en: 'Always `string`.' },
			{ fr: 'Le type de `T` tout entier.', en: 'The whole type `T`.' },
			{ fr: 'Un index numérique de `T`.', en: 'A numeric index of `T`.' }
		],
		0,
		{
			fr: '`keyof T` donne les clés, `T[K]` le type de la valeur sous cette clé : le lien entre les deux est vérifié.',
			en: '`keyof T` gives the keys, `T[K]` the type of the value under that key: the link between them is checked.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `<T = string>` dans `function box<T = string>(value?: T)` ?',
			en: 'What does `<T = string>` do in `function box<T = string>(value?: T)`?'
		},
		[
			{ fr: 'Il donne un type par défaut, utilisé quand rien ne permet d’inférer `T`.', en: 'It gives a default type, used when nothing allows inferring `T`.' },
			{ fr: 'Il impose `string` comme seul type possible.', en: 'It forces `string` as the only possible type.' },
			{ fr: 'Il rend le paramètre `value` obligatoire.', en: 'It makes the `value` parameter required.' },
			{ fr: 'Il convertit la valeur en chaîne.', en: 'It converts the value to a string.' }
		],
		0,
		{
			fr: 'Sans argument ni valeur, `T` n’a rien à inférer : le défaut prend le relais, comme un paramètre par défaut.',
			en: 'With no argument and no value, `T` has nothing to infer: the default steps in, like a default parameter.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un paramètre de type `T` existe-t-il à l’exécution ?',
			en: 'Does a type parameter `T` exist at runtime?'
		},
		[
			{ fr: 'Non : il est effacé, comme le reste des types.', en: 'No: it is erased, like the rest of the types.' },
			{ fr: 'Oui, sous forme de `Symbol`.', en: 'Yes, as a `Symbol`.' },
			{ fr: 'Oui, dans `arguments`.', en: 'Yes, inside `arguments`.' },
			{ fr: 'Seulement pour les classes génériques.', en: 'Only for generic classes.' }
		],
		0,
		{
			fr: 'Rien n’est passé au runtime : pas de `T`, donc pas de `new T()`, ni de test sur `T`.',
			en: 'Nothing is passed at runtime: no `T`, hence no `new T()` and no test on `T`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `const xs: string[] = []; const ys: (string | number)[] = xs;` compile-t-il, et qu’est-ce que ça casse ?',
			en: 'Why does `const xs: string[] = []; const ys: (string | number)[] = xs;` compile, and what does it break?'
		},
		[
			{ fr: 'Un tableau est covariant : `ys.push(1)` écrirait un nombre dans `xs`.', en: 'An array is covariant: `ys.push(1)` would write a number into `xs`.' },
			{ fr: 'Ce code est refusé par le compilateur.', en: 'That code is rejected by the compiler.' },
			{ fr: 'Il casse la longueur du tableau.', en: 'It breaks the array’s length.' },
			{ fr: 'Il copie le tableau, donc rien.', en: 'It copies the array, so nothing.' }
		],
		0,
		{
			fr: 'La covariance des tableaux est une exception assumée : `readonly string[]` n’a pas ce trou.',
			en: 'Array covariance is a deliberate exception: `readonly string[]` does not have that hole.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Record<string, number>` contre `{ [key: string]: number }` : quelle différence ?',
			en: '`Record<string, number>` versus `{ [key: string]: number }`: what is the difference?'
		},
		[
			{ fr: 'Aucune sur le type produit : `Record` est l’utilitaire qui l’écrit.', en: 'None on the resulting type: `Record` is the utility that writes it.' },
			{ fr: '`Record` interdit les clés manquantes.', en: '`Record` forbids missing keys.' },
			{ fr: '`Record` est vérifié à l’exécution.', en: '`Record` is checked at runtime.' },
			{ fr: 'L’index signature impose des clés de type `number`.', en: 'The index signature forces `number` keys.' }
		],
		0,
		{
			fr: '`Record<K, V>` se définit par `{ [P in K]: V }` : même forme, écrite une fois pour toutes.',
			en: '`Record<K, V>` is defined as `{ [P in K]: V }`: the same shape, written once and for all.'
		}
	),
	q(
		'facile',
		{
			fr: 'Pourquoi préférer `function id<T>(x: T): T` à `function id(x: any): any` ?',
			en: 'Why prefer `function id<T>(x: T): T` over `function id(x: any): any`?'
		},
		[
			{ fr: 'Le générique garde le lien entre l’argument et le retour.', en: 'The generic keeps the link between the argument and the return.' },
			{ fr: '`any` est interdit en mode strict.', en: '`any` is forbidden in strict mode.' },
			{ fr: 'Le générique est plus rapide à l’exécution.', en: 'The generic is faster at runtime.' },
			{ fr: '`any` empêche l’inférence du retour.', en: '`any` blocks return inference.' }
		],
		0,
		{
			fr: '`any` coupe le fil : tout redevient `any` en sortie. `T` transporte le type d’entrée tel quel.',
			en: '`any` cuts the thread: everything comes back as `any`. `T` carries the input type through.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function first<T>(xs: T[]): T` appelé avec `first([])` : quel est `T` ?',
			en: '`function first<T>(xs: T[]): T` called as `first([])`: what is `T`?'
		},
		['never', 'any', 'unknown', 'undefined'],
		0,
		{
			fr: 'Un tableau vide n’a aucun élément à inférer : `T` tombe sur `never`, le type sans valeur.',
			en: 'An empty array has no item to infer from: `T` falls to `never`, the type with no value.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`function pick<const T>(value: T): T` (TypeScript 5) : qu’apporte le `const` devant `T` ?',
			en: '`function pick<const T>(value: T): T` (TypeScript 5): what does the `const` before `T` bring?'
		},
		[
			{ fr: 'Il conserve les types littéraux de l’argument.', en: 'It keeps the argument’s literal types.' },
			{ fr: 'Il fige la valeur à l’exécution.', en: 'It freezes the value at runtime.' },
			{ fr: 'Il rend `T` immuable dans le corps.', en: 'It makes `T` immutable in the body.' },
			{ fr: 'Il interdit les arguments objets.', en: 'It forbids object arguments.' }
		],
		0,
		{
			fr: 'Par défaut, un argument objet est élargi ; `const T` garde les littéraux, comme `as const` sur l’argument.',
			en: 'By default, an object argument widens; `const T` keeps the literals, like `as const` on the argument.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que reste-t-il de `class Box<T>` une fois compilé ?',
			en: 'What is left of `class Box<T>` once compiled?'
		},
		[
			{ fr: '`class Box`, sans paramètre de type.', en: '`class Box`, with no type parameter.' },
			{ fr: '`class Box<T>`, conservé pour `instanceof`.', en: '`class Box<T>`, kept for `instanceof`.' },
			{ fr: 'Une fonction `Box` avec un champ `T`.', en: 'A `Box` function with a `T` field.' },
			{ fr: 'Rien : la classe est effacée.', en: 'Nothing: the class is erased.' }
		],
		0,
		{
			fr: 'La classe est une valeur, le paramètre de type non : `Box` survit, `T` disparaît.',
			en: 'The class is a value, the type parameter is not: `Box` survives, `T` disappears.'
		}
	),
	q(
		'moyen',
		{
			fr: '`function merge<A, B>(a: A, b: B): A & B` — que vaut l’intersection `A & B` ?',
			en: '`function merge<A, B>(a: A, b: B): A & B` — what is the intersection `A & B`?'
		},
		[
			{ fr: 'Un type qui exige les membres des deux à la fois.', en: 'A type that requires the members of both at once.' },
			{ fr: 'Le type commun aux deux.', en: 'The type shared by both.' },
			{ fr: 'Toujours `never`.', en: 'Always `never`.' },
			{ fr: 'Un tableau de deux éléments.', en: 'An array of two items.' }
		],
		0,
		{
			fr: '`&` cumule les contraintes : un champ présent des deux côtés doit satisfaire les deux déclarations.',
			en: '`&` stacks the constraints: a field present on both sides must satisfy both declarations.'
		}
	)
];
