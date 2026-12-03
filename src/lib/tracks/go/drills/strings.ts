import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Inverser une chaîne', en: 'Reverse a string' },
		signature: 'func Reverse(s string) string {',
		prompt: { fr: 'Renvoie `s` à l’envers.', en: 'Return `s` reversed.' },
		examples: [
			['fmt.Println(Reverse("héllo"))', 'olléh'],
			['fmt.Println(Reverse(""))', '']
		],
		solution: [
			'runes := []rune(s)',
			'for i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {',
			'    runes[i], runes[j] = runes[j], runes[i]',
			'}',
			'return string(runes)'
		].join('\n'),
		hints: [
			{
				fr: 'Un `é` occupe deux octets : échanger les octets un par un casserait le caractère.',
				en: 'An `é` takes two bytes: swapping bytes one by one would break the character.'
			},
			{
				fr: '`[]rune(s)` donne une tranche de caractères, `string(runes)` la reconvertit, et deux indices qui se rapprochent suffisent à l’échange.',
				en: '`[]rune(s)` gives a slice of characters, `string(runes)` converts it back, and two indices closing in on each other are enough for the swap.'
			}
		],
		why: {
			fr: '`range` et `[]rune` décodent l’UTF-8 ; l’indice et la découpe, eux, travaillent sur les octets.',
			en: '`range` and `[]rune` decode UTF-8; indexing and slicing work on bytes.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Nettoyer un tag', en: 'Clean a tag' },
		signature: 'func Clean(s string) string {',
		prompt: {
			fr: 'Renvoie `s` sans les espaces autour, sans un `#` de tête, et en minuscules.',
			en: 'Return `s` without the surrounding spaces, without one leading `#`, and lower-cased.'
		},
		examples: [
			['fmt.Println(Clean("  #Go "))', 'go'],
			['fmt.Println(Clean("##Go"))', '#go'],
			['fmt.Println(Clean("#"))', '']
		],
		solution: [
			'tag := strings.TrimSpace(s)',
			'tag = strings.TrimPrefix(tag, "#")',
			'return strings.ToLower(tag)'
		].join('\n'),
		hints: [
			{
				fr: 'L’ordre compte : un espace encore en tête empêche de reconnaître le `#`.',
				en: 'Order matters: a space still at the head hides the `#` from the prefix test.'
			},
			{
				fr: '`strings.TrimSpace`, `strings.TrimPrefix` puis `strings.ToLower`, chacune rendant une nouvelle chaîne.',
				en: '`strings.TrimSpace`, `strings.TrimPrefix`, then `strings.ToLower`, each returning a new string.'
			}
		],
		why: {
			fr: '`TrimPrefix` ne reconnaît le préfixe qu’en tête et une seule fois : `##Go` perd un `#`, pas les deux.',
			en: '`TrimPrefix` only matches at the head and only once: `##Go` loses one `#`, not both.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tronquer par runes', en: 'Truncate by runes' },
		signature: 'func Truncate(s string, n int) string {',
		prompt: {
			fr: 'Renvoie les `n` premières runes de `s`, ou `s` entière si elle en compte moins ; `n` n’est jamais négatif.',
			en: 'Return the first `n` runes of `s`, or all of it when it has fewer; `n` is never negative.'
		},
		examples: [
			['fmt.Println(Truncate("héllo", 3))', 'hél'],
			['fmt.Println(Truncate("héllo", 0))', ''],
			['fmt.Println(Truncate("go", 5))', 'go']
		],
		solution: [
			'runes := []rune(s)',
			'if n > len(runes) {',
			'    n = len(runes)',
			'}',
			'return string(runes[:n])'
		].join('\n'),
		hints: [
			{
				fr: 'Découper la chaîne directement couperait un `é` en deux : la découpe doit porter sur les caractères.',
				en: 'Slicing the string directly would cut an `é` in two: the slice has to work on characters.'
			},
			{
				fr: '`[]rune(s)` puis `string(runes[:n])`, en ramenant `n` à la longueur quand il la dépasse.',
				en: '`[]rune(s)` then `string(runes[:n])`, clamping `n` down when it goes past the length.'
			}
		],
		why: {
			fr: '`len(s)` et `s[:n]` comptent des octets ; passer par `[]rune` aligne la découpe sur les caractères, au prix d’une copie.',
			en: '`len(s)` and `s[:n]` count bytes; going through `[]rune` aligns the cut on characters, at the cost of one copy.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Joindre des entiers', en: 'Join integers' },
		signature: 'func JoinInts(xs []int) string {',
		prompt: {
			fr: 'Renvoie les entiers de `xs` séparés par `+`, et `""` pour une tranche vide.',
			en: 'Return the integers of `xs` separated by `+`, and `""` for an empty slice.'
		},
		examples: [
			['fmt.Println(JoinInts([]int{1, 2, 3}))', '1+2+3'],
			['fmt.Println(JoinInts(nil))', ''],
			['fmt.Println(JoinInts([]int{0}))', '0']
		],
		solution: [
			'var b strings.Builder',
			'for i, x := range xs {',
			'    if i > 0 {',
			"        b.WriteByte('+')",
			'    }',
			'    b.WriteString(strconv.Itoa(x))',
			'}',
			'return b.String()'
		].join('\n'),
		hints: [
			{
				fr: 'Le `+` ne va qu’entre deux nombres : le premier tour n’en écrit pas, et une tranche vide ne rend rien.',
				en: 'The `+` only goes between two numbers: the first round writes none, and an empty slice returns nothing.'
			},
			{
				fr: '`strings.Builder` avec `WriteString` et `WriteByte`, et `strconv.Itoa` pour convertir un `int` en chiffres.',
				en: '`strings.Builder` with `WriteString` and `WriteByte`, and `strconv.Itoa` to turn an `int` into digits.'
			}
		],
		why: {
			fr: '`strconv.Itoa` est la conversion nombre → texte ; `string(x)` rendrait le caractère du point de code. Le `Builder` évite de recréer la chaîne à chaque tour.',
			en: '`strconv.Itoa` is the number → text conversion; `string(x)` would return the character of the code point. The `Builder` avoids rebuilding the string on every round.'
		}
	})
];
