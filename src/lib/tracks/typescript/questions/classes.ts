import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`private` contre `#` : lequel protège vraiment la valeur à l’exécution ?',
			en: '`private` versus `#`: which one really protects the value at runtime?'
		},
		[
			{ fr: '`#`, que le moteur refuse depuis l’extérieur.', en: '`#`, which the engine refuses from outside.' },
			{ fr: '`private`, qui lève une erreur à l’accès.', en: '`private`, which throws on access.' },
			{ fr: 'Les deux, à l’identique.', en: 'Both, identically.' },
			{ fr: 'Aucun : la classe scelle ses champs.', en: 'Neither: the class seals its fields.' }
		],
		0,
		{
			fr: '`private` est effacé : l’accès reste possible depuis du JavaScript. `#` est une contrainte du moteur.',
			en: '`private` is erased: access stays possible from JavaScript. `#` is an engine constraint.'
		}
	),
	q(
		'facile',
		{
			fr: '`constructor(private name: string) {}` — qu’est-ce que ça déclare ?',
			en: '`constructor(private name: string) {}` — what does it declare?'
		},
		[
			{ fr: 'Un champ `name` créé depuis le paramètre.', en: 'A `name` field created from the parameter.' },
			{ fr: 'Un paramètre local, sans champ.', en: 'A local parameter, with no field.' },
			{ fr: 'Un champ `#name` réellement privé.', en: 'A really private `#name` field.' },
			{ fr: 'Un getter `name`.', en: 'A `name` getter.' }
		],
		0,
		{
			fr: 'La propriété de paramètre est un raccourci : le champ est déclaré et affecté dans le constructeur.',
			en: 'A parameter property is a shortcut: the field is declared and assigned in the constructor.'
		}
	),
	q(
		'moyen',
		{
			fr: '`readonly id: number` — que se passe-t-il si `this.id = 2` est écrit dans une méthode ?',
			en: '`readonly id: number` — what happens if `this.id = 2` is written in a method?'
		},
		[
			{ fr: 'Erreur de compilation : l’écriture est interdite hors constructeur.', en: 'Compile error: writing is forbidden outside the constructor.' },
			{ fr: 'Erreur à l’exécution.', en: 'A runtime error.' },
			{ fr: 'L’écriture passe, sans bruit.', en: 'The write goes through quietly.' },
			{ fr: 'Le champ devient `undefined`.', en: 'The field becomes `undefined`.' }
		],
		0,
		{
			fr: '`readonly` est vérifié à la compilation seulement : un cast ou un objet brut contourne la règle.',
			en: '`readonly` is checked at compile time only: a cast or a raw object gets around the rule.'
		}
	),
	q(
		'moyen',
		{
			fr: '`abstract class Shape` — que peut-on écrire ?',
			en: '`abstract class Shape` — what can be written?'
		},
		[
			{ fr: 'On en hérite, mais `new Shape()` ne compile pas.', en: 'It can be extended, but `new Shape()` does not compile.' },
			{ fr: '`new Shape()` fonctionne, sans méthode abstraite.', en: '`new Shape()` works, without the abstract method.' },
			{ fr: 'Rien : la classe est effacée.', en: 'Nothing: the class is erased.' },
			{ fr: 'Un `new Shape()` qui lève à l’exécution.', en: 'A `new Shape()` that throws at runtime.' }
		],
		0,
		{
			fr: '`abstract` est effacé : à l’exécution, `Shape` est une classe ordinaire, que seul le compilateur interdit.',
			en: '`abstract` is erased: at runtime `Shape` is an ordinary class, forbidden by the compiler alone.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Avec `useDefineForClassFields` (cible ES2022), que pose `class A { x: number }` sur une instance ?',
			en: 'With `useDefineForClassFields` (ES2022 target), what does `class A { x: number }` put on an instance?'
		},
		[
			{ fr: 'Une propriété propre valant `undefined`, qui masque le prototype.', en: 'An own property worth `undefined`, shadowing the prototype.' },
			{ fr: 'Rien du tout.', en: 'Nothing at all.' },
			{ fr: 'Une propriété qui lit le prototype.', en: 'A property that reads the prototype.' },
			{ fr: 'Une erreur, un champ doit être initialisé.', en: 'An error, a field must be initialised.' }
		],
		0,
		{
			fr: 'Un champ déclaré sans valeur existe quand même : il écrase ce que le prototype fournissait sous ce nom.',
			en: 'A field declared without a value still exists: it overwrites whatever the prototype provided under that name.'
		}
	),
	q(
		'facile',
		{
			fr: '`new Error(\'x\') instanceof Error` — sur quoi `instanceof` s’appuie-t-il ?',
			en: '`new Error(\'x\') instanceof Error` — what does `instanceof` rely on?'
		},
		[
			{ fr: 'La chaîne de prototypes.', en: 'The prototype chain.' },
			{ fr: 'Le nom de la classe.', en: 'The class name.' },
			{ fr: 'Les champs de l’objet.', en: 'The object’s fields.' },
			{ fr: 'Le type déclaré de la variable.', en: 'The variable’s declared type.' }
		],
		0,
		{
			fr: '`instanceof` remonte la chaîne de prototypes : deux objets de même forme mais de classes différentes échouent.',
			en: '`instanceof` walks the prototype chain: two objects of the same shape but different classes fail.'
		}
	),
	q(
		'moyen',
		{
			fr: '`class File implements Reader` — que garantit `implements` ?',
			en: '`class File implements Reader` — what does `implements` guarantee?'
		},
		[
			{ fr: 'La forme de la classe, vérifiée à la compilation seulement.', en: 'The class’s shape, checked at compile time only.' },
			{ fr: 'Un héritage des méthodes de `Reader`.', en: 'Inherited `Reader` methods.' },
			{ fr: 'Un test `instanceof Reader` à l’exécution.', en: 'An `instanceof Reader` test at runtime.' },
			{ fr: 'La copie des champs de `Reader`.', en: 'A copy of `Reader`’s fields.' }
		],
		0,
		{
			fr: '`implements` est une vérification de forme : elle disparaît à la compilation, et n’hérite de rien.',
			en: '`implements` is a shape check: it disappears at compile time and inherits nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Dans une sous-classe, dans quel ordre les initialisations se font-elles ?',
			en: 'In a subclass, in what order do initialisations happen?'
		},
		[
			{ fr: 'Les champs du parent, puis `super()`, puis les champs de l’enfant.', en: 'The parent’s fields, then `super()`, then the child’s fields.' },
			{ fr: 'Les champs de l’enfant, puis ceux du parent.', en: 'The child’s fields, then the parent’s.' },
			{ fr: 'Tous les champs avant `super()`.', en: 'Every field before `super()`.' },
			{ fr: 'Dans l’ordre alphabétique des champs.', en: 'In alphabetical order of the fields.' }
		],
		0,
		{
			fr: 'L’enfant ne peut pas toucher `this` avant `super()` : ses champs sont donc initialisés en dernier.',
			en: 'The child cannot touch `this` before `super()`: its fields are therefore initialised last.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const { method } = new Counter(); method()` — que se passe-t-il ?',
			en: '`const { method } = new Counter(); method()` — what happens?'
		},
		[
			{ fr: '`this` est perdu : l’appel ne passe plus par l’instance.', en: '`this` is lost: the call no longer goes through the instance.' },
			{ fr: 'Rien, la méthode reste liée.', en: 'Nothing, the method stays bound.' },
			{ fr: '`this` devient `window`.', en: '`this` becomes `window`.' },
			{ fr: 'La méthode est copiée et liée.', en: 'The method is copied and bound.' }
		],
		0,
		{
			fr: '`this` vient du site d’appel : détachée, la méthode ne sait plus sur quel objet elle travaille.',
			en: '`this` comes from the call site: detached, the method no longer knows which object it works on.'
		}
	),
	q(
		'moyen',
		{
			fr: '`JSON.stringify(new User(\'ada\', 36))` avec `private name` et `public age` : que voit-on ?',
			en: '`JSON.stringify(new User(\'ada\', 36))` with `private name` and `public age`: what shows up?'
		},
		[
			{ fr: 'Les deux champs, `private` compris.', en: 'Both fields, `private` included.' },
			{ fr: '`age` seulement.', en: '`age` only.' },
			{ fr: 'Aucun champ.', en: 'No field at all.' },
			{ fr: 'Une erreur de sérialisation.', en: 'A serialisation error.' }
		],
		0,
		{
			fr: '`private` est effacé : la propriété est publique à l’exécution. Seul `#` reste hors de portée.',
			en: '`private` is erased: the property is public at runtime. Only `#` stays out of reach.'
		}
	),
	q(
		'moyen',
		{
			fr: '`super.method()` dans une sous-classe : sur quoi porte l’appel ?',
			en: '`super.method()` in a subclass: what does the call target?'
		},
		[
			{ fr: 'La méthode du parent, avec `this` sur l’instance courante.', en: 'The parent’s method, with `this` on the current instance.' },
			{ fr: 'La méthode du parent, avec un `this` neuf.', en: 'The parent’s method, with a fresh `this`.' },
			{ fr: 'La méthode de la sous-classe, sans récursion.', en: 'The subclass method, without recursion.' },
			{ fr: 'Une copie de la méthode du parent.', en: 'A copy of the parent’s method.' }
		],
		0,
		{
			fr: '`super` remonte la chaîne pour trouver la méthode, mais `this` reste l’instance qui a reçu l’appel.',
			en: '`super` walks the chain to find the method, but `this` stays the instance that received the call.'
		}
	),
	q(
		'facile',
		{
			fr: '`override` devant une méthode : à quoi sert-il ?',
			en: '`override` before a method: what is it for?'
		},
		[
			{ fr: 'À faire vérifier que la méthode existe bien dans le parent.', en: 'To have the compiler check the method really exists in the parent.' },
			{ fr: 'À remplacer la méthode à l’exécution.', en: 'To replace the method at runtime.' },
			{ fr: 'À rendre la méthode privée.', en: 'To make the method private.' },
			{ fr: 'À appeler `super` automatiquement.', en: 'To call `super` automatically.' }
		],
		0,
		{
			fr: '`override` ne change rien à l’exécution : il attrape une faute de frappe qui créerait une méthode morte.',
			en: '`override` changes nothing at runtime: it catches a typo that would create a dead method.'
		}
	),
	q(
		'difficile',
		{
			fr: '`#count in instance` : que teste cette expression ?',
			en: '`#count in instance`: what does that expression test?'
		},
		[
			{ fr: 'La présence du champ privé, depuis la classe qui le déclare.', en: 'The presence of the private field, from the class that declares it.' },
			{ fr: 'La présence d’une clé `count` publique.', en: 'The presence of a public `count` key.' },
			{ fr: 'Une erreur : `in` refuse les champs privés.', en: 'An error: `in` refuses private fields.' },
			{ fr: 'Le type du champ.', en: 'The field’s type.' }
		],
		0,
		{
			fr: 'La syntaxe `#x in obj` est la seule façon de tester un champ privé, et elle n’est valide que dans la classe.',
			en: 'The `#x in obj` syntax is the only way to test a private field, and it is valid only inside the class.'
		}
	)
];
