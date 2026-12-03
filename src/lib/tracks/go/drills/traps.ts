import { d } from './helpers.ts';

/**
 * Pièges: the drills of the theme. Each one turns a trap into something the
 * reader writes: the copy `range` hands out, the order a tagless `switch`
 * resolves, the `err` a `:=` shadows, the accumulator `+=` recopies.
 */
export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Double en place', en: 'Double in place' },
		signature: 'func DoubleAll(xs []int) {',
		prompt: {
			fr: 'Double chaque élément de `xs` sur place : la slice reçue doit changer, pas une copie.',
			en: 'Double every element of `xs` in place: the slice passed in must change, not a copy.'
		},
		examples: [
			['xs := []int{1, 2, 3}\nDoubleAll(xs)\nfmt.Println(xs)', '[2 4 6]'],
			['xs := []int{-1}\nDoubleAll(xs)\nfmt.Println(xs)', '[-2]'],
			['xs := []int{}\nDoubleAll(xs)\nfmt.Println(xs)', '[]']
		],
		solution: ['for i := range xs {', '    xs[i] *= 2', '}'].join('\n'),
		hints: [
			{
				fr: 'La variable d’élément de `range` est une copie : tout ce que tu lui écris reste dans la boucle.',
				en: 'The element variable of `range` is a copy: whatever you write into it stays inside the loop.'
			},
			{
				fr: 'Parcours les indices (`for i := range xs`) et écris dans `xs[i]`.',
				en: 'Walk the indices (`for i := range xs`) and write into `xs[i]`.'
			}
		],
		why: {
			fr: 'Une slice ne contient pas ses éléments : `range` les recopie un par un, donc `v *= 2` modifie la variable de boucle, jamais le tableau derrière la slice.',
			en: 'A slice does not hold its elements: `range` copies them one by one, so `v *= 2` writes to the loop variable, never to the array behind the slice.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Quatre tranches', en: 'Four buckets' },
		signature: 'func Bucket(n int) string {',
		prompt: {
			fr: 'Renvoie `"negative"` sous zéro, `"zero"` à zéro, `"small"` de 1 à 9 et `"large"` à partir de 10.',
			en: 'Return `"negative"` below zero, `"zero"` at zero, `"small"` from 1 to 9 and `"large"` from 10 up.'
		},
		examples: [
			['fmt.Println(Bucket(-3))', 'negative'],
			['fmt.Println(Bucket(0))', 'zero'],
			['fmt.Println(Bucket(7))', 'small'],
			['fmt.Println(Bucket(10))', 'large']
		],
		solution: [
			'switch {',
			'case n < 0:',
			'    return "negative"',
			'case n == 0:',
			'    return "zero"',
			'case n < 10:',
			'    return "small"',
			'default:',
			'    return "large"',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Sans expression à tester, un `switch` teste `true` : chaque `case` est une condition, et la première vraie s’exécute — l’ordre décide du résultat.',
				en: 'With no expression to test, a `switch` tests `true`: each `case` is a condition and the first true one runs — the order decides the result.'
			},
			{
				fr: 'Un `case` par borne, `default` en dernier ; aucun `break` à écrire, Go sort du `switch` tout seul.',
				en: 'One `case` per bound, `default` last; no `break` to write, Go leaves the `switch` on its own.'
			}
		],
		why: {
			fr: 'Aucun `case` n’est prioritaire : le premier vrai gagne, donc une borne large écrite avant une borne étroite avale celle-ci.',
			en: 'No `case` has priority: the first true one wins, so a wide bound written before a narrow one swallows it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Somme tolérante', en: 'Tolerant sum' },
		signature: 'func SumParsed(words []string) (int, error) {',
		prompt: {
			fr: 'Somme les mots que `strconv.Atoi` accepte et renvoie la dernière erreur de conversion, `nil` si tous passent.',
			en: 'Sum the words `strconv.Atoi` accepts and return the last conversion error, `nil` when every word parses.'
		},
		examples: [
			['fmt.Println(SumParsed([]string{"1", "2"}))', '3 <nil>'],
			['fmt.Println(SumParsed([]string{"1", "x"}))', '1 strconv.Atoi: parsing "x": invalid syntax'],
			[
				'fmt.Println(SumParsed([]string{"x", "2", "y"}))',
				'2 strconv.Atoi: parsing "y": invalid syntax'
			]
		],
		solution: [
			'total := 0',
			'var err error',
			'for _, w := range words {',
			'    var n int',
			'    n, err = strconv.Atoi(w)',
			'    if err != nil {',
			'        continue',
			'    }',
			'    total += n',
			'}',
			'return total, err'
		].join('\n'),
		hints: [
			{
				fr: '`:=` déclare : écrit dans le corps de la boucle, il crée un `err` qui meurt à chaque tour et laisse celui du dehors à `nil`.',
				en: '`:=` declares: written inside the loop body, it creates an `err` that dies each turn and leaves the outer one at `nil`.'
			},
			{
				fr: 'Déclare `err` avant la boucle et réutilise-le avec `=` : `var n int` puis `n, err = strconv.Atoi(w)`.',
				en: 'Declare `err` before the loop and reuse it with `=`: `var n int`, then `n, err = strconv.Atoi(w)`.'
			}
		],
		why: {
			fr: 'Un `:=` dans le corps de la boucle déclare une variable neuve : l’écrire ne touche pas le `err` du dehors, qui reste `nil` et le programme prétend que tout a réussi.',
			en: 'A `:=` in the loop body declares a fresh variable: writing to it never touches the outer `err`, which stays `nil` and the program claims everything succeeded.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Jointure linéaire', en: 'Linear join' },
		signature: 'func JoinWords(words []string, sep string) string {',
		prompt: {
			fr: 'Renvoie les mots joints par `sep`, la chaîne vide pour une liste vide, et garde la construction linéaire même sur une longue liste.',
			en: 'Return the words joined by `sep`, the empty string for an empty list, and keep the build linear even on a long list.'
		},
		examples: [
			['fmt.Printf("%q\\n", JoinWords([]string{"a", "b", "c"}, "-"))', '"a-b-c"'],
			['fmt.Printf("%q\\n", JoinWords([]string{"seul"}, ", "))', '"seul"'],
			['fmt.Printf("%q\\n", JoinWords(nil, "-"))', '""']
		],
		solution: [
			'var b strings.Builder',
			'for i, w := range words {',
			'    if i > 0 {',
			'        b.WriteString(sep)',
			'    }',
			'    b.WriteString(w)',
			'}',
			'return b.String()'
		].join('\n'),
		hints: [
			{
				fr: 'Une chaîne est immuable : `s += w` alloue et recopie tout ce qui précède à chaque tour, ce qui rend la boucle quadratique.',
				en: 'A string is immutable: `s += w` allocates and copies everything before it on every turn, which makes the loop quadratic.'
			},
			{
				fr: '`strings.Builder` : `WriteString` ajoute à un tampon, `String()` le rend une seule fois, à la fin.',
				en: '`strings.Builder`: `WriteString` appends to a buffer, `String()` turns it into a string once, at the end.'
			}
		],
		why: {
			fr: 'Chaque `+` produit une chaîne neuve : recopier l’accumulateur n fois coûte n² octets, alors que le `Builder` écrit dans un tampon et ne construit la chaîne qu’une fois.',
			en: 'Each `+` produces a new string: copying the accumulator n times costs n² bytes, whereas the `Builder` writes into a buffer and builds the string only once.'
		}
	})
];
