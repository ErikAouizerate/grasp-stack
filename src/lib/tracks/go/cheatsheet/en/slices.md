# Slices

A slice is not an array: it is a **header** of three fields — a pointer to an
array, a length, a capacity. Everything surprising comes from there: the header
is copied, the array is shared.

```go
ptr *T  // the first element, in an array allocated elsewhere
len int // what you see, what `range` walks
cap int // what fits in that array from the start of the slice
```

| Expression | `len` | `cap` | Why |
|---|---|---|---|
| `var s []int` | 0 | 0 | `nil` slice, no array at all |
| `[]int{}` | 0 | 0 | valid array, length 0 |
| `make([]int, 2)` | 2 | 2 | length then capacity, equal by default |
| `make([]int, 2, 4)` | 2 | 4 | two zeros, two free slots |

## `nil` versus empty

```go
var a []int       // nil: no array
b := []int{}      // empty: valid array, length 0

a == nil          // true
b == nil          // false
a = append(a, 1)  // legal: append allocates the array
```

A `nil` slice is usable: `len`, `cap`, `range`, `append` and `copy` all accept it
without panicking, and both print `[]`. What panics is an index that does not
exist; what differs is the comparison — and JSON, which writes `null` for the one
and `[]` for the other.

## `make` and literals

```go
s := make([]int, 3)      // [0 0 0]  len 3, cap 3
s = make([]int, 0, 3)    // []       len 0, cap 3
s = []int{1, 2, 3}       // [1 2 3]  len 3, cap 3
```

`make([]int, 3)` allocates **and** zeroes: `append` adds after those zeros. For a
matrix, every row is declared on its own.

## Slicing

`xs[a:b]` takes from `a` included to `b` excluded; a missing bound is `0` or
`len(xs)`. Slicing copies nothing.

```go
a := []int{1, 2, 3, 4}
a[:]     // [1 2 3 4]  len 4 cap 4
a[1:]    //   [2 3 4]  len 3 cap 3
a[:2]    // [1 2]      len 2 cap 4
a[1:3]   //   [2 3]    len 2 cap 3
```

A sub-slice’s capacity runs from its first element to the end of the parent’s
array: `a[1:3]` keeps `a[1]`, `a[2]` **and** `a[3]` in reserve, hence `cap 3`.

| Expression | Result | Why |
|---|---|---|
| `a[3]` with `len 2`, `cap 4` | panic `index out of range [3] with length 2` | the index is bounded by the length |
| `a[:5]` with `cap 4` | panic `slice bounds out of range [:5] with capacity 4` | the capacity is the hard bound |
| `a[:4]` with `len 2`, `cap 4` | `[0 0 0 0]` | cutting up to the capacity is legal |
| `a[-1:]` or `i := -1; a[i:]` | compile error, panic when the index is a variable | a negative index cuts nothing |

## The three-index form

`xs[a:b:c]` sets the length to `b-a` and the capacity to `c-a`, without passing
the parent’s capacity.

```go
a := []int{1, 2, 3, 4}
c := a[1:3:3]   // [2 3]  len 2 cap 2 → append allocates a new array
c = append(c, 9) // c is [2 3 9], a stays [1 2 3 4]

a = []int{1, 2, 3, 4}
b := a[1:3]     // [2 3]  len 2 cap 3 → append writes into a[3]
b = append(b, 9) // a becomes [1 2 3 9]
```

It is the only way to promise a caller that its `append` will not trample your
array: `xs[:len(xs):len(xs)]` returns a capacity equal to the length.

## `append`: free room or new array

`append` writes into the existing array when room is left, otherwise it
allocates, copies and returns a new header. It never modifies the header it was
given.

```go
a := []int{1, 2}     // cap 2
b := append(a, 3)    // cap is full: new array
b[0] = 9             // a stays [1 2]

var n []int
n = append(n, 1)     // legal: append allocates
_ = append(n, 2)     // lost: the result is not assigned back
```

| Situation | Effect | Why |
|---|---|---|
| `cap(s) > len(s)` | writes into the shared array | the room exists |
| `cap(s) == len(s)` | allocates, copies, returns a new header | no room |
| `s = append(s, v...)` | one reassignment per call | the header is returned, not modified |
| `append(s)` on `nil` | returns `nil` | nothing to add |

The capacity after growth is the runtime’s choice — at least the requested
length — and is not a contract: never read `cap(...)` after an `append` that had
to grow.

## `copy`

`copy(dst, src)` copies `min(len(dst), len(src))` elements and returns that
number; the capacity does not count.

```go
dst := make([]int, 2)
fmt.Println(copy(dst, []int{1, 2, 3}), dst) // 2 [1 2]

bad := make([]int, 0, 3)
fmt.Println(copy(bad, []int{1, 2, 3})) // 0: the length is zero

a := []int{1, 2, 3, 4}
copy(a[1:], a[2:]) // [1 3 4 4], overlap handled
```

To copy a whole slice: `out := make([]int, len(xs)); copy(out, xs)`, or
`append([]int(nil), xs...)` — the array is new in both cases.

## Idioms

```go
// remove element i, without allocating
xs = append(xs[:i], xs[i+1:]...)

// empty without releasing the array
xs = xs[:0]

// filter, reusing the array
keep := xs[:0]
for _, v := range xs {
    if v%2 == 0 {
        keep = append(keep, v)
    }
}
```

The filter rewrites `xs` from the front: `keep` and `xs` share the array, so the
dropped values are overwritten on the way. If the caller must keep `xs` intact,
allocate a destination.

## Passed by value, shared for real

A slice is passed by value: the function receives a copy of the header.

```go
func grow(s []int) { s = append(s, 1) }
func set(s []int)  { s[0] = 9 }

s := make([]int, 1, 2)
grow(s)   // len(s) stays 1: `append` reassigned the copy
set(s)    // s[0] is 9: the array itself was not copied
```

Reassigning the parameter (`s = append(s, ...)`, `s = s[1:]`) is therefore
invisible to the caller — the function has to **return** the slice — while
writing an element always shows, since both headers point at the same array.
