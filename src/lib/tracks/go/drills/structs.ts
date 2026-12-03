import { d } from './helpers.ts';

const point = ['type Point struct {', '    X, Y int', '}'];

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme des coordonnées', en: 'Sum of the coordinates' },
		signature: 'func (p Point) Sum() int {',
		setup: point,
		prompt: {
			fr: 'Renvoie `X + Y` pour le point reçu.',
			en: 'Return `X + Y` for the receiver.'
		},
		examples: [
			['fmt.Println(Point{2, 3}.Sum())', '5'],
			['fmt.Println(Point{}.Sum())', '0']
		],
		solution: 'return p.X + p.Y',
		hints: [
			{
				fr: 'Le récepteur s’appelle `p` : ses champs sont accessibles directement, sans `this` ni `self`.',
				en: 'The receiver is named `p`: its fields are reachable directly, with no `this` and no `self`.'
			},
			{
				fr: '`p.X` et `p.Y` sur un récepteur valeur ; un `Point{}` non initialisé vaut `{0, 0}`.',
				en: '`p.X` and `p.Y` on a value receiver; an uninitialised `Point{}` is `{0, 0}`.'
			}
		],
		why: {
			fr: 'Un récepteur valeur copie la struct, ce qui suffit pour lire : la méthode ne modifie rien.',
			en: 'A value receiver copies the struct, which is enough for reading: the method changes nothing.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Point mis à l’échelle', en: 'Scaled point' },
		signature: 'func (p Point) Scaled(k int) Point {',
		setup: point,
		prompt: {
			fr: 'Renvoie un nouveau point dont les deux coordonnées sont multipliées par `k`, sans toucher au récepteur.',
			en: 'Return a new point whose two coordinates are multiplied by `k`, leaving the receiver alone.'
		},
		examples: [
			['fmt.Println(Point{1, 2}.Scaled(2))', '{2 4}'],
			['fmt.Println(Point{1, 2}.Scaled(0))', '{0 0}']
		],
		solution: 'return Point{X: p.X * k, Y: p.Y * k}',
		hints: [
			{
				fr: 'Le résultat est un `Point`, pas un `*Point` : le littéral peut le construire en une expression.',
				en: 'The result is a `Point`, not a `*Point`: the literal can build it in one expression.'
			},
			{
				fr: '`Point{X: …, Y: …}` nomme les champs, ce qui reste lisible quand les deux types sont `int`.',
				en: '`Point{X: …, Y: …}` names the fields, which stays readable when both types are `int`.'
			}
		],
		why: {
			fr: 'Le récepteur valeur est déjà une copie : construire un nouveau `Point` est la seule façon d’en renvoyer un modifié.',
			en: 'The value receiver is already a copy: building a new `Point` is the only way to return a changed one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Déplacer le point', en: 'Move the point' },
		signature: 'func (p *Point) Move(dx, dy int) {',
		setup: point,
		prompt: {
			fr: 'Ajoute `dx` à `X` et `dy` à `Y` sur le point d’origine, et ne renvoie rien.',
			en: 'Add `dx` to `X` and `dy` to `Y` on the original point, and return nothing.'
		},
		examples: [
			['pt := Point{1, 1}\npt.Move(2, 3)\nfmt.Println(pt)', '{3 4}'],
			['pt := Point{}\npt.Move(-1, 0)\nfmt.Println(pt)', '{-1 0}']
		],
		solution: ['p.X += dx', 'p.Y += dy'].join('\n'),
		hints: [
			{
				fr: 'Une méthode sans résultat modifie son récepteur : c’est le pointeur qui rend la modification visible.',
				en: 'A method with no result changes its receiver: the pointer is what makes the change visible.'
			},
			{
				fr: '`p.X += dx` sur un récepteur `*Point` : Go déréférence tout seul, pas besoin de `(*p).X`.',
				en: '`p.X += dx` on a `*Point` receiver: Go dereferences for you, no `(*p).X` needed.'
			}
		],
		why: {
			fr: 'Avec un récepteur `*Point`, `p.X` s’écrit sans astérisque : Go fait le déréférencement à chaque accès.',
			en: 'With a `*Point` receiver, `p.X` needs no star: Go dereferences on every access.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Étiquette par embarquement', en: 'Label through embedding' },
		signature: 'func (u User) Label() string {',
		setup: [
			'type Named struct {',
			'    Name string',
			'}',
			'',
			'type User struct {',
			'    Named',
			'    Age int',
			'}'
		],
		prompt: {
			fr: 'Renvoie le nom suivi de l’âge entre parenthèses, par exemple `Ada (36)`.',
			en: 'Return the name followed by the age in parentheses, for instance `Ada (36)`.'
		},
		examples: [
			['fmt.Println(User{Named{"Ada"}, 36}.Label())', 'Ada (36)'],
			['fmt.Println(User{}.Label())', ' (0)']
		],
		solution: 'return fmt.Sprintf("%s (%d)", u.Name, u.Age)',
		hints: [
			{
				fr: '`Name` est promu depuis `Named` : deux niveaux d’accès, mais un seul champ en mémoire.',
				en: '`Name` is promoted from `Named`: two levels of access, one field in memory.'
			},
			{
				fr: '`fmt.Sprintf` avec `%s` et `%d`, plutôt qu’une concaténation avec `strconv.Itoa`.',
				en: '`fmt.Sprintf` with `%s` and `%d`, rather than a concatenation with `strconv.Itoa`.'
			}
		],
		why: {
			fr: 'L’embarquement ne copie pas les champs : `u.Name` atteint le champ de `u.Named` par promotion.',
			en: 'Embedding does not copy the fields: `u.Name` reaches the field of `u.Named` through promotion.'
		}
	})
];
