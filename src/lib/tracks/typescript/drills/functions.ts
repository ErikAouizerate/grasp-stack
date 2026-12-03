import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Salutation', en: 'Greeting' },
		signature: "function greet(name: string, greeting: string = 'hello'): string {",
		prompt: {
			fr: 'Rends « hello ada » ; sans second argument, le salutation par défaut sert.',
			en: 'Return “hello ada”; with no second argument, the default greeting is used.'
		},
		examples: [
			['greet("ada")', '"hello ada"'],
			['greet("ada", "hi")', '"hi ada"']
		],
		solution: 'return `${greeting} ${name}`;',
		hints: [
			{
				fr: 'Le paramètre a déjà sa valeur quand le corps commence : rien à tester.',
				en: 'The parameter already has its value when the body starts: nothing to test.'
			},
			{
				fr: 'Un gabarit de chaîne suffit, dans l’ordre salutation puis nom.',
				en: 'A template string is enough, greeting then name.'
			}
		],
		why: {
			fr: 'Le défaut s’applique à l’absence, pas à `undefined` explicite ? Si : `undefined` déclenche le défaut aussi.',
			en: 'The default applies to a missing argument, and to explicit `undefined` as well.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Somme des restes', en: 'Sum of the rest' },
		signature: 'function sum(...values: number[]): number {',
		prompt: {
			fr: 'Additionne tous les arguments reçus ; sans argument, la somme vaut 0.',
			en: 'Add up every argument received; with no argument, the sum is 0.'
		},
		examples: [
			['sum(1, 2, 3)', '6'],
			['sum()', '0']
		],
		solution: 'return values.reduce((total, value) => total + value, 0);',
		hints: [
			{
				fr: 'Une liste de longueur inconnue se parcourt, elle ne s’additionne pas terme à terme.',
				en: 'A list of unknown length is walked, not summed term by term.'
			},
			{
				fr: '`reduce` avec un départ à `0` couvre aussi l’appel sans argument.',
				en: '`reduce` with a `0` start also covers the call with no argument.'
			}
		],
		why: {
			fr: 'Le `0` initial est ce qui rend l’appel vide valide : sans lui, `reduce` lèverait.',
			en: 'The initial `0` is what makes the empty call valid: without it, `reduce` would throw.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Prix et this', en: 'Price and this' },
		signature: 'function price(this: { base: number }, factor: number): number {',
		prompt: {
			fr: 'Multiplie la base de l’objet d’appel par le facteur.',
			en: 'Multiply the call object’s base by the factor.'
		},
		examples: [
			['price.call({ base: 10 }, 2)', '20'],
			['price.call({ base: 0 }, 5)', '0']
		],
		solution: 'return this.base * factor;',
		hints: [
			{
				fr: '`this` n’est pas un argument : l’appelant le fixe par `call` ou par la méthode d’un objet.',
				en: '`this` is not an argument: the caller fixes it with `call` or as an object method.'
			},
			{
				fr: 'Deux lectures : `this.base` et le paramètre `factor`, une multiplication.',
				en: 'Two reads: `this.base` and the `factor` parameter, one multiplication.'
			}
		],
		why: {
			fr: 'Le paramètre `this` disparaît à la compilation : si l’appel ne fournit rien, `this.base` lève.',
			en: 'The `this` parameter disappears at compile time: if the call provides nothing, `this.base` throws.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Passer à travers', en: 'Pass through' },
		signature: 'function tap<T>(value: T, visit: (value: T) => void): T {',
		prompt: {
			fr: 'Appelle `visit` sur la valeur, puis rend la valeur inchangée.',
			en: 'Call `visit` on the value, then return the value unchanged.'
		},
		examples: [
			['tap(2, (n) => console.log(n))', '2'],
			['tap("a", (s) => console.log(s.length))', '"a"']
		],
		solution: ['visit(value);', 'return value;'].join('\n'),
		hints: [
			{
				fr: 'L’effet et le retour sont deux étapes distinctes.',
				en: 'The effect and the return are two separate steps.'
			},
			{
				fr: '`visit(value)` d’abord, puis `return value` : le retour de `visit` est ignoré.',
				en: '`visit(value)` first, then `return value`: `visit`’s return is ignored.'
			}
		],
		why: {
			fr: 'Un callback typé `=> void` peut rendre quelque chose : `tap` ne le lit pas et rend l’original.',
			en: 'A callback typed `=> void` may return something: `tap` does not read it and returns the original.'
		}
	})
];
