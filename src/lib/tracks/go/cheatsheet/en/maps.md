# Maps

A map is a hash table: keys of a comparable type to values of any type. It reads
without a test, but it hides three traps: the `nil` map, the zero value of
missing keys, and the iteration order.

## Create, read, write

```go
var m map[string]int         // nil: reads OK, writing panics
m = make(map[string]int)     // empty, usable
m = make(map[string]int, 64) // with an estimated capacity (not a limit)
m := map[string]int{"a": 1}  // literal
m := map[string]int{}        // empty literal: allocated, so usable
```

| Expression | Result |
|---|---|
| `m["a"]` on a missing key | the type's zero value (`0`, `""`, `nil`) |
| `v, ok := m["a"]` | `v` = value (or zero), `ok` = presence |
| `delete(m, "a")` | removes the key, no error when it is missing |
| `len(m)` | number of keys present |
| `m == nil` | compares the reference, not the content |
| `m1 == m2` | compile error: a map is not comparable |

`m["missing"]` never panics, but it does not tell "missing" from "present at
zero": `v, ok` is the only form that answers the question.

## The `nil` map

```go
var m map[string]int
len(m)        // 0
m["x"]        // 0, no panic
for k := range m {} // no iteration
delete(m, "x")      // no effect
m["x"] = 1          // panic: assignment to entry in nil map
```

A `nil` map reads and stays empty on write. That is why a function filling a map
has to `make` its own, or refuse a `nil` argument.

## A reference, not a value

```go
func add(m map[string]int) { m["new"] = 1 }

m := map[string]int{"a": 1}
copyOfM := m        // same table: both names designate it
copyOfM["b"] = 2    // m["b"] is 2 as well
add(m)              // m holds "new"
```

Copying a map copies the pointer to its internal structure. For a real copy,
rebuild it key by key (or `maps.Clone` in Go 1.21+).

## Keys and values

- Key: any **comparable** type — strings, numbers, booleans, pointers, structs
  of comparable fields, arrays. Not a slice, a map or a function.
- Value: any type at all, `struct` and pointer included.
- A map value is **not addressable**: `m["a"].Count++` does not compile. Read
  it, change it, store it back, or hold a pointer.

```go
type Stats struct{ Count int }
m := map[string]*Stats{"a": {}}
m["a"].Count++    // OK: the value is a pointer, hence addressable

m2 := map[string]Stats{"b": {}}
m2["b"].Count++   // error: cannot assign to struct field in map
s := m2["b"]
s.Count++
m2["b"] = s       // the version that compiles
```

## Iteration

```go
for key, value := range m { … }  // random order, different on every run
for key := range m { … }
for range m { … }                // keys only, unnamed
```

The runtime shuffles the order on purpose. For stable output, collect the keys
and `sort.Strings` (see `fmt`'s sorted output below).

```go
keys := make([]string, 0, len(m))
for k := range m { keys = append(keys, k) }
sort.Strings(keys)
```

Deleting during a `range` is defined: the current key can be deleted, a key not
yet reached stays reachable, an added key may be skipped or visited.
`for k := range m { delete(m, k) }` does empty the map.

## Printing: `fmt` sorts the keys

```go
fmt.Println(map[string]int{"b": 2, "a": 1})   // map[a:1 b:2]
fmt.Println(map[int]string{10: "x", 9: "y"})  // map[9:y 10:x]
```

Since Go 1.12 `fmt` sorts the keys, for printing only. Iteration stays random:
never infer the iteration order from `Println`.

## Concurrency

A map is not safe under concurrent writes: two goroutines writing trigger
`fatal error: concurrent map writes`, which `recover` cannot catch.

```go
var mu sync.Mutex
mu.Lock()
m[key] = value
mu.Unlock()

// or, for a concurrent cache:
var cache sync.Map   // Load, Store, Delete, LoadOrStore, Range
```

The lock has to cover every read as well as every write, and `sync.Map` fits
when keys are written once and read many times.

## Idioms

```go
m[key]++                    // counting: a missing key is 0
if _, ok := m[key]; !ok {   // test before writing
	m[key] = newValue
}
for _, v := range m { … }   // when the key is unused
delete(m, key)              // removing, idempotent
```

`m[key]++` and `m[key] += x` work on a missing key, and on a `nil` map… they
both panic: it is the write that needs an allocated map.
