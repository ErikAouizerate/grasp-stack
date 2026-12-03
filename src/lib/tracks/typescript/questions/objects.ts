import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Lequel des deux peut être déclaré deux fois et fusionne ?',
			en: 'Which of the two can be declared twice and merges?'
		},
		['interface', 'type', 'Les deux', 'Aucun'],
		0,
		{
			fr: 'Les `interface` fusionnent par déclaration ; un `type` du même nom est une erreur.',
			en: '`interface` declarations merge; a `type` with the same name is an error.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`const p: { x: number } = { x: 1, y: 2 };` — que dit le compilateur ?',
			en: '`const p: { x: number } = { x: 1, y: 2 };` — what does the compiler say?'
		},
		[
			{ fr: 'Erreur : propriété `y` en trop dans un littéral.', en: 'Error: extra property `y` in a literal.' },
			{ fr: 'Il accepte et garde `y`.', en: 'It accepts and keeps `y`.' },
			{ fr: 'Il accepte et retire `y`.', en: 'It accepts and removes `y`.' },
			{ fr: 'Erreur : `x` doit être `readonly`.', en: 'Error: `x` must be `readonly`.' }
		],
		0,
		{
			fr: 'Un littéral affecté directement est contrôlé de près : une clé inconnue est refusée.',
			en: 'A literal assigned directly is checked closely: an unknown key is rejected.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const o = { x: 1, y: 2 }; const p: { x: number } = o;` — que dit le compilateur ?',
			en: '`const o = { x: 1, y: 2 }; const p: { x: number } = o;` — what does the compiler say?'
		},
		[
			{ fr: 'Il accepte : le contrôle des clés en trop ne vise que les littéraux.', en: 'It accepts: the extra-key check only targets literals.' },
			{ fr: 'Erreur : `y` est en trop.', en: 'Error: `y` is extra.' },
			{ fr: 'Il copie `o` sans `y`.', en: 'It copies `o` without `y`.' },
			{ fr: 'Erreur : les deux types doivent être identiques.', en: 'Error: both types must be identical.' }
		],
		0,
		{
			fr: 'L’affectation depuis une variable échappe au contrôle des propriétés excédentaires : `p.y` existe quand même.',
			en: 'Assigning from a variable escapes the excess property check: `p.y` exists all the same.'
		}
	),
	q(
		'moyen',
		{
			fr: '`type T = { readonly items: number[] }` — que peut-on encore faire ?',
			en: '`type T = { readonly items: number[] }` — what is still allowed?'
		},
		[
			{ fr: '`t.items.push(1)` : seule la propriété est protégée.', en: '`t.items.push(1)`: only the property is protected.' },
			{ fr: 'Rien, le tableau est gelé.', en: 'Nothing, the array is frozen.' },
			{ fr: '`t.items = []`, qui reste permis.', en: '`t.items = []`, which stays allowed.' },
			{ fr: '`t.items[0] = 5` seulement.', en: '`t.items[0] = 5` only.' }
		],
		0,
		{
			fr: '`readonly` porte sur la propriété, pas sur le tableau : pour le contenu il faut `readonly number[]`.',
			en: '`readonly` applies to the property, not the array: for the contents you need `readonly number[]`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const counts: { [name: string]: number } = {}` puis `Object.keys(counts)` — quel est le type rendu ?',
			en: '`const counts: { [name: string]: number } = {}` then `Object.keys(counts)` — what type comes back?'
		},
		[
			{ fr: '`string[]` : le type des clés est perdu.', en: '`string[]`: the key type is lost.' },
			{ fr: '`(keyof typeof counts)[]`', en: '`(keyof typeof counts)[]`' },
			{ fr: '`number[]`', en: '`number[]`' },
			{ fr: '`Array<string | number>`', en: '`Array<string | number>`' }
		],
		0,
		{
			fr: '`Object.keys` est typé une fois pour toutes en `string[]` : un cast explicite est nécessaire pour retrouver les clés.',
			en: '`Object.keys` is typed once and for all as `string[]`: an explicit cast is needed to get the keys back.'
		}
	),
	q(
		'facile',
		{
			fr: '`{ name?: string }` contre `{ name: string | undefined }` : quelle différence ?',
			en: '`{ name?: string }` versus `{ name: string | undefined }`: what is the difference?'
		},
		[
			{ fr: 'La clé peut manquer avec `?`, elle doit être présente avec l’union.', en: 'The key may be missing with `?`, it must be present with the union.' },
			{ fr: 'Aucune, les deux sont identiques.', en: 'None, they are identical.' },
			{ fr: '`?` rend la valeur `null`.', en: '`?` makes the value `null`.' },
			{ fr: 'L’union interdit `undefined`.', en: 'The union forbids `undefined`.' }
		],
		0,
		{
			fr: '`?` autorise l’absence de la clé ; `| undefined` exige la clé, avec une valeur qui peut être `undefined`.',
			en: '`?` allows the key to be absent; `| undefined` requires the key, with a value that may be `undefined`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un objet qui a tous les champs d’une interface satisfait-il l’interface ?',
			en: 'Does an object with every field of an interface satisfy the interface?'
		},
		[
			{ fr: 'Oui : le typage est structurel, le nom ne compte pas.', en: 'Yes: typing is structural, the name does not count.' },
			{ fr: 'Non : il faut `implements` ou un héritage.', en: 'No: `implements` or inheritance is required.' },
			{ fr: 'Seulement si l’objet est une classe.', en: 'Only if the object is a class.' },
			{ fr: 'Seulement pour les interfaces exportées.', en: 'Only for exported interfaces.' }
		],
		0,
		{
			fr: 'La forme décide : deux types identiques champ par champ sont interchangeables, sans lien déclaré.',
			en: 'The shape decides: two types identical field by field are interchangeable, with no declared link.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux `interface Config` déclarées dans le même fichier : que se passe-t-il ?',
			en: 'Two `interface Config` declared in the same file: what happens?'
		},
		[
			{ fr: 'Elles fusionnent en une seule, avec tous les champs.', en: 'They merge into one, with every field.' },
			{ fr: 'La seconde remplace la première.', en: 'The second replaces the first.' },
			{ fr: 'Erreur : doublon de déclaration.', en: 'Error: duplicate declaration.' },
			{ fr: 'La seconde est ignorée silencieusement.', en: 'The second is silently ignored.' }
		],
		0,
		{
			fr: 'La fusion de déclarations est ce qui permet d’augmenter un type existant, et ce qui rend un champ en double ambigu.',
			en: 'Declaration merging is what lets you extend an existing type, and what makes a duplicated field ambiguous.'
		}
	),
	q(
		'moyen',
		{
			fr: '`type Light = Pick<Config, \'mode\'>` — combien de code produit ce type à l’exécution ?',
			en: '`type Light = Pick<Config, \'mode\'>` — how much code does that type produce at runtime?'
		},
		['Aucun', 'Un objet `{ mode }`', 'Une fonction de projection', 'Un clone de `Config`'],
		0,
		{
			fr: '`Pick`, `Omit`, `Partial` sont des types : ils n’existent pas une fois compilés.',
			en: '`Pick`, `Omit`, `Partial` are types: they do not exist once compiled.'
		}
	),
	q(
		'facile',
		{
			fr: '`user.name?.toUpperCase()` quand `name` est optionnel : que vaut l’expression si `name` manque ?',
			en: '`user.name?.toUpperCase()` when `name` is optional: what is the expression when `name` is missing?'
		},
		['undefined', "'undefined'", 'Une exception', 'La chaîne vide'],
		0,
		{
			fr: '`?.` court-circuite la suite de l’accès et rend `undefined`, sans lever.',
			en: '`?.` short-circuits the rest of the access and returns `undefined`, without throwing.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`Partial<T>` sur un objet imbriqué : que devient le sous-objet ?',
			en: '`Partial<T>` on a nested object: what happens to the sub-object?'
		},
		[
			{ fr: 'Il reste tel quel : `Partial` n’agit qu’au premier niveau.', en: 'It stays as is: `Partial` acts on the first level only.' },
			{ fr: 'Il devient `Partial` aussi.', en: 'It becomes `Partial` too.' },
			{ fr: 'Il devient `unknown`.', en: 'It becomes `unknown`.' },
			{ fr: 'Il est supprimé.', en: 'It is removed.' }
		],
		0,
		{
			fr: '`Partial<T>` écrit `{ [P in keyof T]?: T[P] }` : les types des valeurs ne sont pas retouchés.',
			en: '`Partial<T>` writes `{ [P in keyof T]?: T[P] }`: the value types are untouched.'
		}
	),
	q(
		'moyen',
		{
			fr: '`type Keys = keyof { id: number; name: string }` vaut quoi ?',
			en: 'What is `type Keys = keyof { id: number; name: string }`?'
		},
		[
			{ fr: "`'id' | 'name'`", en: "`'id' | 'name'`" },
			{ fr: '`string`', en: '`string`' },
			{ fr: '`\'id\' & \'name\'`', en: '`\'id\' & \'name\'`' },
			{ fr: '`number | string`', en: '`number | string`' }
		],
		0,
		{
			fr: '`keyof` réunit les clés en union de littéraux : c’est la base de `Pick`, `Omit` et des index signatures typées.',
			en: '`keyof` unions the keys into literals: the basis of `Pick`, `Omit` and typed index signatures.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Une interface avec une index signature `[key: string]: number` et un champ `name: string` : que dit le compilateur ?',
			en: 'An interface with the index signature `[key: string]: number` and a `name: string` field: what does the compiler say?'
		},
		[
			{ fr: 'Erreur : `name` doit être compatible avec `number`.', en: 'Error: `name` must be compatible with `number`.' },
			{ fr: 'Il accepte : les champs déclarés sont prioritaires.', en: 'It accepts: declared fields take precedence.' },
			{ fr: 'Il accepte et ignore l’index signature.', en: 'It accepts and ignores the index signature.' },
			{ fr: 'Erreur : une seule index signature par interface.', en: 'Error: one index signature per interface.' }
		],
		0,
		{
			fr: 'Toute propriété déclarée doit respecter l’index signature : `string` n’est pas `number`.',
			en: 'Every declared property must honour the index signature: `string` is not `number`.'
		}
	)
];
