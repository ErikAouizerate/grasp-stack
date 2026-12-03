import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Le cast ne convertit pas', en: 'A cast does not convert' },
		signature: 'function asNumber(value: unknown): number {',
		prompt: {
			fr: 'Affirme au compilateur que `value` est un nombre, sans rien convertir.',
			en: 'Claim to the compiler that `value` is a number, without converting anything.'
		},
		examples: [
			['asNumber(7)', '7'],
			['typeof asNumber("5")', '"string"']
		],
		solution: 'return value as number;',
		hints: [
			{
				fr: 'L’appelant passe ce qu’il veut : tu ne dois pas toucher à la valeur.',
				en: 'The caller passes anything: you must not touch the value.'
			},
			{
				fr: 'Une assertion de type s’écrit avec le mot-clé `as`.',
				en: 'A type assertion is written with the `as` keyword.'
			}
		],
		why: {
			fr: "Un `as` ne survit pas à la compilation : `'5'` reste une chaîne, avec son `typeof`.",
			en: "An `as` does not survive compilation: `'5'` stays a string, with its `typeof`."
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Convertir pour de vrai', en: 'Convert for real' },
		signature: 'function toNumber(value: unknown): number {',
		prompt: {
			fr: 'Rends un nombre, même quand l’argument n’en est pas un.',
			en: 'Return a number, even when the argument is not one.'
		},
		examples: [
			['toNumber("42")', '42'],
			['toNumber("42px")', 'NaN']
		],
		solution: 'return Number(value);',
		hints: [
			{
				fr: 'Le type de retour est une promesse du compilateur : il faut une conversion réelle.',
				en: 'The return type is a promise from the compiler: a real conversion is needed.'
			},
			{
				fr: 'Le constructeur `Number`, appelé sans `new`, convertit n’importe quelle valeur.',
				en: 'The `Number` constructor, called without `new`, converts any value.'
			}
		],
		why: {
			fr: '`Number("42px")` vaut `NaN` : la conversion est totale, contrairement à `parseInt` qui lit la tête.',
			en: '`Number("42px")` is `NaN`: the conversion is total, unlike `parseInt` which reads the numeric head.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Générique effacé', en: 'Erased generic' },
		signature: 'function first<T>(items: T[]): T | undefined {',
		prompt: {
			fr: 'Renvoie le premier élément, ou `undefined` quand le tableau est vide.',
			en: 'Return the first item, or `undefined` when the array is empty.'
		},
		examples: [
			['first([3, 1, 2])', '3'],
			['first<string>([] as string[])', 'undefined']
		],
		solution: 'return items[0];',
		hints: [
			{
				fr: 'Le paramètre de type ne sert qu’au compilateur : aucune vérification n’est possible.',
				en: 'The type parameter serves the compiler only: no check is possible.'
			},
			{
				fr: 'Un accès par indice suffit, et il renvoie déjà `undefined` hors bornes.',
				en: 'An index access is enough, and it already yields `undefined` out of range.'
			}
		],
		why: {
			fr: '`first<number>` ne reçoit aucun argument à l’exécution : le générique est effacé, l’indice reste.',
			en: '`first<number>` receives no argument at runtime: the generic is erased, the index access remains.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Assertion non nulle', en: 'Non-null assertion' },
		signature: 'function initial(name?: string): string {',
		prompt: {
			fr: 'Renvoie la première lettre, en assumant que `name` est toujours fourni.',
			en: 'Return the first letter, assuming `name` is always provided.'
		},
		examples: [
			['initial("Ada")', '"A"'],
			['initial()', 'TypeError']
		],
		solution: 'return name![0];',
		hints: [
			{
				fr: 'Le paramètre est optionnel mais le retour ne l’est pas : le compilateur refuse `name[0]`.',
				en: 'The parameter is optional but the return is not: the compiler refuses `name[0]`.'
			},
			{
				fr: 'Le suffixe `!` retire `undefined` du type, sans rien vérifier à l’exécution.',
				en: 'The `!` suffix removes `undefined` from the type, checking nothing at runtime.'
			}
		],
		why: {
			fr: '`!` est effacé : appelé sans argument, le corps lit `undefined[0]` et lève un `TypeError`.',
			en: '`!` is erased: called with no argument, the body reads `undefined[0]` and throws a `TypeError`.'
		}
	})
];
