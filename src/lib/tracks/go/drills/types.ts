import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme de 1 à n', en: 'Sum from 1 to n' },
		signature: 'func SumTo(n int) int {',
		prompt: {
			fr: 'Renvoie la somme des entiers de 1 à `n`, et `0` quand `n` vaut 0.',
			en: 'Return the sum of the integers from 1 to `n`, and `0` when `n` is 0.'
		},
		examples: [
			['fmt.Println(SumTo(4))', '10'],
			['fmt.Println(SumTo(0))', '0']
		],
		solution: [
			'total := 0',
			'for i := 1; i <= n; i++ {',
			'    total += i',
			'}',
			'return total'
		].join('\n'),
		hints: [
			{
				fr: 'Une boucle qui compte de 1 à `n` inclus suffit ; le cas `n == 0` ne demande aucun cas particulier.',
				en: 'A loop counting from 1 to `n` inclusive is enough; the `n == 0` case needs no special treatment.'
			},
			{
				fr: '`for i := 1; i <= n; i++` et un accumulateur déclaré avant la boucle.',
				en: '`for i := 1; i <= n; i++` and an accumulator declared before the loop.'
			}
		],
		why: {
			fr: 'Go n’a pas de boucle `while` : tout se fait avec `for`, et la forme à trois clauses est la plus lisible ici.',
			en: 'Go has no `while` loop: everything is a `for`, and the three-clause form is the readable one here.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Celsius en Fahrenheit', en: 'Celsius to Fahrenheit' },
		signature: 'func Celsius(f float64) float64 {',
		prompt: {
			fr: 'Renvoie `f` degrés Fahrenheit en Celsius : `(f - 32) * 5 / 9`.',
			en: 'Return `f` degrees Fahrenheit in Celsius: `(f - 32) * 5 / 9`.'
		},
		examples: [
			['fmt.Println(Celsius(212))', '100'],
			['fmt.Println(Celsius(-40))', '-40']
		],
		solution: 'return (f - 32) * 5 / 9',
		hints: [
			{
				fr: 'Tant qu’un opérande est un `float64`, les constantes `5` et `9` suivent : la division reste flottante.',
				en: 'As long as one operand is a `float64`, the constants `5` and `9` follow: the division stays a float one.'
			},
			{
				fr: 'Pas besoin de `float64(5)` ni de `5.0` : la multiplication commence par un `float64`.',
				en: 'No need for `float64(5)` or `5.0`: the multiplication starts with a `float64`.'
			}
		],
		why: {
			fr: '`5 / 9` entre deux entiers vaut `0` ; ici la première opération est flottante, donc toute l’expression l’est.',
			en: '`5 / 9` between two integers is `0`; here the first operation is a float one, so the whole expression is.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Nombre de chiffres', en: 'Digit count' },
		signature: 'func Digits(n int) int {',
		prompt: {
			fr: 'Renvoie le nombre de chiffres décimaux de `n`, qui n’est jamais négatif, et `1` pour 0.',
			en: 'Return the number of decimal digits of `n`, which is never negative, and `1` for 0.'
		},
		examples: [
			['fmt.Println(Digits(1234))', '4'],
			['fmt.Println(Digits(0))', '1']
		],
		solution: [
			'if n == 0 {',
			'    return 1',
			'}',
			'count := 0',
			'for n > 0 {',
			'    count++',
			'    n /= 10',
			'}',
			'return count'
		].join('\n'),
		hints: [
			{
				fr: 'La boucle peut consommer `n` elle-même : le paramètre est une copie, personne d’autre ne le lit.',
				en: 'The loop can consume `n` itself: the parameter is a copy and nobody else reads it.'
			},
			{
				fr: 'Une division entière par 10 enlève un chiffre à chaque tour ; zéro est le seul cas qui n’entre pas dans la boucle.',
				en: 'An integer division by 10 drops one digit per turn; zero is the only case that never enters the loop.'
			}
		],
		why: {
			fr: '`n /= 10` sur des `int` tronque : c’est le reste perdu qui fait avancer la boucle, sans conversion.',
			en: '`n /= 10` on `int` truncates: the dropped remainder is what moves the loop along, with no conversion.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Moyenne entière', en: 'Integer mean' },
		signature: 'func Avg(xs []int) float64 {',
		prompt: {
			fr: 'Renvoie la moyenne exacte des entiers de `xs`, et `NaN` pour une liste vide.',
			en: 'Return the exact mean of the integers in `xs`, and `NaN` for an empty slice.'
		},
		examples: [
			['fmt.Println(Avg([]int{1, 2, 3, 4}))', '2.5'],
			['fmt.Println(Avg([]int{2, 2}))', '2'],
			['fmt.Println(Avg([]int{}))', 'NaN']
		],
		solution: [
			'sum := 0',
			'for _, x := range xs {',
			'    sum += x',
			'}',
			'return float64(sum) / float64(len(xs))'
		].join('\n'),
		hints: [
			{
				fr: 'La somme et la longueur sont des `int` : c’est au moment de diviser que le type décide du résultat.',
				en: 'The sum and the length are `int`: the type decides the result at the division.'
			},
			{
				fr: 'Convertir les deux opérandes en `float64` avant `/` ; `float64(sum / len(xs))` ne rend que la partie entière.',
				en: 'Convert both operands to `float64` before `/`; `float64(sum / len(xs))` only returns the whole part.'
			}
		],
		why: {
			fr: '`sum / len(xs)` entre deux `int` perd le reste : la conversion doit précéder la division, pas la suivre.',
			en: '`sum / len(xs)` between two `int` loses the remainder: the conversion has to come before the division, not after.'
		}
	})
];
