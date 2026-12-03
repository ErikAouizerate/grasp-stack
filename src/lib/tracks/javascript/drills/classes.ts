import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Méthodes et prototype', en: 'Methods and the prototype' },
		signature: 'function methodNames(Box) {',
		prompt: {
			fr: 'Renvoie les noms des propriétés propres du prototype de `Box`.',
			en: 'Return the names of the own properties of `Box`’s prototype.'
		},
		examples: [
			['methodNames(class { read() {} })', '["constructor","read"]'],
			['methodNames(class {})', '["constructor"]']
		],
		solution: 'return Object.getOwnPropertyNames(Box.prototype);',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Les méthodes sont non énumérables sur `Box.prototype` : `Object.keys` ne les voit pas, `getOwnPropertyNames` si.',
			en: 'Methods are non-enumerable on `Box.prototype`: `Object.keys` misses them, `getOwnPropertyNames` does not.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'new sur un non-constructeur', en: 'new on a non-constructor' },
		signature: 'function newError(Factory) {',
		prompt: {
			fr: 'Appelle `new Factory()` et renvoie le nom de l’erreur levée, ou `undefined` si aucune.',
			en: 'Call `new Factory()` and return the name of the thrown error, or `undefined` if none.'
		},
		examples: [
			['newError(() => {})', '"TypeError"'],
			['newError(class {})', 'undefined']
		],
		solution: 'try { new Factory(); } catch (e) { return e.name; }',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Une arrow n’a pas de `[[Construct]]` : `new` lève une `TypeError`, que le `try` transforme en nom.',
			en: 'An arrow has no `[[Construct]]`: `new` throws a `TypeError`, which the `try` turns into a name.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'in contre hasOwn', en: 'in versus hasOwn' },
		signature: 'function finds(instance) {',
		prompt: {
			fr: 'Renvoie `true` si `read` est atteignable sur `instance`, y compris par son prototype.',
			en: 'Return `true` if `read` is reachable on `instance`, including through its prototype.'
		},
		examples: [
			['finds(new (class { read() {} })())', 'true'],
			['finds({ read: undefined })', 'true'],
			['finds({})', 'false']
		],
		solution: "return 'read' in instance;",
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`in` remonte la chaîne de prototypes et ignore la valeur ; `hasOwn` s’arrête aux propriétés propres.',
			en: '`in` walks the prototype chain and ignores the value; `hasOwn` stops at own properties.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Constructeur implicite', en: 'Implicit constructor' },
		signature: 'function forwarded(Base) {',
		prompt: {
			fr: 'Déclare une sous-classe de `Base` sans constructeur, instancie-la avec `3` et renvoie son champ `n`.',
			en: 'Declare a subclass of `Base` with no constructor, instantiate it with `3`, and return its `n` field.'
		},
		examples: [
			['forwarded(class { constructor(n) { this.n = n; } })', '3'],
			['forwarded(class { constructor(...args) { this.n = args.length; } })', '1']
		],
		solution: 'class Sub extends Base {}\nreturn new Sub(3).n;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Sans constructeur, la sous-classe en reçoit un qui relaie `...args` à `super` : les arguments arrivent au parent.',
			en: 'With no constructor, the subclass gets one that forwards `...args` to `super`: the arguments reach the parent.'
		}
	})
];
