import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`enum Tone { Low, High }` — que vaut `Tone.High` ?',
			en: '`enum Tone { Low, High }` — what is `Tone.High`?'
		},
		['1', '0', "'High'", 'undefined'],
		0,
		{
			fr: 'Sans valeur explicite, le premier membre vaut 0 et les suivants incrémentent.',
			en: 'With no explicit value, the first member is 0 and the next ones increment.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`enum Code { Ok = 5, Created }` — que vaut `Code.Created` ?',
			en: '`enum Code { Ok = 5, Created }` — what is `Code.Created`?'
		},
		['6', '1', '5', 'undefined'],
		0,
		{
			fr: 'L’incrément repart de la dernière valeur numérique écrite, pas de zéro.',
			en: 'The increment starts from the last written numeric value, not from zero.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi `Tone[1]` rend-il `\'High\'` pour un enum numérique ?',
			en: 'Why does `Tone[1]` return `\'High\'` for a numeric enum?'
		},
		[
			{ fr: 'L’objet émis contient le mapping inverse.', en: 'The emitted object carries the reverse mapping.' },
			{ fr: 'Le compilateur traduit l’indice en nom.', en: 'The compiler translates the index into a name.' },
			{ fr: '`Tone` est un tableau.', en: '`Tone` is an array.' },
			{ fr: 'Le mapping inverse existe pour tous les enums.', en: 'The reverse mapping exists for every enum.' }
		],
		0,
		{
			fr: 'Le code émis écrit `Tone[Tone["High"] = 1] = "High"` : les deux sens vivent dans l’objet.',
			en: 'The emitted code writes `Tone[Tone["High"] = 1] = "High"`: both directions live in the object.'
		}
	),
	q(
		'moyen',
		{
			fr: '`enum Status { Idle = \'idle\' }` — que vaut `Status[0]` ?',
			en: '`enum Status { Idle = \'idle\' }` — what is `Status[0]`?'
		},
		['undefined', "'idle'", "'Idle'", '0'],
		0,
		{
			fr: 'Un enum de chaînes n’émet pas de mapping inverse : la clé `0` n’existe pas.',
			en: 'A string enum emits no reverse mapping: the key `0` does not exist.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`const enum` : que demande-t-il de plus qu’un `enum` ?',
			en: '`const enum`: what does it require beyond an `enum`?'
		},
		[
			{ fr: 'Une compilation complète, qui remplace chaque usage par sa valeur.', en: 'A full compilation, replacing every use with its value.' },
			{ fr: 'Un fichier `.d.ts` séparé.', en: 'A separate `.d.ts` file.' },
			{ fr: 'Un flag à l’exécution.', en: 'A runtime flag.' },
			{ fr: 'Rien : c’est un simple raccourci.', en: 'Nothing: it is a simple shortcut.' }
		],
		0,
		{
			fr: 'Inliner chaque usage demande une compilation qui voit tous les fichiers, pas un effacement fichier par fichier.',
			en: 'Inlining every use needs a compilation that sees every file, not a file-by-file erasure.'
		}
	),
	q(
		'facile',
		{
			fr: '`let tone: Tone = Tone.Low;` — quel est le type de `tone` ?',
			en: '`let tone: Tone = Tone.Low;` — what is the type of `tone`?'
		},
		[
			{ fr: '`Tone`, qui couvre tous les membres.', en: '`Tone`, which covers every member.' },
			{ fr: '`Tone.Low` seulement.', en: '`Tone.Low` only.' },
			{ fr: '`number`', en: '`number`' },
			{ fr: '`string`', en: '`string`' }
		],
		0,
		{
			fr: 'Le nom de l’enum est un type union de ses membres, et une valeur qui porte l’objet.',
			en: 'The enum name is a union type of its members, and a value holding the object.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Peut-on écrire `const tone: Tone = 1` ?',
			en: 'Can you write `const tone: Tone = 1`?'
		},
		[
			{ fr: 'Oui pour un enum numérique, non pour un enum de chaînes.', en: 'Yes for a numeric enum, no for a string enum.' },
			{ fr: 'Oui dans les deux cas.', en: 'Yes in both cases.' },
			{ fr: 'Non dans les deux cas.', en: 'No in both cases.' },
			{ fr: 'Seulement avec un cast.', en: 'Only with a cast.' }
		],
		0,
		{
			fr: 'Un membre numérique est compatible avec `number`, un membre de chaîne ne l’est pas avec `string`.',
			en: 'A numeric member is compatible with `number`, a string member is not compatible with `string`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un enum qui mélange membres numériques et de chaînes : que dit le compilateur ?',
			en: 'An enum mixing numeric and string members: what does the compiler say?'
		},
		[
			{ fr: 'Il accepte, mais seul le mapping des membres numériques est émis.', en: 'It accepts, but only the numeric members get a reverse mapping.' },
			{ fr: 'Il refuse : un enum doit être homogène.', en: 'It refuses: an enum must be homogeneous.' },
			{ fr: 'Il accepte et émet les deux mappings.', en: 'It accepts and emits both mappings.' },
			{ fr: 'Il accepte et convertit tout en chaînes.', en: 'It accepts and converts everything to strings.' }
		],
		0,
		{
			fr: 'Les enums hétérogènes compilent, mais le mapping inverse se limite aux valeurs numériques.',
			en: 'Heterogeneous enums compile, but the reverse mapping is limited to numeric values.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Object.values(Tone)` sur `enum Tone { Low, High }` — que rend-il ?',
			en: '`Object.values(Tone)` on `enum Tone { Low, High }` — what does it return?'
		},
		["Les valeurs et les noms, entremêlés : `['Low', 'High', 0, 1]`", 'Les valeurs seulement', 'Les noms seulement', 'Un tableau vide'],
		0,
		{
			fr: 'L’objet contient les deux sens : parcourir ses valeurs ramène les noms et les nombres.',
			en: 'The object holds both directions: walking its values brings back the names and the numbers.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`enum Flag { Read = 1 << 0, Write = 1 << 1 }` — que vaut `Flag.Write` ?',
			en: '`enum Flag { Read = 1 << 0, Write = 1 << 1 }` — what is `Flag.Write`?'
		},
		['2', '1', '4', '10'],
		0,
		{
			fr: 'La valeur est une expression évaluée à la compilation : `1 << 1` vaut 2.',
			en: 'The value is an expression evaluated at compile time: `1 << 1` is 2.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que devient `namespace Util { export const x = 1 }` une fois compilé ?',
			en: 'What does `namespace Util { export const x = 1 }` become once compiled?'
		},
		[
			{ fr: 'Une fonction auto-appelée qui pose `x` sur un objet `Util`.', en: 'A self-calling function putting `x` on a `Util` object.' },
			{ fr: 'Rien : le namespace est effacé.', en: 'Nothing: the namespace is erased.' },
			{ fr: 'Un module ES avec un export nommé.', en: 'An ES module with a named export.' },
			{ fr: 'Une classe statique.', en: 'A static class.' }
		],
		0,
		{
			fr: 'Un namespace est une valeur : il survit sous forme d’IIFE, ce qui le rend fusionnable avec une classe ou un enum.',
			en: 'A namespace is a value: it survives as an IIFE, which is what makes it mergeable with a class or an enum.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi `enum` demande-t-il `--experimental-transform-types` sous node ?',
			en: 'Why does `enum` need `--experimental-transform-types` under node?'
		},
		[
			{ fr: 'Il faut produire du code, pas seulement effacer des annotations.', en: 'Code must be produced, not just annotations erased.' },
			{ fr: 'Les enums sont obsolètes.', en: 'Enums are deprecated.' },
			{ fr: 'Les enums sont réservés aux fichiers `.d.ts`.', en: 'Enums are reserved for `.d.ts` files.' },
			{ fr: 'Le mode strip les refuse pour des raisons de sécurité.', en: 'Strip mode refuses them for security reasons.' }
		],
		0,
		{
			fr: 'Le mode strip ne sait qu’effacer : un `enum` s’écrit en JavaScript, ce qui est une transformation.',
			en: 'Strip mode can only erase: an `enum` is written out in JavaScript, which is a transformation.'
		}
	),
	q(
		'facile',
		{
			fr: 'Enum contre union de littéraux (`\'low\' | \'high\'`) : quel est l’avantage de l’union ?',
			en: 'Enum versus a literal union (`\'low\' | \'high\'`): what is the advantage of the union?'
		},
		[
			{ fr: 'Rien à émettre : l’union est effacée, l’enum existe à l’exécution.', en: 'Nothing to emit: the union is erased, the enum exists at runtime.' },
			{ fr: 'L’union est vérifiée à l’exécution.', en: 'The union is checked at runtime.' },
			{ fr: 'L’union autorise le mapping inverse.', en: 'The union allows the reverse mapping.' },
			{ fr: 'L’union est plus rapide à compiler.', en: 'The union compiles faster.' }
		],
		0,
		{
			fr: 'Les deux types rendent le même service ; l’union ne coûte aucun octet à l’exécution.',
			en: 'Both types serve the same purpose; the union costs no byte at runtime.'
		}
	)
];
