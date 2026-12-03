import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que vaut `a.X` après `a := P{X: 1}; b := a; b.X = 2` ?',
			en: 'What is `a.X` after `a := P{X: 1}; b := a; b.X = 2`?'
		},
		['1', '2', '0', 'Une panique'],
		0,
		{
			fr: 'Une struct s’affecte par valeur : `b := a` copie les champs, et modifier `b` ne touche pas `a`.',
			en: 'A struct assigns by value: `b := a` copies the fields, and changing `b` leaves `a` alone.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `var p Point; p.X` pour `type Point struct{ X, Y int }` ?',
			en: 'What is `var p Point; p.X` for `type Point struct{ X, Y int }`?'
		},
		['0', 'nil', 'Une panique', 'Une erreur de compilation'],
		0,
		{
			fr: 'La valeur zéro d’une struct est celle de chacun de ses champs : les entiers valent `0`, sans exception.',
			en: 'The zero value of a struct is each field’s zero value: integers are `0`, with no exception.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche `fmt.Println(Point{X: 1, Y: 2})` ?',
			en: 'What does `fmt.Println(Point{X: 1, Y: 2})` print?'
		},
		['{1 2}', 'Point{1 2}', '{X:1 Y:2}', 'map[X:1 Y:2]'],
		0,
		{
			fr: '`%v` affiche une struct entre accolades, champs séparés par un espace ; `%+v` ajoute les noms des champs.',
			en: '`%v` prints a struct between braces, fields separated by a space; `%+v` adds the field names.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `Point{1, 2} == Point{1, 2}` ?',
			en: 'What does `Point{1, 2} == Point{1, 2}` do?'
		},
		['Elle vaut true : les champs sont comparables un à un', 'Erreur de compilation : une struct ne se compare pas', 'Elle panique', 'Elle vaut false'],
		0,
		{
			fr: 'Deux structs de champs comparables se comparent champ à champ ; une seule tranche dans la struct interdit l’opération.',
			en: 'Two structs of comparable fields compare field by field; a single slice in the struct forbids the operation.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `new(Point)` ?',
			en: 'What does `new(Point)` do?'
		},
		[
			'Elle renvoie un `*Point` vers une struct à zéro',
			'Elle renvoie un `Point` à zéro',
			'Elle renvoie `nil`',
			'Elle alloue un tableau de `Point`'
		],
		0,
		{
			fr: '`new(T)` alloue un `T` à zéro et rend son adresse : `&Point{}` dit la même chose en une ligne.',
			en: '`new(T)` allocates a zero `T` and returns its address: `&Point{}` says the same thing in one line.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait une méthode à récepteur valeur `func (p Point) Move()` quand elle modifie `p` ?',
			en: 'What does a value-receiver method `func (p Point) Move()` do when it changes `p`?'
		},
		[
			'Rien de visible : elle modifie une copie',
			'Elle modifie l’original',
			'Erreur de compilation',
			'Elle panique'
		],
		0,
		{
			fr: 'Le récepteur valeur est une copie, comme un paramètre : pour modifier l’original, il faut un récepteur pointeur.',
			en: 'A value receiver is a copy, like a parameter: changing the original needs a pointer receiver.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que fait `func f(p *Point)` appelée avec `var pt Point; f(pt)` ?',
			en: 'What does `func f(p *Point)` do when called with `var pt Point; f(pt)`?'
		},
		[
			'Erreur de compilation : `Point` n’est pas `*Point`',
			'Elle compile : Go prend l’adresse automatiquement',
			'Elle panique',
			'Elle passe une copie'
		],
		0,
		{
			fr: 'L’adresse automatique vaut pour un appel de méthode, pas pour un argument : seul `f(&pt)` compile.',
			en: 'The automatic address applies to a method call, not to an argument: only `f(&pt)` compiles.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `type Base struct{ ID int }` et `type User struct{ Base; Name string }`, que vaut `u.ID` ?',
			en: 'With `type Base struct{ ID int }` and `type User struct{ Base; Name string }`, what is `u.ID`?'
		},
		['Le champ promu `u.Base.ID`', 'Une erreur de compilation', '`nil`', 'Un champ indépendant de `u.Base`'],
		0,
		{
			fr: 'L’embarquement promeut les champs : `u.ID` est un raccourci de `u.Base.ID`, la même mémoire.',
			en: 'Embedding promotes the fields: `u.ID` is shorthand for `u.Base.ID`, the same memory.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Comment écrit-on un champ accessible depuis un autre paquet ?',
			en: 'How do you write a field reachable from another package?'
		},
		['Avec une majuscule initiale', 'Avec un tag `json`', 'Il faut un getter', 'Tous les champs sont accessibles'],
		0,
		{
			fr: 'L’exportation se décide par la casse du nom, dans le même paquet rien ne change : `ID` sort, `id` reste privé.',
			en: 'Export is decided by the name’s case, nothing changes inside the package: `ID` goes out, `id` stays private.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une struct contient une tranche. Que copie `b := a` ?',
			en: 'A struct holds a slice. What does `b := a` copy?'
		},
		[
			'La tranche (son en-tête), donc le même tableau sous-jacent',
			'Les éléments, dans un nouveau tableau',
			'Rien : c’est une référence',
			'Erreur de compilation'
		],
		0,
		{
			fr: 'Une struct se copie champ à champ ; une tranche est un en-tête (pointeur, longueur, capacité), donc les données sont partagées.',
			en: 'A struct copies field by field; a slice is a header (pointer, length, capacity), so the data is shared.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Deux types embarqués définissent la même méthode `Name()`. Que fait `u.Name()` ?',
			en: 'Two embedded types define the same `Name()` method. What does `u.Name()` do?'
		},
		[
			'Erreur de compilation : la promotion est ambiguë',
			'Elle appelle la première déclarée',
			'Elle panique à l’exécution',
			'Elle appelle les deux'
		],
		0,
		{
			fr: 'Au même niveau d’embarquement, deux candidats s’annulent : il faut écrire `u.A.Name()` pour lever l’ambiguïté.',
			en: 'At the same embedding depth two candidates cancel out: `u.A.Name()` is needed to disambiguate.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que fait `os.Exit(0)` dans une méthode qui a un `defer` en cours ?',
			en: 'What does `os.Exit(0)` do inside a method that has a pending `defer`?'
		},
		[
			'Les `defer` ne s’exécutent pas : le programme s’arrête net',
			'Les `defer` s’exécutent, puis le programme sort',
			'Erreur de compilation',
			'Les `defer` s’exécutent seulement en cas d’erreur'
		],
		0,
		{
			fr: '`os.Exit` termine le processus sans dépiler les `defer` : seul le retour de la fonction (ou une panique) les exécute.',
			en: '`os.Exit` ends the process without unwinding the `defer`s: only a function return (or a panic) runs them.'
		},
		{ mono: true }
	)
];
