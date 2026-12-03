# Structs et méthodes

Une struct est un groupement de champs nommés, sans héritage et sans constructeur.
Ce qu'il faut savoir tient en trois idées : elle se copie par valeur, les méthodes
ont un récepteur (valeur ou pointeur), et l'embarquement remplace l'héritage.

## Déclarer, initialiser

```go
type Point struct {
	X, Y int
	Name string
}

var p Point                   // {0 0 ""} : la valeur zéro, champ par champ
p = Point{X: 1, Y: 2}         // champs nommés : les autres gardent leur zéro
p = Point{1, 2, "origine"}    // positionnel : tous les champs, dans l'ordre
p = Point{}                   // tout à zéro
pp := &Point{X: 1}            // *Point, alloué sur le tas
pp := new(Point)              // la même chose
```

| Expression | Résultat |
|---|---|
| `p` | `{1 2 origine}` avec `%v` |
| `%+v` | `{X:1 Y:2 Name:origine}` |
| `%#v` | `main.Point{X:1, Y:2, Name:"origine"}` |
| `Point{1, 2} == Point{1, 2}` | `true` — comparaison champ à champ |
| `p.X` sur `pp` (`*Point`) | `X` : Go déréférence à ta place |

Une struct qui contient une tranche, une map ou une fonction ne se compare plus :
`==` devient une erreur de compilation.

## Copie par valeur

```go
a := Point{X: 1, Y: 2}
b := a          // copie des champs
b.X = 9         // a.X vaut toujours 1

func bump(p Point)  { p.X++ }   // modifie une copie, rien ne ressort
func bumpP(p *Point) { p.X++ }  // modifie l'original
```

L'affectation, le passage en argument et le retour de fonction copient la struct.
Passer un `*Point` évite la copie et permet la modification — attention : Go ne
prend **pas** l'adresse automatiquement pour un argument, seulement pour un appel
de méthode.

| Champ de la struct | Ce que la copie partage |
|---|---|
| `int`, `string`, `bool`, struct simple | rien, tout est copié |
| tranche | le tableau sous-jacent |
| map | la table |
| pointeur | la cible |

## Méthodes et récepteurs

```go
func (p Point) Sum() int     { return p.X + p.Y }   // lecture : valeur
func (p *Point) Move(dx int) { p.X += dx }          // écriture : pointeur
```

- Un récepteur **valeur** travaille sur une copie : il lit, il ne modifie pas.
- Un récepteur **pointeur** travaille sur l'original, et `p.X` s'écrit sans `*`.
- L'appel `pt.Move(2)` sur une variable adressable prend l'adresse tout seul :
  `(&pt).Move(2)`. Sur une valeur non adressable (`Point{1,2}.Move(2)`), c'est
  une erreur de compilation.
- Une méthode à récepteur pointeur fait partie du *method set* de `*Point`
  seulement : un `Point` stocké dans une interface ne satisfait pas une interface
  qui demande cette méthode.

```go
var s interface{ Move(int) } = &pt  // OK
var s interface{ Move(int) } = pt   // erreur : méthode hors du method set
```

## Embarquement, pas héritage

```go
type Named struct{ Name string }
func (n Named) Label() string { return n.Name }

type User struct {
	Named            // embarqué : champs et méthodes promus
	Age   int
}

u := User{Named{"Ada"}, 36}
u.Name          // == u.Named.Name
u.Label()       // == u.Named.Label()
u.Named.Name    // le chemin complet, toujours valable
```

L'embarquement promeut les champs et les méthodes du type embarqué. À profondeur
égale, deux candidats de même nom rendent l'accès **ambigu** : erreur de
compilation, il faut nommer le chemin (`u.A.Name()`).

## Exportation

La casse du nom décide de la visibilité, dans un paquet comme dans une struct :

| Nom | Visible |
|---|---|
| `User`, `Name`, `ID` | hors du paquet |
| `user`, `name`, `id` | dans le paquet seulement |

Un champ non exporté existe quand même dans la mémoire, et `encoding/json`
l'ignore sauf avec un tag `json:"name"` — et un tag n'exporte rien.

## Tags et réflexion

```go
type Row struct {
	ID    int    `json:"id"`
	Name  string `json:"name,omitempty"`
	inner string
}

b, _ := json.Marshal(Row{ID: 1, Name: "Ada"})
string(b)   // {"id":1,"name":"Ada"}
```

Un tag est une chaîne lue par les paquets qui en ont besoin (`encoding/json`,
`yaml`, un ORM) : le compilateur ne le vérifie pas, une faute de frappe passe
inaperçue.

## Pièges à retenir

```go
type Counter struct {
	mu sync.Mutex
	n  int
}
c := Counter{}      // ne jamais copier une struct qui contient un Mutex
c.mu.Lock()
```

`go vet` signale une copie de `sync.Mutex` : la copie a son propre verrou, qui ne
protège plus rien. Même raison pour `sync.WaitGroup` et `bytes.Buffer` : passer
un pointeur.
