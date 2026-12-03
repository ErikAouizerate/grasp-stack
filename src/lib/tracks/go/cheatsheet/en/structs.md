# Structs and methods

A struct groups named fields, with no inheritance and no constructor. Three ideas
cover it: it copies by value, methods take a receiver (value or pointer), and
embedding replaces inheritance.

## Declare, initialise

```go
type Point struct {
	X, Y int
	Name string
}

var p Point                   // {0 0 ""}: the zero value, field by field
p = Point{X: 1, Y: 2}         // named fields: the others keep their zero
p = Point{1, 2, "origin"}     // positional: every field, in order
p = Point{}                   // all zero
pp := &Point{X: 1}            // *Point, allocated on the heap
pp := new(Point)              // the same thing
```

| Expression | Result |
|---|---|
| `p` | `{1 2 origin}` with `%v` |
| `%+v` | `{X:1 Y:2 Name:origin}` |
| `%#v` | `main.Point{X:1, Y:2, Name:"origin"}` |
| `Point{1, 2} == Point{1, 2}` | `true` — compared field by field |
| `p.X` on `pp` (`*Point`) | `X`, Go dereferences for you |

A struct holding a slice, a map or a function is no longer comparable: `==`
becomes a compile error.

## Copy by value

```go
a := Point{X: 1, Y: 2}
b := a          // copies the fields
b.X = 9         // a.X is still 1

func bump(p Point)  { p.X++ }   // changes a copy, nothing escapes
func bumpP(p *Point) { p.X++ }  // changes the original
```

Assignment, argument passing and returns copy the struct. Passing a `*Point`
avoids the copy and allows mutation — note that Go does **not** take the address
automatically for an argument, only for a method call.

| Field kind | What the copy shares |
|---|---|
| `int`, `string`, `bool`, plain struct | nothing, all copied |
| slice | the underlying array |
| map | the table |
| pointer | the target |

## Methods and receivers

```go
func (p Point) Sum() int     { return p.X + p.Y }   // reading: value
func (p *Point) Move(dx int) { p.X += dx }          // writing: pointer
```

- A **value** receiver works on a copy: it reads, it does not change anything.
- A **pointer** receiver works on the original, and `p.X` needs no `*`.
- The call `pt.Move(2)` on an addressable variable takes the address itself:
  `(&pt).Move(2)`. On a non-addressable value (`Point{1,2}.Move(2)`) it is a
  compile error.
- A pointer-receiver method belongs to the *method set* of `*Point` only: a
  `Point` stored in an interface does not satisfy an interface requiring it.

```go
var s interface{ Move(int) } = &pt  // OK
var s interface{ Move(int) } = pt   // error: method outside the method set
```

## Embedding, not inheritance

```go
type Named struct{ Name string }
func (n Named) Label() string { return n.Name }

type User struct {
	Named            // embedded: fields and methods promoted
	Age   int
}

u := User{Named{"Ada"}, 36}
u.Name          // == u.Named.Name
u.Label()       // == u.Named.Label()
u.Named.Name    // the full path, always valid
```

Embedding promotes the fields and methods of the embedded type. At the same
depth, two candidates with the same name make the access **ambiguous**: compile
error, the path has to be named (`u.A.Name()`).

## Export

The case of the name decides visibility, in a package as in a struct:

| Name | Visible |
|---|---|
| `User`, `Name`, `ID` | outside the package |
| `user`, `name`, `id` | inside the package only |

An unexported field still exists in memory, and `encoding/json` ignores it unless
there is a `json:"name"` tag — and a tag does not export anything.

## Tags and reflection

```go
type Row struct {
	ID    int    `json:"id"`
	Name  string `json:"name,omitempty"`
	inner string
}

b, _ := json.Marshal(Row{ID: 1, Name: "Ada"})
string(b)   // {"id":1,"name":"Ada"}
```

A tag is a string read by the packages that need it (`encoding/json`, `yaml`, an
ORM): the compiler does not check it, a typo goes unnoticed.

## Traps to remember

```go
type Counter struct {
	mu sync.Mutex
	n  int
}
c := Counter{}      // never copy a struct holding a Mutex
c.mu.Lock()
```

`go vet` reports a copied `sync.Mutex`: the copy has its own lock, which protects
nothing. Same reason for `sync.WaitGroup` and `bytes.Buffer`: pass a pointer.
