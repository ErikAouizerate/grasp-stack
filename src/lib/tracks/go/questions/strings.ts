import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `len(strings.Split("a,,b", ","))` ?', en: 'What is `len(strings.Split("a,,b", ","))`?' },
		['3', '2', '4', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`Split` rend un champ par séparateur, y compris les champs vides : deux virgules font trois morceaux.',
			en: '`Split` returns one field per separator, empty ones included: two commas make three pieces.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que fait `fmt.Println(s[0])` avec `s := "héllo"` ?', en: 'What does `fmt.Println(s[0])` do with `s := "héllo"`?' },
		['104', 'h', 'é', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`s[i]` rend un octet et non un caractère : c’est un `uint8`, il s’affiche comme un nombre.',
			en: '`s[i]` returns a byte, not a character: it is a `uint8`, so it prints as a number.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `fmt.Println(t, s)` avec `s := "go"; t := s; s += "!"` ?',
			en: 'What does `fmt.Println(t, s)` do with `s := "go"; t := s; s += "!"`?'
		},
		['go go!', 'go! go!', 'go! go', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`+=` construit une nouvelle chaîne et la range dans `s` : `t` garde l’ancienne, une chaîne ne se modifie jamais sur place.',
			en: '`+=` builds a new string and stores it in `s`: `t` keeps the old one, a string is never changed in place.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que fait `fmt.Println(string(42) + "42")` ?', en: 'What does `fmt.Println(string(42) + "42")` do?' },
		['*42', '4242', '84', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`string(int)` lit l’entier comme un point de code, pas comme des chiffres : 42 est `*`. Pour des chiffres, `strconv.Itoa`.',
			en: '`string(int)` reads the integer as a code point, not as digits: 42 is `*`. For digits, `strconv.Itoa`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que fait `s[0] = \'z\'` avec `s := "abc"` ?', en: 'What does `s[0] = \'z\'` do with `s := "abc"`?' },
		[
			{
				fr: 'Une erreur de compilation : un indice de chaîne ne s’affecte pas',
				en: 'A compile error: a string index cannot be assigned'
			},
			{ fr: '`s` vaut `"zbc"`', en: '`s` is `"zbc"`' },
			{ fr: '`s` vaut toujours `"abc"`', en: '`s` is still `"abc"`' },
			{ fr: 'Un `panic` à l’exécution', en: 'A run-time `panic`' }
		],
		0,
		{
			fr: 'Une chaîne est immuable : pour la modifier, repasser par une `[]byte` ou une `[]rune`, puis reconvertir.',
			en: 'A string is immutable: to change it, go through a `[]byte` or a `[]rune` and convert back.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `fmt.Println(strings.TrimPrefix("go-go", "go-"))` ?',
			en: 'What does `fmt.Println(strings.TrimPrefix("go-go", "go-"))` do?'
		},
		['go', 'go-go', '-go', { fr: 'Une erreur de compilation', en: 'A compile error' }],
		0,
		{
			fr: '`TrimPrefix` n’enlève le préfixe qu’une fois, et seulement en tête : le second `go-` reste.',
			en: '`TrimPrefix` removes the prefix once, at the head only: the second `go-` stays.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `utf8.ValidString("héllo"[1:2])` ?',
			en: 'What is `utf8.ValidString("héllo"[1:2])`?'
		},
		['false', 'true', { fr: 'Une erreur de compilation', en: 'A compile error' }, { fr: 'Un `panic` : slice bounds out of range', en: 'A `panic`: slice bounds out of range' }],
		0,
		{
			fr: 'La découpe découpe des octets : `é` en occupe deux, et un seul de ses octets ne forme pas un caractère valide.',
			en: 'Slicing slices bytes: `é` takes two of them, and one of its bytes alone does not make a valid character.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `fmt.Println(n, err != nil)` avec `n, err := strconv.Atoi(" 7")` ?',
			en: 'What does `fmt.Println(n, err != nil)` do with `n, err := strconv.Atoi(" 7")`?'
		},
		['0 true', '7 false', '0 false', '7 true'],
		0,
		{
			fr: '`Atoi` n’accepte ni espace ni préfixe : elle rend `0` et une erreur au lieu de corriger la saisie.',
			en: '`Atoi` accepts neither spaces nor a prefix: it returns `0` and an error instead of fixing the input.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `c.WriteString("!")` après `var b strings.Builder; b.WriteString("go"); c := b` ?',
			en: 'What does `c.WriteString("!")` do after `var b strings.Builder; b.WriteString("go"); c := b`?'
		},
		[
			{
				fr: 'Un `panic` : `Builder` non vide copié par valeur',
				en: 'A `panic`: a non-empty `Builder` copied by value'
			},
			{ fr: '`c` contient `"go!"`', en: '`c` holds `"go!"`' },
			{ fr: '`c` contient `"!"`', en: '`c` holds `"!"`' },
			{ fr: 'Une erreur de compilation', en: 'A compile error' }
		],
		0,
		{
			fr: 'Un `Builder` garde un pointeur vers lui-même : le copier après écriture casse ce lien, et la première écriture sur la copie panique.',
			en: 'A `Builder` keeps a pointer to itself: copying it after a write breaks that link, and the first write to the copy panics.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `for i := range "héllo" { fmt.Print(i) }` ?',
			en: 'What does `for i := range "héllo" { fmt.Print(i) }` do?'
		},
		['01345', '01234', '012345', '0134'],
		0,
		{
			fr: '`range` décode rune par rune mais donne l’indice de l’octet de départ : `é` en occupe deux, donc 2 n’apparaît jamais.',
			en: '`range` decodes rune by rune but yields the starting byte index: `é` takes two bytes, so 2 never appears.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que fait `fmt.Println("héllo"[:3])` ?', en: 'What does `fmt.Println("héllo"[:3])` do?' },
		['hé', 'hél', 'h', { fr: 'Un `panic` : slice bounds out of range', en: 'A `panic`: slice bounds out of range' }],
		0,
		{
			fr: 'La découpe compte des octets : `h` plus les deux octets de `é` font trois, ce qui ne donne que deux caractères.',
			en: 'Slicing counts bytes: `h` plus the two bytes of `é` make three, which yields only two characters.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que fait `fmt.Println(strings.Trim("go-go", "go-"))` ?',
			en: 'What does `fmt.Println(strings.Trim("go-go", "go-"))` do?'
		},
		[
			{ fr: 'Une chaîne vide', en: 'The empty string' },
			'go',
			'go-go',
			{ fr: 'Une erreur de compilation', en: 'A compile error' }
		],
		0,
		{
			fr: '`Trim` prend un jeu de caractères, pas un préfixe : chaque `g`, `o` et `-` des deux bouts part, et il ne reste rien.',
			en: '`Trim` takes a cutset, not a prefix: every `g`, `o` and `-` at both ends is removed, and nothing is left.'
		}
	)
];
