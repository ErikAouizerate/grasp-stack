import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Port depuis l’environnement', en: 'Port from the environment' },
		signature: 'function portOf(env: Record<string, string | undefined>): number {',
		prompt: {
			fr: 'Lis `PORT` et rends un nombre ; sans valeur, retombe sur 3000.',
			en: 'Read `PORT` and return a number; with no value, fall back to 3000.'
		},
		examples: [
			['portOf({ PORT: "8080" })', '8080'],
			['portOf({})', '3000']
		],
		solution: 'return Number(env.PORT ?? 3000);',
		hints: [
			{
				fr: 'L’environnement ne contient que des chaînes, et la clé peut manquer : deux conversions différentes.',
				en: 'The environment holds strings only, and the key may be missing: two different conversions.'
			},
			{
				fr: '`??` gère l’absence, et `Number` convertit la chaîne restante.',
				en: '`??` handles the missing case, and `Number` converts the remaining string.'
			}
		],
		why: {
			fr: '`Number("8080")` vaut 8080 et `Number(3000)` vaut 3000 : la conversion est totale, dans les deux branches.',
			en: '`Number("8080")` is 8080 and `Number(3000)` is 3000: the conversion is total in both branches.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Pluriel', en: 'Plural' },
		signature: 'function count(n: number): string {',
		prompt: {
			fr: 'Écris « 1 item » au singulier et « 0 items » au pluriel.',
			en: 'Write “1 item” in the singular and “0 items” in the plural.'
		},
		examples: [
			['count(1)', '"1 item"'],
			['count(0)', '"0 items"']
		],
		solution: "return `${n} item${n === 1 ? '' : 's'}`;",
		hints: [
			{
				fr: 'Une seule forme change, mais elle dépend du nombre : le suffixe est conditionnel.',
				en: 'Only one form changes, but it depends on the number: the suffix is conditional.'
			},
			{
				fr: 'Un gabarit de chaîne accepte une expression ternaire entre les accolades.',
				en: 'A template string accepts a ternary expression inside the braces.'
			}
		],
		why: {
			fr: 'Le test est `n === 1`, pas `n > 1` : zéro prend le pluriel en anglais comme en français.',
			en: 'The test is `n === 1`, not `n > 1`: zero takes the plural in English and in French.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Lecture seule décorative', en: 'Decorative read-only' },
		signature: 'function frozen(): readonly [1, 2, 3] {',
		prompt: {
			fr: 'Rends le tableau `[1, 2, 3]` avec le type le plus étroit possible.',
			en: 'Return the `[1, 2, 3]` array with the narrowest possible type.'
		},
		examples: [
			['frozen().length', '3'],
			['(frozen() as number[]).push(4)', '4']
		],
		solution: 'return [1, 2, 3] as const;',
		hints: [
			{
				fr: 'Le type de retour est un tableau readonly : l’annotation seule ne convaincra pas le compilateur sur un littéral.',
				en: 'The return type is a read-only array: the annotation alone will not convince the compiler on a literal.'
			},
			{
				fr: '`as const` sur un littéral de tableau produit directement un tuple en lecture seule.',
				en: '`as const` on an array literal produces a read-only tuple directly.'
			}
		],
		why: {
			fr: '`readonly` vit dans le type : un cast vers `number[]` rend `push` de nouveau légal, et le tableau l’accepte.',
			en: '`readonly` lives in the type: a cast to `number[]` makes `push` legal again, and the array accepts it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Moyenne et accumulateur', en: 'Average and accumulator' },
		signature: 'function average(xs: number[]): number {',
		prompt: {
			fr: 'Calcule la moyenne ; un tableau vide donne `NaN`, sans lever d’erreur.',
			en: 'Compute the average; an empty array gives `NaN`, without throwing.'
		},
		examples: [
			['average([2, 4])', '3'],
			['average([])', 'NaN']
		],
		solution: 'return xs.reduce((sum, x) => sum + x, 0) / xs.length;',
		hints: [
			{
				fr: 'La somme et la division sont deux étapes, et la division décide du cas vide.',
				en: 'The sum and the division are two steps, and the division decides the empty case.'
			},
			{
				fr: '`reduce` prend une valeur initiale, qui fixe aussi le type de l’accumulateur.',
				en: '`reduce` takes an initial value, which also fixes the accumulator’s type.'
			}
		],
		why: {
			fr: 'Avec `0` comme départ, l’accumulateur est un `number` : `0 / 0` vaut `NaN`, ce qui se lit sans exception.',
			en: 'With `0` as the start, the accumulator is a `number`: `0 / 0` is `NaN`, which reads without an exception.'
		}
	})
];
