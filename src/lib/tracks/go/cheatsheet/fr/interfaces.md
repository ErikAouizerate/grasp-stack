# Interfaces

Une interface n’est pas un type de plus : c’est une paire (type dynamique,
valeur) et un contrat. N’importe quel type le satisfait dès qu’il a les bonnes
méthodes, sans le déclarer — et une interface peut être `nil` tout en contenant
un pointeur `nil`.

## Le contrat, satisfait sans rien déclarer

```go
type Noiser interface {
	Noise() string
}

type Dog struct{}

func (Dog) Noise() string { return "woof" }

var n Noiser = Dog{} // compile : aucun mot-clé, aucun héritage
n.Noise()            // "woof"
```

Satisfaire une interface, c’est avoir ses méthodes dans son *method set* :
l’affectation compare le contrat aux méthodes, à la compilation, et `Dog`
n’écrit jamais le nom `Noiser`.

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var n Noiser = Dog{}` | compile | `Noise` est dans le *method set* |
| `var n Noiser = &Dog{}` | compile | le pointeur hérite des méthodes valeur |
| `var n Noiser = 42` | erreur de compilation | `int` n’a pas `Noise` |
| `b := Box{1}; var g Getter = b; b.v = 2` | `g.Value()` vaut `1` | ranger dans l’interface copie la valeur |

## La paire (type dynamique, valeur)

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var a any` puis `a == nil` | `true` | ni type ni valeur |
| `var p *int; var a any = p` puis `a == nil` | `false` | elle porte le type `*int` |
| `any(0) == nil` | `false` | elle porte `int` |
| `var e error; e == nil` | `true` | la valeur zéro d’une interface est `nil` |
| `f() == nil` où `f` renvoie `var p *MyErr; return p` | `false` | le pointeur `nil` est rangé dans l’interface |

Pour qu’une interface soit `nil`, il faut que le type **et** la valeur soient
absents. Un pointeur `nil` rangé dedans ne rend pas l’interface `nil` : c’est le
piège qui coûte une nuit de débogage sur un `err != nil`.

`fmt` lit cette paire :

| Expression | Résultat | Pourquoi |
|---|---|---|
| `fmt.Println(a)`, `a` vide | `<nil>` | `nil` n’a pas de type à afficher |
| `fmt.Sprintf("%T", a)` | `<nil>` | aucun type dynamique |
| `fmt.Sprintf("%s", a)` | `%!s(<nil>)` | `%s` demande une chaîne, il n’y en a pas |
| `fmt.Println(any(Box{1}))` | `{1}` | la structure, champ par champ |
| `fmt.Println(&Box{1})` | `&{1}` | le pointeur, avec son `&` |
| `fmt.Println(any(P{1}))`, `func (P) String() string` | `P!` | `fmt` appelle `String()` |

## Assertions

```go
var a any = "hi"

n, ok := a.(int) // 0 false : pas de panique, valeur zéro et false
s := a.(string)  // "hi"
n = a.(int)      // panique : interface conversion: interface {} is string, not int
```

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var a any = "hi"; a.(int)` | panique à l’exécution | le type dynamique est `string` |
| `a.(string)` | `hi` | même type dynamique |
| `n, ok := a.(int)` | `0 false` | la forme à deux résultats ne panique jamais |
| `var x int = 5; x.(any)` | erreur de compilation | une assertion lit une interface |
| `any(Box{1}).(Getter)` | la valeur, puis `true` | le type concret n’a pas à être connu |

La forme à deux résultats est la seule à utiliser sur une entrée imprévisible :
elle rend la valeur zéro du type demandé et `false`, sans conversion.

## Type switch

```go
var p *int
var a any = p

switch v := a.(type) {
case nil:
	fmt.Println("nil")           // interface sans type
case *int:
	fmt.Println("ptr", v == nil) // ptr true
default:
	fmt.Println("autre", v)
}
```

| `case` | Reçoit | Pourquoi |
|---|---|---|
| `case nil` | l’interface sans type | seulement `var a any` |
| `case *int` | aussi `(*int)(nil)` | le type dynamique est `*int` |
| `case error` | tout type avec `Error()` | un `case` d’interface teste le *method set* |
| `default` | le reste | aucun type listé ne correspond |

Dans un `case` à un seul type, `v` a ce type, et on peut l’utiliser comme tel.

## Method sets

| Méthode | Dans le *method set* de `Box` | de `*Box` |
|---|---|---|
| `func (b Box) Value() int` | oui | oui |
| `func (b *Box) Set(v int)` | non | oui |

- `var i I = Box{}` ne compile que si **toutes** les méthodes de `I` ont un
  récepteur valeur ;
- `var i I = &Box{}` compile dans les deux cas : le pointeur voit la valeur et le
  pointeur ;
- une interface qui contient un pointeur garde l’adresse : la mutation est
  visible sur l’original.

Un récepteur pointeur `nil` reste appelable tant que la méthode ne déréférence
pas ; un récepteur valeur, lui, **copie** le pointeur, donc déréférence :

```go
var b *Box
b.Value() // panique : invalid memory address or nil pointer dereference
```

## L’interface vide : `any`

`any` est `interface{}`, écrit autrement : aucun contrat, donc tout y entre.

```go
var a any = 1
i, ok := a.(int)         // 1, true
var d any = time.Second
_, ok = d.(fmt.Stringer) // true : time.Duration a String()
```

| Comparaison | Résultat | Pourquoi |
|---|---|---|
| `any(1) == any(1)` | `true` | même type dynamique, même valeur |
| `any(1) == any(int8(1))` | `false` | les types dynamiques diffèrent |
| `any("x") == "x"` | `true` | la constante prend le type `string` |
| `a == b` avec deux `any` qui portent `[]int{1}` | panique à l’exécution | `[]int` n’est pas comparable |
| `var f any = func() {}; f == nil` | `false` | comparer à `nil` ne compare pas la valeur |

Le compilateur ne peut pas voir le dernier piège : les deux valeurs sont des
`any`, et c’est le type dynamique qui décide à l’exécution. Une comparaison à
`nil`, elle, ne regarde pas la valeur et ne panique pas.

## Embarquement

```go
type Getter interface{ Value() int }
type Setter interface{ Set(int) }

type GetSet interface {
	Getter
	Setter
}
```

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var i GetSet = &Box{}` | compile | les méthodes des deux interfaces suffisent |
| `var g Getter = i` | compile | `GetSet` contient déjà `Value` |
| `var i GetSet` puis `i.Value()` | panique | la valeur zéro est `nil` |

Embarquer une interface, c’est ajouter ses méthodes au *method set* — pas
hériter d’un comportement : une valeur de `GetSet` **est** une `Getter`, sans
conversion ni assertion.
