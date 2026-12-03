import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Quel type le compilateur donne-t-il à `const status = \'ok\'` ?',
			en: 'What type does the compiler give `const status = \'ok\'`?'
		},
		["'ok'", 'string', 'any', 'unknown'],
		0,
		{
			fr: 'Une constante ne peut pas être réassignée : son type reste le littéral, il n’y a rien à élargir.',
			en: 'A constant cannot be reassigned: its type stays the literal, there is nothing to widen.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Et pour `let status = \'ok\'` ?',
			en: 'And for `let status = \'ok\'`?'
		},
		['string', "'ok'", 'any', 'unknown'],
		0,
		{
			fr: '`let` autorise la réassignation : le type est élargi au type de base, ici `string`.',
			en: '`let` allows reassignment: the type widens to the base type, `string` here.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Quel est le type inféré de `const xs = [1, \'a\']` ?',
			en: 'What is the inferred type of `const xs = [1, \'a\']`?'
		},
		['(string | number)[]', 'any[]', "[1, 'a']", '(string | number)'],
		0,
		{
			fr: 'Un tableau dont les éléments n’ont pas le même type est élargi à leur union.',
			en: 'An array whose items differ in type widens to their union.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Quel est le type de `const xs = [1, 2] as const` ?',
			en: 'What is the type of `const xs = [1, 2] as const`?'
		},
		['readonly [1, 2]', 'number[]', 'readonly number[]', '[number, number]'],
		0,
		{
			fr: '`as const` rend le littéral profond et le tableau en lecture seule : un tuple de deux littéraux.',
			en: '`as const` makes the literal deep and the array read-only: a tuple of two literals.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Type de retour inféré de `function f(flag: boolean) { return flag ? 1 : \'one\' }` ?',
			en: 'Inferred return type of `function f(flag: boolean) { return flag ? 1 : \'one\' }`?'
		},
		['number | string', "1 | 'one'", 'any', 'boolean'],
		0,
		{
			fr: 'En position de retour, les littéraux sont élargis : `1 | \'one\'` demande une annotation ou un `as const`.',
			en: 'In return position, literals widen: `1 | \'one\'` needs an annotation or an `as const`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Dans `[\'a\', \'b\'].map((s) => s.toUpperCase())`, quel est le type de `s` ?',
			en: 'In `[\'a\', \'b\'].map((s) => s.toUpperCase())`, what is the type of `s`?'
		},
		['string', 'any', 'string | undefined', 'unknown'],
		0,
		{
			fr: 'Le type du callback vient du tableau qui l’appelle : c’est le typage contextuel.',
			en: 'The callback’s type comes from the array calling it: that is contextual typing.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `satisfies` que l’annotation `: { port: number }` ne fait pas ?',
			en: 'What does `satisfies` do that the annotation `: { port: number }` does not?'
		},
		[
			{ fr: 'Il vérifie la forme en gardant le type littéral du champ.', en: 'It checks the shape while keeping the field’s literal type.' },
			{ fr: 'Il valide l’objet à l’exécution.', en: 'It validates the object at runtime.' },
			{ fr: 'Il rend les champs en lecture seule.', en: 'It makes the fields read-only.' },
			{ fr: 'Il autorise les champs en trop.', en: 'It allows extra fields.' }
		],
		0,
		{
			fr: 'Une annotation élargit `port` à `number` ; `satisfies` contrôle sans élargir, donc `port` reste `8080`.',
			en: 'An annotation widens `port` to `number`; `satisfies` checks without widening, so `port` stays `8080`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que se passe-t-il pour `function double(n) { return n * 2 }` en mode strict ?',
			en: 'What happens to `function double(n) { return n * 2 }` in strict mode?'
		},
		[
			{ fr: 'Erreur : `n` a un `any` implicite.', en: 'Error: `n` is an implicit `any`.' },
			{ fr: '`n` est inféré du corps.', en: '`n` is inferred from the body.' },
			{ fr: '`n` vaut `unknown`.', en: '`n` is `unknown`.' },
			{ fr: 'Rien, c’est accepté.', en: 'Nothing, it is accepted.' }
		],
		0,
		{
			fr: 'Un paramètre ne s’infère pas : seul le retour le fait. Sans annotation, c’est `any`, refusé par `noImplicitAny`.',
			en: 'A parameter is never inferred: only the return is. Without an annotation it is `any`, rejected by `noImplicitAny`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const o: { mode: string } = { mode: \'dark\' };` — quel est le type de `o.mode` ?',
			en: '`const o: { mode: string } = { mode: \'dark\' };` — what is the type of `o.mode`?'
		},
		['string', "'dark'", "'dark' | string", 'any'],
		0,
		{
			fr: 'L’annotation remplace l’inférence : `o.mode` est déclaré `string`, la valeur littérale est oubliée.',
			en: 'The annotation replaces inference: `o.mode` is declared `string`, the literal value is forgotten.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Une fonction sans type de retour écrit : d’où vient son type de retour ?',
			en: 'A function with no written return type: where does its return type come from?'
		},
		[
			{ fr: 'Du corps, inféré par le compilateur.', en: 'From the body, inferred by the compiler.' },
			{ fr: 'De `any`, comme les paramètres.', en: 'From `any`, like parameters.' },
			{ fr: 'De `void` par défaut.', en: 'From `void` by default.' },
			{ fr: 'De l’appelant.', en: 'From the caller.' }
		],
		0,
		{
			fr: 'Les annotations de retour sont optionnelles : le corps suffit, et une branche contradictoire se voit tout de suite.',
			en: 'Return annotations are optional: the body is enough, and a contradictory branch shows immediately.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const cfg = { mode: \'dark\' } as const;` — quel est le type de `cfg.mode` ?',
			en: '`const cfg = { mode: \'dark\' } as const;` — what is the type of `cfg.mode`?'
		},
		["'dark'", 'string', 'readonly string', 'any'],
		0,
		{
			fr: '`as const` conserve les littéraux, propriété par propriété, et les marque `readonly`.',
			en: '`as const` keeps the literals, property by property, and marks them `readonly`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`let xs = [1, 2];` — quel est le type de `xs` ?',
			en: '`let xs = [1, 2];` — what is the type of `xs`?'
		},
		['number[]', 'readonly number[]', '[1, 2]', 'number'],
		0,
		{
			fr: 'Sans `const` ni `as const`, les littéraux sont élargis : le tableau peut recevoir n’importe quel nombre.',
			en: 'Without `const` or `as const`, the literals widen: the array can take any number.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `xs[0]` à l’exécution pour `const xs = [\'a\', \'b\'] as const` ?',
			en: 'What is `xs[0]` at runtime for `const xs = [\'a\', \'b\'] as const`?'
		},
		["'a'", "'a' | 'b'", 'undefined', 'Un tableau gelé'],
		0,
		{
			fr: '`as const` est une affaire de types : à l’exécution l’indice rend la valeur, comme toujours.',
			en: '`as const` is a matter of types: at runtime the index returns the value, as always.'
		},
		{ mono: true }
	)
];
