import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Sans `strictNullChecks`, que peut-on écrire ?',
			en: 'Without `strictNullChecks`, what can you write?'
		},
		[
			{ fr: '`const name: string = null;` sans erreur.', en: '`const name: string = null;` with no error.' },
			{ fr: 'Rien de plus : le flag ne change que les classes.', en: 'Nothing more: the flag only changes classes.' },
			{ fr: '`null` devient un type interdit.', en: '`null` becomes a forbidden type.' },
			{ fr: '`undefined` devient un synonyme de `void`.', en: '`undefined` becomes a synonym for `void`.' }
		],
		0,
		{
			fr: 'Sans ce flag, `null` et `undefined` sont membres de tous les types : le bug classique que `strict` ferme.',
			en: 'Without that flag, `null` and `undefined` belong to every type: the classic bug `strict` closes.'
		}
	),
	q(
		'facile',
		{
			fr: '`const n = config.count ?? 0;` — pourquoi pas `||` ?',
			en: '`const n = config.count ?? 0;` — why not `||`?'
		},
		[
			{ fr: '`||` remplacerait aussi `0` et `\'\'`, qui sont des valeurs voulues.', en: '`||` would also replace `0` and `\'\'`, which are intended values.' },
			{ fr: '`||` est plus lent.', en: '`||` is slower.' },
			{ fr: '`||` ne compile pas avec `number`.', en: '`||` does not compile with `number`.' },
			{ fr: '`??` est obligatoire en mode strict.', en: '`??` is mandatory in strict mode.' }
		],
		0,
		{
			fr: '`??` ne réagit qu’à `null` et `undefined` : zéro et chaîne vide passent.',
			en: '`??` reacts to `null` and `undefined` only: zero and the empty string pass through.'
		}
	),
	q(
		'moyen',
		{
			fr: '`user?.address?.city` quand `user` vaut `null` : que vaut l’expression ?',
			en: '`user?.address?.city` when `user` is `null`: what is the expression?'
		},
		['undefined', 'Une exception', 'null', "''"],
		0,
		{
			fr: 'Le premier `?.` court-circuite toute la chaîne et rend `undefined`, sans toucher à `address`.',
			en: 'The first `?.` short-circuits the whole chain and returns `undefined`, without reading `address`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`strict: true` active quoi ?',
			en: 'What does `strict: true` turn on?'
		},
		[
			{ fr: 'Une famille de flags : `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`…', en: 'A family of flags: `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`…' },
			{ fr: 'Uniquement `strictNullChecks`.', en: 'Only `strictNullChecks`.' },
			{ fr: 'Un vérificateur à l’exécution.', en: 'A runtime checker.' },
			{ fr: 'La compilation en mode module.', en: 'Module-mode compilation.' }
		],
		0,
		{
			fr: '`strict` est un raccourci de famille : chaque flag reste activable ou désactivable séparément.',
			en: '`strict` is a family shortcut: each flag stays individually switchable.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Avec `noUncheckedIndexedAccess`, quel est le type de `xs[0]` pour `xs: number[]` ?',
			en: 'With `noUncheckedIndexedAccess`, what is the type of `xs[0]` for `xs: number[]`?'
		},
		['number | undefined', 'number', 'number & undefined', 'any'],
		0,
		{
			fr: 'Un indice peut sortir des bornes : le flag ajoute `undefined` à chaque accès indexé.',
			en: 'An index can be out of range: the flag adds `undefined` to every indexed access.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`class Box { value: number }` avec `strictPropertyInitialization` : que dit le compilateur ?',
			en: '`class Box { value: number }` with `strictPropertyInitialization`: what does the compiler say?'
		},
		[
			{ fr: 'Erreur : le champ doit être initialisé ou affecté dans le constructeur.', en: 'Error: the field must be initialised or assigned in the constructor.' },
			{ fr: 'Il accepte, le champ vaut `0`.', en: 'It accepts, the field is `0`.' },
			{ fr: 'Il accepte, le champ vaut `undefined`.', en: 'It accepts, the field is `undefined`.' },
			{ fr: 'Erreur : le champ doit être `readonly`.', en: 'Error: the field must be `readonly`.' }
		],
		0,
		{
			fr: 'Sans initialisation ni affectation dans le constructeur, l’instance porterait `undefined` sous un type `number`.',
			en: 'Without an initialisation or a constructor assignment, the instance would carry `undefined` under a `number` type.'
		}
	),
	q(
		'moyen',
		{
			fr: '`private cache!: Map<string, string>` — que signifie le `!` ici ?',
			en: '`private cache!: Map<string, string>` — what does the `!` mean here?'
		},
		[
			{ fr: 'Le champ sera assigné plus tard : le compilateur ne vérifie plus.', en: 'The field will be assigned later: the compiler stops checking.' },
			{ fr: 'Le champ est en lecture seule.', en: 'The field is read-only.' },
			{ fr: 'Le champ est initialisé à `undefined`.', en: 'The field is initialised to `undefined`.' },
			{ fr: 'Le champ est privé au runtime.', en: 'The field is private at runtime.' }
		],
		0,
		{
			fr: 'La défense d’assignation est une promesse : si rien n’assigne avant la lecture, l’accès lève.',
			en: 'The definite assignment assertion is a promise: if nothing assigns before the read, the access throws.'
		}
	),
	q(
		'facile',
		{
			fr: '`null` ou `undefined` : lequel correspond à « absent » ?',
			en: '`null` or `undefined`: which one means “absent”?'
		},
		[
			{ fr: '`undefined` pour une absence non renseignée, `null` pour une absence décidée.', en: '`undefined` for an unset absence, `null` for a deliberate one.' },
			{ fr: 'Les deux sont interchangeables partout.', en: 'Both are interchangeable everywhere.' },
			{ fr: '`null` est obligatoire en mode strict.', en: '`null` is mandatory in strict mode.' },
			{ fr: '`undefined` est un objet.', en: '`undefined` is an object.' }
		],
		0,
		{
			fr: 'Les deux existent, `JSON.stringify` les traite différemment : mieux vaut choisir une convention et s’y tenir.',
			en: 'Both exist and `JSON.stringify` treats them differently: better to pick a convention and keep to it.'
		}
	),
	q(
		'moyen',
		{
			fr: '`obj.method?.()` — sur quoi porte le `?.` ?',
			en: '`obj.method?.()` — what does the `?.` apply to?'
		},
		[
			{ fr: 'La méthode existe-t-elle ? Sinon l’appel est sauté.', en: 'Does the method exist? Otherwise the call is skipped.' },
			{ fr: 'L’appel a-t-il réussi ?', en: 'Did the call succeed?' },
			{ fr: 'Le retour est-il `null` ?', en: 'Is the return `null`?' },
			{ fr: 'Les arguments sont-ils définis ?', en: 'Are the arguments defined?' }
		],
		0,
		{
			fr: '`?.()` teste la fonction avant des arguments : un appel avec un argument manquant lèvera quand même.',
			en: '`?.()` tests the function before the arguments: a call with a missing argument still throws.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Avec `exactOptionalPropertyTypes`, `const o: { a?: string } = { a: undefined }` : que dit le compilateur ?',
			en: 'With `exactOptionalPropertyTypes`, `const o: { a?: string } = { a: undefined }`: what does the compiler say?'
		},
		[
			{ fr: 'Erreur : `?` interdit d’écrire `undefined` explicitement.', en: 'Error: `?` forbids writing `undefined` explicitly.' },
			{ fr: 'Il accepte, comme sans le flag.', en: 'It accepts, as without the flag.' },
			{ fr: 'Il accepte et retire la clé.', en: 'It accepts and removes the key.' },
			{ fr: 'Erreur : la clé `a` est obligatoire.', en: 'Error: the key `a` is required.' }
		],
		0,
		{
			fr: 'Le flag sépare « clé absente » de « clé présente valant `undefined` », deux choses distinctes à l’exécution.',
			en: 'The flag separates “key absent” from “key present with `undefined`”, two distinct things at runtime.'
		}
	),
	q(
		'facile',
		{
			fr: '`config.retries ??= 3;` — que fait cette ligne ?',
			en: '`config.retries ??= 3;` — what does that line do?'
		},
		[
			{ fr: 'Elle écrit 3 seulement si `retries` est `null` ou `undefined`.', en: 'It writes 3 only when `retries` is `null` or `undefined`.' },
			{ fr: 'Elle écrit toujours 3.', en: 'It always writes 3.' },
			{ fr: 'Elle écrit 3 si `retries` est falsy.', en: 'It writes 3 when `retries` is falsy.' },
			{ fr: 'Elle déclare la propriété.', en: 'It declares the property.' }
		],
		0,
		{
			fr: '`??=` n’écrit que sur `null` et `undefined` : un zéro déjà présent est conservé.',
			en: '`??=` writes on `null` and `undefined` only: an existing zero is kept.'
		}
	),
	q(
		'difficile',
		{
			fr: '`const data: unknown = JSON.parse(raw); data.name` : que dit le compilateur ?',
			en: '`const data: unknown = JSON.parse(raw); data.name`: what does the compiler say?'
		},
		[
			{ fr: 'Erreur : `unknown` demande un test avant tout accès.', en: 'Error: `unknown` requires a test before any access.' },
			{ fr: 'Il accepte, `data` est `any`.', en: 'It accepts, `data` is `any`.' },
			{ fr: 'Il accepte et rend `string`.', en: 'It accepts and returns `string`.' },
			{ fr: 'Erreur : `JSON.parse` n’existe pas.', en: 'Error: `JSON.parse` does not exist.' }
		],
		0,
		{
			fr: '`JSON.parse` rend `any` ; annoter en `unknown` force le test, et c’est le seul endroit qui protège.',
			en: '`JSON.parse` returns `any`; annotating as `unknown` forces the test, and that is the only place protecting you.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `strictPropertyInitialization` ne couvre-t-il pas un champ assigné dans une méthode appelée depuis le constructeur ?',
			en: 'Why does `strictPropertyInitialization` not cover a field assigned in a method called from the constructor?'
		},
		[
			{ fr: 'Le compilateur n’analyse pas le flot entre constructeur et méthode.', en: 'The compiler does not follow the flow between constructor and method.' },
			{ fr: 'Le flag ne vise que les champs `readonly`.', en: 'The flag only targets `readonly` fields.' },
			{ fr: 'Le flag ne vise que les champs statiques.', en: 'The flag only targets static fields.' },
			{ fr: 'Une méthode ne peut pas assigner un champ.', en: 'A method cannot assign a field.' }
		],
		0,
		{
			fr: 'L’analyse reste locale : une affectation indirecte passe pour absente, d’où le `!` explicite.',
			en: 'The analysis stays local: an indirect assignment looks absent, hence the explicit `!`.'
		}
	)
];
