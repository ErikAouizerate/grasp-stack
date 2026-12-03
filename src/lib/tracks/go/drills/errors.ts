import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Racine ou sentinelle', en: 'Root or sentinel' },
		signature: 'func Sqrt(x float64) (float64, error) {',
		prompt: {
			fr: 'Renvoie la racine carrée de `x`, et l’erreur sentinelle `ErrNegative` quand `x` est négatif.',
			en: 'Return the square root of `x`, and the sentinel error `ErrNegative` when `x` is negative.'
		},
		setup: ['var ErrNegative = errors.New("negative")'],
		examples: [
			['v, err := Sqrt(9); fmt.Println(v, err)', '3 <nil>'],
			['_, err := Sqrt(-4); fmt.Println(err)', 'negative']
		],
		solution: ['if x < 0 {', '    return 0, ErrNegative', '}', 'return math.Sqrt(x), nil'].join(
			'\n'
		),
		hints: [
			{
				fr: 'La fonction rend toujours deux valeurs : la racine et l’erreur, et l’une des deux est inutilisable selon le cas.',
				en: 'The function always returns two values: the root and the error, and one of them is unusable depending on the case.'
			},
			{
				fr: '`math.Sqrt` pour le cas nominal ; `return 0, ErrNegative` sinon, sans passer par `fmt.Errorf`.',
				en: '`math.Sqrt` for the nominal case; `return 0, ErrNegative` otherwise, without going through `fmt.Errorf`.'
			}
		],
		why: {
			fr: 'Une sentinelle se renvoie telle quelle : l’appelant la reconnaît avec `errors.Is` ou `==`, sans lire son message.',
			en: 'A sentinel is returned as it is: the caller recognises it with `errors.Is` or `==`, without reading its message.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Envelopper avec %w', en: 'Wrap with %w' },
		signature: 'func Load(name string) error {',
		prompt: {
			fr: 'Si `name` est vide, renvoie une erreur de message `load: missing` qui enveloppe `ErrMissing` ; sinon `nil`.',
			en: 'If `name` is empty, return an error with the message `load: missing` that wraps `ErrMissing`; otherwise `nil`.'
		},
		setup: ['var ErrMissing = errors.New("missing")'],
		examples: [
			['fmt.Println(Load("conf.toml"))', '<nil>'],
			['fmt.Println(Load(""))', 'load: missing'],
			['fmt.Println(errors.Is(Load(""), ErrMissing))', 'true']
		],
		solution: [
			'if name == "" {',
			'    return fmt.Errorf("load: %w", ErrMissing)',
			'}',
			'return nil'
		].join('\n'),
		hints: [
			{
				fr: 'Le préfixe et l’erreur d’origine restent deux choses distinctes : le message s’allonge, l’erreur d’origine reste joignable.',
				en: 'The prefix and the original error stay two distinct things: the message grows, the original error stays reachable.'
			},
			{
				fr: '`fmt.Errorf` avec le verbe `%w` : `%v` recopierait le texte et perdrait l’erreur.',
				en: '`fmt.Errorf` with the `%w` verb: `%v` would copy the text and lose the error.'
			}
		],
		why: {
			fr: '`%w` enveloppe au lieu de recopier : le message affiche `load: missing` et `errors.Is(err, ErrMissing)` reste vrai.',
			en: '`%w` wraps instead of copying: the message prints `load: missing` and `errors.Is(err, ErrMissing)` stays true.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Extraire de la chaîne', en: 'Extract from the chain' },
		signature: 'func PathOf(err error) string {',
		prompt: {
			fr: 'Renvoie le `Path` du `*PathError` présent dans la chaîne, et `""` quand il n’y en a pas.',
			en: 'Return the `Path` of the `*PathError` found in the chain, and `""` when there is none.'
		},
		setup: [
			'type PathError struct {',
			'    Path string',
			'}',
			'',
			'func (e *PathError) Error() string { return "cannot read " + e.Path }'
		],
		examples: [
			['fmt.Println(PathOf(fmt.Errorf("load: %w", &PathError{"/etc/passwd"})))', '/etc/passwd'],
			['fmt.Println(strconv.Quote(PathOf(errors.New("boom"))))', '""']
		],
		solution: [
			'var pe *PathError',
			'if errors.As(err, &pe) {',
			'    return pe.Path',
			'}',
			'return ""'
		].join('\n'),
		hints: [
			{
				fr: 'L’erreur reçue n’est jamais du bon type en surface : le type cherché peut être à n’importe quel niveau de la chaîne.',
				en: 'The error you receive is never of the type you want on the surface: it can sit at any level of the chain.'
			},
			{
				fr: 'Déclare `var pe *PathError` et passe son adresse à `errors.As` ; une assertion de type ne verrait que le premier niveau.',
				en: 'Declare `var pe *PathError` and pass its address to `errors.As`; a type assertion would only see the first level.'
			}
		],
		why: {
			fr: '`errors.As` affecte l’erreur trouvée à la cible : c’est le seul moyen d’obtenir la valeur typée sans dérouler la chaîne à la main.',
			en: '`errors.As` assigns the error it finds to the target: it is the only way to get the typed value without unwrapping the chain by hand.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Classer une erreur', en: 'Classify an error' },
		signature: 'func Code(err error) int {',
		prompt: {
			fr: 'Renvoie `0` pour une erreur `nil`, `404` si la chaîne contient `ErrNotFound`, `403` si elle contient `ErrDenied`, et `500` sinon.',
			en: 'Return `0` for a `nil` error, `404` if the chain contains `ErrNotFound`, `403` if it contains `ErrDenied`, and `500` otherwise.'
		},
		setup: ['var ErrNotFound = errors.New("not found")', 'var ErrDenied = errors.New("denied")'],
		examples: [
			['fmt.Println(Code(fmt.Errorf("db: %w", ErrNotFound)))', '404'],
			['fmt.Println(Code(nil))', '0'],
			['fmt.Println(Code(fmt.Errorf("db: %w", fmt.Errorf("inner: %w", ErrDenied))))', '403']
		],
		solution: [
			'switch {',
			'case err == nil:',
			'    return 0',
			'case errors.Is(err, ErrNotFound):',
			'    return 404',
			'case errors.Is(err, ErrDenied):',
			'    return 403',
			'}',
			'return 500'
		].join('\n'),
		hints: [
			{
				fr: 'Une comparaison directe ne voit que l’enveloppe extérieure : la question est de savoir si la sentinelle est quelque part dans la chaîne.',
				en: 'A direct comparison only sees the outer wrapper: the question is whether the sentinel is somewhere in the chain.'
			},
			{
				fr: 'Un `switch` sans condition, la branche `err == nil` d’abord, puis un test `errors.Is` par sentinelle.',
				en: 'A `switch` with no condition, the `err == nil` branch first, then one `errors.Is` test per sentinel.'
			}
		],
		why: {
			fr: '`errors.Is` descend toutes les enveloppes ; sans la branche `nil` en premier, une absence d’erreur finirait en `500`.',
			en: '`errors.Is` walks every wrapper; without the `nil` branch first, a missing error would end up as `500`.'
		}
	})
];
