import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Méthodes et prototype', en: 'Methods and the prototype' },
		'function methodNames(Box) {',
		{
			fr: 'Renvoie les noms des propriétés propres du prototype de `Box`.',
			en: 'Return the names of the own properties of `Box`’s prototype.'
		},
		[
			['methodNames(class { read() {} })', '["constructor","read"]'],
			['methodNames(class {})', '["constructor"]']
		],
		['return', 'Object.getOwnPropertyNames(', 'Box.prototype', ');'],
		[
			'Object.keys(Box.prototype)',
			'Object.keys(new Box())',
			'Object.getOwnPropertyNames(Box)',
			'Object.getOwnPropertyNames(new Box())'
		],
		{
			fr: 'Les méthodes sont non énumérables sur `Box.prototype` : `Object.keys` ne les voit pas, `getOwnPropertyNames` si.',
			en: 'Methods are non-enumerable on `Box.prototype`: `Object.keys` misses them, `getOwnPropertyNames` does not.'
		},
		'return Object.getOwnPropertyNames(Box.prototype);'
	),
	d(
		'facile',
		{ fr: 'new sur un non-constructeur', en: 'new on a non-constructor' },
		'function newError(Factory) {',
		{
			fr: 'Appelle `new Factory()` et renvoie le nom de l’erreur levée, ou `undefined` si aucune.',
			en: 'Call `new Factory()` and return the name of the thrown error, or `undefined` if none.'
		},
		[
			['newError(() => {})', '"TypeError"'],
			['newError(class {})', 'undefined']
		],
		['try', '{', 'new', 'Factory();', '}', 'catch', '(', 'e', ')', '{', 'return', 'e.name;', '}'],
		[
			'new Factory();',
			'return new Factory();',
			'try { Factory(); } catch (e) { return e.name; }',
			'try { new Factory(); } catch { return "Error"; }'
		],
		{
			fr: 'Une arrow n’a pas de `[[Construct]]` : `new` lève une `TypeError`, que le `try` transforme en nom.',
			en: 'An arrow has no `[[Construct]]`: `new` throws a `TypeError`, which the `try` turns into a name.'
		},
		'try { new Factory(); } catch (e) { return e.name; }'
	),
	d(
		'moyen',
		{ fr: 'in contre hasOwn', en: 'in versus hasOwn' },
		'function finds(instance) {',
		{
			fr: 'Renvoie `true` si `read` est atteignable sur `instance`, y compris par son prototype.',
			en: 'Return `true` if `read` is reachable on `instance`, including through its prototype.'
		},
		[
			['finds(new (class { read() {} })())', 'true'],
			['finds({ read: undefined })', 'true'],
			['finds({})', 'false']
		],
		['return', "'read'", 'in', 'instance;'],
		[
			'Object.hasOwn(instance, "read")',
			'Object.keys(instance).includes("read")',
			'instance.read !== undefined'
		],
		{
			fr: '`in` remonte la chaîne de prototypes et ignore la valeur ; `hasOwn` s’arrête aux propriétés propres.',
			en: '`in` walks the prototype chain and ignores the value; `hasOwn` stops at own properties.'
		},
		"return 'read' in instance;"
	),
	d(
		'moyen',
		{ fr: 'Constructeur implicite', en: 'Implicit constructor' },
		'function forwarded(Base) {',
		{
			fr: 'Déclare une sous-classe de `Base` sans constructeur, instancie-la avec `3` et renvoie son champ `n`.',
			en: 'Declare a subclass of `Base` with no constructor, instantiate it with `3`, and return its `n` field.'
		},
		[
			['forwarded(class { constructor(n) { this.n = n; } })', '3'],
			['forwarded(class { constructor(...args) { this.n = args.length; } })', '1']
		],
		['class', 'Sub', 'extends', 'Base', '{}', '\n', 'return', 'new', 'Sub(3).n;'],
		[
			'return new Sub().n;',
			'class Sub extends Base { constructor() { super([]); } }',
			'return new Base(3).n;'
		],
		{
			fr: 'Sans constructeur, la sous-classe en reçoit un qui relaie `...args` à `super` : les arguments arrivent au parent.',
			en: 'With no constructor, the subclass gets one that forwards `...args` to `super`: the arguments reach the parent.'
		},
		'class Sub extends Base {}\nreturn new Sub(3).n;'
	)
];
