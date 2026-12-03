import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Nommer le type dynamique', en: 'Name the dynamic type' },
		signature: 'func Describe(v any) string {',
		prompt: {
			fr: 'Renvoie le nom du type dynamique de `v` : `nil`, `int` ou `string`, et `other` pour tout le reste.',
			en: 'Return the name of the dynamic type of `v`: `nil`, `int` or `string`, and `other` for anything else.'
		},
		examples: [
			['fmt.Println(Describe(42))', 'int'],
			['fmt.Println(Describe("hi"))', 'string'],
			['fmt.Println(Describe(nil))', 'nil']
		],
		solution: [
			'switch v.(type) {',
			'case nil:',
			'    return "nil"',
			'case int:',
			'    return "int"',
			'case string:',
			'    return "string"',
			'default:',
			'    return "other"',
			'}'
		].join('\n'),
		hints: [
			{
				fr: '`v` peut être `nil`, et `nil` n’a aucun type : il faut une branche qui l’attrape avant les types.',
				en: '`v` may be `nil`, and `nil` has no type: a branch has to catch it before the typed ones.'
			},
			{
				fr: '`switch v.(type)` avec un `case nil`, un `case` par type et un `default`.',
				en: '`switch v.(type)` with a `case nil`, one `case` per type and a `default`.'
			}
		],
		why: {
			fr: 'Le type switch aiguille sur le type dynamique : `nil` y est un cas à part, et un type non listé tombe dans `default`.',
			en: 'The type switch dispatches on the dynamic type: `nil` is a case of its own there, and an unlisted type lands in `default`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Entier ou défaut', en: 'Integer or default' },
		signature: 'func IntOr(v any, fallback int) int {',
		prompt: {
			fr: 'Renvoie `v` quand c’est un `int`, sinon `fallback`.',
			en: 'Return `v` when it is an `int`, otherwise `fallback`.'
		},
		examples: [
			['fmt.Println(IntOr(42, -1))', '42'],
			['fmt.Println(IntOr("42", -1))', '-1'],
			['fmt.Println(IntOr(nil, 7))', '7']
		],
		solution: ['if n, ok := v.(int); ok {', '    return n', '}', 'return fallback'].join('\n'),
		hints: [
			{
				fr: 'Une assertion qui échoue ne doit pas faire tomber le programme : il faut la forme qui rend un booléen.',
				en: 'A failing assertion must not take the program down: the form that returns a boolean is the one to use.'
			},
			{
				fr: '`n, ok := v.(int)`, puis un test sur `ok`.',
				en: '`n, ok := v.(int)`, then a test on `ok`.'
			}
		],
		why: {
			fr: 'Le type dynamique de `"42"` est `string`, pas `int` : aucune conversion n’a lieu, l’assertion échoue et `n` vaut `0`.',
			en: 'The dynamic type of `"42"` is `string`, not `int`: nothing is converted, the assertion fails and `n` is `0`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Message d’erreur', en: 'Error message' },
		signature: 'func (e *MyErr) Error() string {',
		setup: ['type MyErr struct {', '    msg string', '}'],
		prompt: {
			fr: 'Renvoie `myerr` quand `msg` est vide, sinon `myerr: ` suivi de `msg`.',
			en: 'Return `myerr` when `msg` is empty, otherwise `myerr: ` followed by `msg`.'
		},
		examples: [
			['var err error = &MyErr{"disk"}\nfmt.Println(err)', 'myerr: disk'],
			['var err error = &MyErr{}\nfmt.Println(err)', 'myerr']
		],
		solution: ['if e.msg == "" {', '    return "myerr"', '}', 'return "myerr: " + e.msg'].join(
			'\n'
		),
		hints: [
			{
				fr: 'Deux sorties possibles : un message vide n’a pas le même préfixe que les autres.',
				en: 'Two possible outputs: an empty message does not get the same prefix as the others.'
			},
			{
				fr: 'Teste `e.msg == ""`, puis concatène `"myerr: " + e.msg`.',
				en: 'Test `e.msg == ""`, then concatenate `"myerr: " + e.msg`.'
			}
		],
		why: {
			fr: '`error` est une interface à une méthode : écrire `Error() string` suffit à ce que `*MyErr` la satisfasse, et `fmt` l’appelle.',
			en: '`error` is a one-method interface: writing `Error() string` is enough for `*MyErr` to satisfy it, and `fmt` calls it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Concaténer les décrites', en: 'Join the describable ones' },
		signature: 'func Joined(values []any) string {',
		prompt: {
			fr: 'Concatène le `String()` des valeurs de `values`, en sautant celles qui n’en ont pas.',
			en: 'Concatenate the `String()` of the values in `values`, skipping the ones that have none.'
		},
		examples: [
			['fmt.Println(Joined([]any{time.Second, 2, time.Minute}))', '1s1m0s'],
			['fmt.Println(Joined(nil) == "")', 'true']
		],
		solution: [
			'var b strings.Builder',
			'for _, v := range values {',
			'    if s, ok := v.(fmt.Stringer); ok {',
			'        b.WriteString(s.String())',
			'    }',
			'}',
			'return b.String()'
		].join('\n'),
		hints: [
			{
				fr: 'Toutes les valeurs de `values` ne savent pas se décrire : c’est une assertion à deux résultats qui trie, pas une conversion.',
				en: 'Not every value in `values` knows how to describe itself: it is a two-result assertion that sorts them, not a conversion.'
			},
			{
				fr: '`s, ok := v.(fmt.Stringer)`, puis `strings.Builder` pour accumuler.',
				en: '`s, ok := v.(fmt.Stringer)`, then `strings.Builder` to accumulate.'
			}
		],
		why: {
			fr: 'Une assertion teste le *method set* à l’exécution : `2` n’a pas de `String()`, il est donc sauté au lieu de faire échouer l’appel.',
			en: 'An assertion tests the method set at run time: `2` has no `String()`, so it is skipped instead of failing the call.'
		}
	})
];
