# Types and zero values

Go never converts for you. A type is chosen, converted explicitly, and every
type has a default value: the zero value.

## The basic types

| Type | Size | Zero value | Range or remark |
|---|---|---|---|
| `int` | 64 bits on arm64 | `0` | platform-dependent, like `uint` |
| `int8` … `int64` | 1 to 8 bytes | `0` | wrap silently on overflow |
| `uint8` = `byte` | 1 byte | `0` | prints as a number |
| `int32` = `rune` | 4 bytes | `0` | a Unicode code point, prints as a number |
| `float64` | 8 bytes | `0` | binary: `a + b == c` is almost always false there |
| `string` | 16 bytes | `""` | immutable, `len` counts **bytes** |
| `bool` | 1 byte | `false` | no conversion from an integer |
| `[]T`, `map`, `func`, `chan`, `*T`, `interface` | — | `nil` | `nil` is not an empty string |

No basic type is `nil`: `var x int` is `0`, `var s string` is `""`. Only
composite types, pointers, functions, channels and interfaces have `nil` as
their zero value.

## No implicit conversion

```go
var i int = 1
var f float64 = 2.5
f = i          // error: cannot use i (variable of type int) as float64 value
i = int(f)     // 2    — truncates, does not round
f = float64(i) // 1

var b byte = 'a' // 97
string(b)        // "a"
b + 1            // 98, still a byte

var r rune = 'é'
len(string(r))   // 2 — the character is encoded in UTF-8 on two bytes
```

| Expression | Result | Why |
|---|---|---|
| `var f float64 = 9.99; int(f)` | `9` | truncation toward zero |
| `var f float64 = -9.99; int(f)` | `-9` | truncation toward zero, not toward `-Inf` |
| `int(9.99)` | compile error | `9.99` is a constant: the conversion has to be exact |
| `7 / 2` | `3` | two integers: integer division |
| `7.0 / 2` | `3.5` | one float is enough |
| `7 % 2` | `1` | `%` does not exist for floats |
| `float64(1) / 3 * 3` | `1` | floating-point division |
| `1 / 3 * 3.0` | `0` | `1 / 3` is evaluated as an integer first |

## Untyped constants

A constant declared without a type has no type: it takes the one its context
gives it, and it is rejected when the conversion would lose information.

```go
const a = 3          // untyped
var f float64 = a    // 3, no explicit conversion
var i int = a        // 3
var j int = 1.5      // error: 1.5 is not an integer
var k int8 = 200     // error: 200 overflows int8
const big = 1 << 62  // arbitrary precision as long as it stays constant
fmt.Println(big * 4)   // error: the constant 2^64 overflows int
var u uint64 = big * 4 // OK: it fits in uint64
```

The error arrives at compile time, never at run time: the compiler measures the
constant, not the CPU.

## Integer overflow

```go
var b int8 = 127
b++                 // -128, no error and no warning
var u uint8 = 0
u--                 // 255
var pc int32 = 1<<31 - 1
pc++                // -2147483648
```

Integers wrap (two's complement), silently: the only overflow reported is a
**constant** one, at compile time. For a computation whose result can leave the
range, compute in a wider type and compare before converting.

## `%` and negative numbers

```go
-7 / 2   // -3  — truncation toward zero
-7 % 2   // -1  — the remainder keeps the dividend's sign
7 / -2   // -3
7 % -2   // 1
```

The remainder is not always positive: `-7 % 2` is `-1`. For an always-positive
modulo (a circular index, `hash % n`): `((n % m) + m) % m`.

## Floats

```go
a, b := 0.1, 0.2 // two float64 variables
a + b            // 0.30000000000000004
a + b == 0.3     // false
0.1 + 0.2        // 0.3: two constants, exact arithmetic
0.1 + 0.2 == 0.3 // true, for the same reason
math.Abs(a-b) < 1e-9 // the correct comparison

math.Round(2.5)  // 3 — halves go away from zero
math.Round(-2.5) // -3
math.Trunc(-2.5) // -2
math.Floor(-2.5) // -3
math.Ceil(-2.5)  // -2
math.NaN()       // NaN, and NaN != NaN
uint8(300.0)     // compile error: constant out of range
var x float64 = 3e9
int(x)           // 3000000000 — at run time, unchecked
```

Conversions of constants are checked at compile time; the same conversions on
**variables** are not, and an out-of-range value gives an
implementation-defined result.

## `any`, `nil` and the dynamic type

```go
var x any = 42
x == 42          // true: same dynamic type, same value
var p *int
p == nil         // true
var e error = nil
e == nil         // true

var i int = 0
any(i) == nil    // false: the interface carries the type int
var s []int      // nil slice
len(s)           // 0, no panic
s = append(s, 1) // OK: append creates the array
```

A variable of type `any` is `nil` only when it carries **neither a type nor a
value**: as soon as it holds a typed zero (`int(0)`, a `nil` pointer), comparing
it to `nil` is false. That is the trap the "Interfaces" page details.
