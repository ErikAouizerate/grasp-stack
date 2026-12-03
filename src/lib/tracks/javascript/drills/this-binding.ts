import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Lier une fonction à son receveur', en: 'Bind a function to its receiver' },
		signature: 'function bindTo(fn, receiver) {',
		prompt: {
			fr: 'Renvoie le résultat de `fn` appelée avec `receiver` comme `this`.',
			en: 'Return the result of `fn` called with `receiver` as `this`.'
		},
		examples: [
			['bindTo(function () { return this.n; }, { n: 2 })', '2'],
			['bindTo(function () { return this === undefined; }, {})', 'false']
		],
		solution: 'return fn.bind(receiver)();',
		hints: [
			{
				fr: 'Ce qui sort est le résultat de l’appel, pas la fonction liée elle-même.',
				en: 'What comes out is the result of the call, not the bound function itself.'
			},
			{
				fr: '`bind` fige le receveur, puis un appel immédiat `()`.',
				en: '`bind` freezes the receiver, then an immediate `()` call.'
			}
		],
		why: {
			fr: '`bind` fabrique une fonction dont le receveur est figé : sans l’appel `()`, on renverrait la fonction.',
			en: '`bind` builds a function with a frozen receiver: without the `()` call, you would return the function.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Arrow et receveur hérité', en: 'Arrow and inherited receiver' },
		signature: 'function readThis() {',
		prompt: {
			fr: 'Lis `this.name` depuis une arrow déclarée dans la fonction, puis renvoie le résultat.',
			en: 'Read `this.name` from an arrow declared inside the function, then return the result.'
		},
		examples: [
			["readThis.call({ name: 'ada' })", '"ada"'],
			["readThis.call({ name: '' })", '""']
		],
		solution: 'const read = () => this.name;\nreturn read();',
		hints: [
			{
				fr: 'Le `this` attendu est celui du `call` : la fonction interne ne doit pas en recevoir un autre.',
				en: 'The expected `this` is the one from `call`: the inner function must not get one of its own.'
			},
			{
				fr: 'Déclare une fléchée `() => this.name`, puis appelle-la pour rendre la valeur.',
				en: 'Declare an arrow `() => this.name`, then call it to return the value.'
			}
		],
		why: {
			fr: 'L’arrow n’a pas de `this` propre : elle lit celui de la fonction qui l’a créée, donc le receveur du `call`.',
			en: 'The arrow has no `this` of its own: it reads the one of the function that created it, so the `call` receiver.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Lier deux fois', en: 'Bind twice' },
		signature: 'function firstReceiver(one, two, fn) {',
		prompt: {
			fr: 'Lie `fn` à `one`, puis à `two`, appelle le résultat et renvoie sa valeur.',
			en: 'Bind `fn` to `one`, then to `two`, call the result, and return its value.'
		},
		examples: [
			['firstReceiver({ n: 1 }, { n: 2 }, function () { return this.n; })', '1'],
			['firstReceiver({ n: 1 }, undefined, function () { return this.n; })', '1']
		],
		solution: 'return fn.bind(one).bind(two)();',
		hints: [
			{
				fr: 'Deux liaisons qui se suivent : la première tient, la seconde s’ignore.',
				en: 'Two bindings in a row: the first holds, the second is ignored.'
			},
			{
				fr: '`bind` deux fois de suite, puis l’appel `()`.',
				en: '`bind` twice in a row, then the `()` call.'
			}
		],
		why: {
			fr: 'Une fonction liée ignore le second `bind` : le premier receveur reste le bon.',
			en: 'A bound function ignores the second `bind`: the first receiver stays.'
		}
	}),
	d({
		level: 'moyen',
		title: {
			fr: 'Receveur explicite d’une méthode détachée',
			en: 'Explicit receiver of a detached method'
		},
		signature: 'function readFor(object, receiver) {',
		prompt: {
			fr: 'Détache `read` de `object`, puis appelle-la avec `receiver` comme `this`.',
			en: 'Detach `read` from `object`, then call it with `receiver` as `this`.'
		},
		examples: [
			["readFor({ name: 'ada', read() { return this.name; } }, { name: 'bob' })", '"bob"'],
			["readFor({ name: 'ada', read() { return this.name; } }, {})", 'undefined']
		],
		solution: 'const { read } = object;\nreturn read.call(receiver);',
		hints: [
			{
				fr: 'La méthode sort de son objet : le receveur devient celui qu’on passe en argument.',
				en: 'The method leaves its object: the receiver becomes the one passed as an argument.'
			},
			{
				fr: 'Détache la méthode, puis `call` avec le receveur.',
				en: 'Detach the method, then `call` with the receiver.'
			}
		],
		why: {
			fr: 'Une référence détachée perd son objet : `call` est ce qui remet le receveur, et l’objet d’origine n’a plus voix au chapitre.',
			en: 'A detached reference loses its object: `call` puts the receiver back, and the original object no longer has a say.'
		}
	})
];
