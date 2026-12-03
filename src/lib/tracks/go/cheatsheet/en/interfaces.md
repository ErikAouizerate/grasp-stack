# Interfaces

An interface is not just another type: it is a pair (dynamic type, value) and a
contract. Any type satisfies it as soon as it has the right methods, without
declaring it — and an interface can be `nil` while holding a `nil` pointer.

## The contract, satisfied without declaring it

```go
type Noiser interface {
	Noise() string
}

type Dog struct{}

func (Dog) Noise() string { return "woof" }

var n Noiser = Dog{} // compiles: no keyword, no inheritance
n.Noise()            // "woof"
```

Satisfying an interface means having its methods in your *method set*: the
assignment compares the contract with the methods, at compile time, and `Dog`
never writes the name `Noiser`.

| Expression | Result | Why |
|---|---|---|
| `var n Noiser = Dog{}` | compiles | `Noise` is in the *method set* |
| `var n Noiser = &Dog{}` | compiles | the pointer inherits value methods |
| `var n Noiser = 42` | compile error | `int` has no `Noise` |
| `b := Box{1}; var g Getter = b; b.v = 2` | `g.Value()` is `1` | storing into an interface copies the value |

## The pair (dynamic type, value)

| Expression | Result | Why |
|---|---|---|
| `var a any` then `a == nil` | `true` | no type, no value |
| `var p *int; var a any = p` then `a == nil` | `false` | it carries the type `*int` |
| `any(0) == nil` | `false` | it carries `int` |
| `var e error; e == nil` | `true` | the zero value of an interface is `nil` |
| `f() == nil` where `f` returns `var p *MyErr; return p` | `false` | the `nil` pointer is boxed in the interface |

For an interface to be `nil`, both the type **and** the value must be absent. A
`nil` pointer boxed inside does not make the interface `nil`: that is the trap
that costs a night of debugging on an `err != nil`.

`fmt` reads that pair:

| Expression | Result | Why |
|---|---|---|
| `fmt.Println(a)`, `a` empty | `<nil>` | `nil` has no type to print |
| `fmt.Sprintf("%T", a)` | `<nil>` | no dynamic type |
| `fmt.Sprintf("%s", a)` | `%!s(<nil>)` | `%s` wants a string, there is none |
| `fmt.Println(any(Box{1}))` | `{1}` | the struct, field by field |
| `fmt.Println(&Box{1})` | `&{1}` | the pointer, with its `&` |
| `fmt.Println(any(P{1}))`, `func (P) String() string` | `P!` | `fmt` calls `String()` |

## Assertions

```go
var a any = "hi"

n, ok := a.(int) // 0 false: no panic, the zero value and false
s := a.(string)  // "hi"
n = a.(int)      // panic: interface conversion: interface {} is string, not int
```

| Expression | Result | Why |
|---|---|---|
| `var a any = "hi"; a.(int)` | run-time panic | the dynamic type is `string` |
| `a.(string)` | `hi` | same dynamic type |
| `n, ok := a.(int)` | `0 false` | the two-result form never panics |
| `var x int = 5; x.(any)` | compile error | an assertion reads an interface |
| `any(Box{1}).(Getter)` | the value, then `true` | the concrete type need not be known |

The two-result form is the only one to use on unpredictable input: it returns
the zero value of the requested type and `false`, with no conversion.

## Type switch

```go
var p *int
var a any = p

switch v := a.(type) {
case nil:
	fmt.Println("nil")           // interface without a type
case *int:
	fmt.Println("ptr", v == nil) // ptr true
default:
	fmt.Println("autre", v)
}
```

| `case` | Receives | Why |
|---|---|---|
| `case nil` | the type-less interface | only `var a any` |
| `case *int` | `(*int)(nil)` as well | the dynamic type is `*int` |
| `case error` | any type with `Error()` | an interface `case` tests the *method set* |
| `default` | everything else | no listed type matches |

In a single-type `case`, `v` has that type, and you can use it as such.

## Method sets

| Method | In the *method set* of `Box` | of `*Box` |
|---|---|---|
| `func (b Box) Value() int` | yes | yes |
| `func (b *Box) Set(v int)` | no | yes |

- `var i I = Box{}` only compiles when **every** method of `I` has a value
  receiver;
- `var i I = &Box{}` compiles in both cases: the pointer sees value methods and
  pointer methods;
- an interface holding a pointer keeps the address: the mutation is visible on
  the original.

A `nil` pointer receiver stays callable as long as the method does not
dereference; a value receiver **copies** the pointer, hence dereferences:

```go
var b *Box
b.Value() // panic: invalid memory address or nil pointer dereference
```

## The empty interface: `any`

`any` is `interface{}` written differently: no contract, so everything goes in.

```go
var a any = 1
i, ok := a.(int)         // 1, true
var d any = time.Second
_, ok = d.(fmt.Stringer) // true: time.Duration has String()
```

| Comparison | Result | Why |
|---|---|---|
| `any(1) == any(1)` | `true` | same dynamic type, same value |
| `any(1) == any(int8(1))` | `false` | the dynamic types differ |
| `any("x") == "x"` | `true` | the constant takes the type `string` |
| `a == b` with two `any` holding `[]int{1}` | run-time panic | `[]int` is not comparable |
| `var f any = func() {}; f == nil` | `false` | comparing to `nil` does not compare the value |

The compiler cannot see that last trap: both values are `any`, and the dynamic
type decides at run time. A comparison to `nil`, on the other hand, does not
look at the value and does not panic.

## Embedding

```go
type Getter interface{ Value() int }
type Setter interface{ Set(int) }

type GetSet interface {
	Getter
	Setter
}
```

| Expression | Result | Why |
|---|---|---|
| `var i GetSet = &Box{}` | compiles | the methods of both interfaces are enough |
| `var g Getter = i` | compiles | `GetSet` already contains `Value` |
| `var i GetSet` then `i.Value()` | panic | the zero value is `nil` |

Embedding an interface adds its methods to the *method set* — it does not
inherit behaviour: a `GetSet` value **is** a `Getter`, with no conversion and no
assertion.
