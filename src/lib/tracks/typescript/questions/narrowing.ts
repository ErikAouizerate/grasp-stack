import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Dans un test de type, pourquoi `typeof value === \'object\'` ne suffit-il pas à exclure `null` ?',
			en: 'In a type guard, why is `typeof value === \'object\'` not enough to exclude `null`?'
		},
		[
			{ fr: '`typeof null` vaut `\'object\'`, donc `null` passe le test.', en: '`typeof null` is `\'object\'`, so `null` passes the test.' },
			{ fr: '`typeof` ne fonctionne pas sur `null`.', en: '`typeof` does not work on `null`.' },
			{ fr: '`null` n’a pas de type en TypeScript.', en: '`null` has no type in TypeScript.' },
			{ fr: '`typeof` renvoie `\'null\'` depuis ES2020.', en: '`typeof` returns `\'null\'` since ES2020.' }
		],
		0,
		{
			fr: 'Le test laisse passer `null` : il faut ajouter `value !== null` pour rétrécir vraiment.',
			en: 'The test lets `null` through: add `value !== null` to really narrow.'
		}
	),
	q(
		'facile',
		{
			fr: '`function isText(value: unknown): value is string { return typeof value === \'string\' }` — que garantit le prédicat ?',
			en: '`function isText(value: unknown): value is string { return typeof value === \'string\' }` — what does the predicate guarantee?'
		},
		[
			{ fr: 'Rien : le corps est cru, c’est à toi de tester correctement.', en: 'Nothing: the body is trusted, testing correctly is on you.' },
			{ fr: 'Le compilateur vérifie le corps et refuse un retour faux.', en: 'The compiler checks the body and rejects a wrong return.' },
			{ fr: 'Le test est ajouté au runtime.', en: 'The test is added at runtime.' },
			{ fr: 'La fonction convertit la valeur en chaîne.', en: 'The function converts the value to a string.' }
		],
		0,
		{
			fr: '`value is string` est une promesse : un corps qui ment fait passer une valeur non testée pour une chaîne.',
			en: '`value is string` is a promise: a lying body passes an unchecked value as a string.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Sur une union discriminée par `kind`, qu’est-ce qui permet au compilateur de rétrécir le type ?',
			en: 'On a union discriminated by `kind`, what lets the compiler narrow the type?'
		},
		[
			{ fr: 'Un test sur la propriété commune, comme `shape.kind === \'circle\'`.', en: 'A test on the shared property, such as `shape.kind === \'circle\'`.' },
			{ fr: 'Un cast `as` dans chaque branche.', en: 'An `as` cast in each branch.' },
			{ fr: 'Le nom des interfaces de l’union.', en: 'The names of the union’s interfaces.' },
			{ fr: 'Un commentaire `// @ts-expect-error`.', en: 'A `// @ts-expect-error` comment.' }
		],
		0,
		{
			fr: 'Les littéraux de la propriété discriminante découpent l’union : chaque branche ne garde qu’un membre.',
			en: 'The discriminant property’s literals split the union: each branch keeps one member only.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que reste-t-il de `instanceof Date` pour un objet venu de `JSON.parse` ?',
			en: 'What is `instanceof Date` worth for an object coming from `JSON.parse`?'
		},
		[
			{ fr: '`false` : JSON ne restitue que des objets simples.', en: '`false`: JSON only gives back plain objects.' },
			{ fr: '`true` : la forme suffit à satisfaire `Date`.', en: '`true`: the shape is enough to satisfy `Date`.' },
			{ fr: '`true` si le champ de date est une chaîne ISO.', en: '`true` if the date field is an ISO string.' },
			{ fr: 'Une erreur de compilation.', en: 'A compile error.' }
		],
		0,
		{
			fr: '`instanceof` interroge le prototype : un objet JSON n’a jamais celui de `Date`, quelle que soit sa forme.',
			en: '`instanceof` asks the prototype: a JSON object never has `Date`’s, whatever its shape.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `switch` couvre tous les cas de l’union et un `default` appelle `assertNever(value)`. À quoi sert ce `default` ?',
			en: 'A `switch` covers every case of the union and a `default` calls `assertNever(value)`. What is that `default` for?'
		},
		[
			{ fr: 'Il casse la compilation le jour où un cas est ajouté.', en: 'It breaks the build the day a case is added.' },
			{ fr: 'Il protège l’exécution d’un cas oublié.', en: 'It protects the runtime against a forgotten case.' },
			{ fr: 'Il rend le `switch` plus rapide.', en: 'It makes the `switch` faster.' },
			{ fr: 'Il est obligatoire en mode strict.', en: 'It is mandatory in strict mode.' }
		],
		0,
		{
			fr: 'Dans un `default` complet, `value` est `never` : une nouvelle variante fait échouer l’appel à `assertNever`.',
			en: 'In a complete `default`, `value` is `never`: a new variant makes the `assertNever` call fail.'
		}
	),
	q(
		'facile',
		{
			fr: '`function f(value: string | number) { if (value) return value.trim() }` — quelle valeur passe le test sans être une chaîne non vide ?',
			en: '`function f(value: string | number) { if (value) return value.trim() }` — which value passes the test without being a non-empty string?'
		},
		[
			{ fr: 'Aucune : `0` et `\'\'` sont falsy, donc écartés.', en: 'None: `0` and `\'\'` are falsy, so they are excluded.' },
			{ fr: '`0`, qui reste un nombre.', en: '`0`, which stays a number.' },
			{ fr: '`null`, qui est truthy.', en: '`null`, which is truthy.' },
			{ fr: '`NaN`, qui est truthy.', en: '`NaN`, which is truthy.' }
		],
		0,
		{
			fr: 'Un test de vérité écarte tout le falsy : le compilateur rétrécit à `string` en excluant `0`, `\'\'` et `NaN`.',
			en: 'A truthiness test excludes all falsy values: the compiler narrows to `string`, dropping `0`, `\'\'` and `NaN`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi `let name: string | null; xs.forEach(() => name.length)` est-il refusé ?',
			en: 'Why is `let name: string | null; xs.forEach(() => name.length)` rejected?'
		},
		[
			{ fr: 'Le rétrécissement ne survit pas à un callback qui peut partir plus tard.', en: 'Narrowing does not survive a callback that may run later.' },
			{ fr: 'Un callback ne peut pas lire une variable extérieure.', en: 'A callback cannot read an outer variable.' },
			{ fr: '`name` devrait être `const`.', en: '`name` should be `const`.' },
			{ fr: '`forEach` exige un type de retour.', en: '`forEach` requires a return type.' }
		],
		0,
		{
			fr: 'Entre le test et l’appel, `name` peut changer : seule une `const` ou une copie garde le rétrécissement.',
			en: 'Between the test and the call, `name` may change: only a `const` or a copy keeps the narrowing.'
		}
	),
	q(
		'moyen',
		{
			fr: '`unknown` contre `any` : lequel oblige à rétrécir avant usage ?',
			en: '`unknown` versus `any`: which one forces narrowing before use?'
		},
		[
			{ fr: '`unknown`, qui n’autorise presque rien.', en: '`unknown`, which allows almost nothing.' },
			{ fr: '`any`, qui est plus récent.', en: '`any`, which is newer.' },
			{ fr: 'Les deux, à l’identique.', en: 'Both, identically.' },
			{ fr: 'Ni l’un ni l’autre.', en: 'Neither.' }
		],
		0,
		{
			fr: '`any` désactive le contrôle ; `unknown` accepte tout mais refuse tout usage avant un test.',
			en: '`any` turns checking off; `unknown` accepts anything but refuses every use before a test.'
		}
	),
	q(
		'facile',
		{
			fr: '`let value: string | number = 1; typeof value` — que vaut la seconde expression ?',
			en: '`let value: string | number = 1; typeof value` — what is the second expression?'
		},
		["'number'", "'string'", "'string | number'", "'undefined'"],
		0,
		{
			fr: '`typeof` lit la valeur, pas l’annotation : l’union n’existe que dans le type.',
			en: '`typeof` reads the value, not the annotation: the union lives in the type only.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`if (\'radius\' in shape) { ... }` — sur quoi ce test rétrécit-il `shape` ?',
			en: '`if (\'radius\' in shape) { ... }` — what does this test narrow `shape` to?'
		},
		[
			{ fr: 'Les membres de l’union qui possèdent cette propriété.', en: 'The union members that own that property.' },
			{ fr: 'Tous les membres, la propriété est ignorée.', en: 'All members, the property is ignored.' },
			{ fr: 'Uniquement les propriétés optionnelles.', en: 'Optional properties only.' },
			{ fr: 'Rien, `in` ne rétrécit jamais.', en: 'Nothing, `in` never narrows.' }
		],
		0,
		{
			fr: '`in` teste la présence réelle de la clé, héritage exclu : les membres sans la propriété sont écartés.',
			en: '`in` tests the key’s presence, inherited ones excluded: members without it are dropped.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Array.isArray(value)` rétrécit `value` vers quoi ?',
			en: '`Array.isArray(value)` narrows `value` to what?'
		},
		[
			{ fr: '`any[]`, l’élément reste à typer.', en: '`any[]`, the element type is still open.' },
			{ fr: '`unknown[]`', en: '`unknown[]`' },
			{ fr: '`readonly unknown[]`', en: '`readonly unknown[]`' },
			{ fr: '`object` seulement.', en: '`object` only.' }
		],
		0,
		{
			fr: 'Le prédicat est `value is any[]` : le conteneur est reconnu, son contenu ne l’est pas.',
			en: 'The predicate is `value is any[]`: the container is recognised, its contents are not.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux interfaces aux mêmes champs, `A` et `B` : `const a = {} as A; a instanceof B` ?',
			en: 'Two interfaces with the same fields, `A` and `B`: `const a = {} as A; a instanceof B`?'
		},
		[
			{ fr: 'Ne compile pas : `instanceof` demande une classe.', en: 'Does not compile: `instanceof` needs a class.' },
			{ fr: 'Vaut `true`, les formes sont identiques.', en: 'Is `true`, the shapes are identical.' },
			{ fr: 'Vaut `false`, les noms diffèrent.', en: 'Is `false`, the names differ.' },
			{ fr: 'Lève une erreur à l’exécution.', en: 'Throws at runtime.' }
		],
		0,
		{
			fr: '`instanceof` a besoin d’une valeur à droite : une interface est effacée, il n’y a rien à interroger.',
			en: '`instanceof` needs a value on the right: an interface is erased, there is nothing to ask.'
		}
	),
	q(
		'facile',
		{
			fr: '`const name = value as string;` — le compilateur rétrécit-il la valeur pour autant ?',
			en: '`const name = value as string;` — does the compiler narrow the value by that alone?'
		},
		[
			{ fr: 'Seulement dans le type : à l’exécution, `value` n’a pas bougé.', en: 'In the type only: at runtime, `value` has not moved.' },
			{ fr: 'Oui, `as` ajoute un test de type.', en: 'Yes, `as` adds a type test.' },
			{ fr: 'Oui, la valeur est convertie en chaîne.', en: 'Yes, the value is converted to a string.' },
			{ fr: 'Non, `as` est refusé sur `unknown`.', en: 'No, `as` is rejected on `unknown`.' }
		],
		0,
		{
			fr: 'Un cast réécrit le type connu du compilateur ; il ne touche ni la valeur ni le prototype.',
			en: 'A cast rewrites the type the compiler knows; it touches neither the value nor the prototype.'
		}
	)
];
