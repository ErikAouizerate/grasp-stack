# Traps

Go syntax reads fast, and that is the problem: `:=` declares instead of writing,
`switch` leaves on its own, `range` copies, division throws the remainder away.

## `:=` declares, `=` writes

| Form | What it does | What it rejects |
|---|---|---|
| `x := 1` | declares `x` in the current block | outside a function: syntax error |
| `x = 1` | writes into an `x` already declared | `undefined: x` when it does not exist |
| `n, err := f()` | declares what is new, writes the rest | same block, `n` and `err` known: `no new variables on left side of :=` |
| `total := total + i` in a block | declares a new `total`, dead with the block | the outer one keeps `0` |
| `if x := f(); x > 0` | `x` lives only in the `if` and its `else` | `undefined: x` after the block |

The classic bug, inside a loop: the `:=` creates one `err` per turn, so the
final `return` always hands back `nil`.

```go
var err error
for _, w := range words {
    n, err := strconv.Atoi(w) // shadowing: the outer err does not move
    if err != nil {
        continue
    }
    total += n
}
return total, err // nil, whatever happened
```

The fix: `var n int`, then `n, err = strconv.Atoi(w)` writes into the outer `err`.

## `switch` leaves on its own

| Form | Behaviour |
|---|---|
| end of a `case` | leaves the `switch`: no `break` to write |
| `fallthrough` | runs the next `case` **without testing its value** |
| `break` inside a `case` | leaves the `switch`, not the loop around it |
| `break outer` | leaves the loop labelled `outer:` |
| `fallthrough` in the last `case` | compile error: `cannot fallthrough final case in switch` |
| two `case`s with the same value | compile error: `duplicate case 1` |

```go
x := 1
switch x {
case 1:
    fmt.Print(1) // 1 only: nothing falls into case 2
case 2:
    fmt.Print(2)
}

switch x {
case 1:
    fmt.Print(1)
    fallthrough
case 2:
    fmt.Print(2) // 12: fallthrough does not test x == 2
}

for i := 0; i < 3; i++ {
    switch i {
    case 1:
        break // leaves the switch, not the loop
    }
    fmt.Print(i) // 012
}
```

A `switch` with no expression tests `true`: every `case` is a condition, none
has priority, the first true one wins.

```go
n := 150
switch {
case n > 0:
    fmt.Print(1) // 1: this condition is true before n > 100
case n > 100:
    fmt.Print(2)
}
```

`default` may sit anywhere, it only runs when no `case` matches.

## `range` copies

| Loop | What is copied | Consequence |
|---|---|---|
| `for _, v := range xs` | each element into `v` | `v *= 2` never reaches `xs` |
| `for i := range xs` | nothing | `xs[i] *= 2` writes into the slice |
| `for _, v := range a`, `a` a `[3]int` | the whole array, once, before the loop | a write into `a` during the loop is never seen |
| `for i := range 3` | — | `i` is 0, 1, 2; one variable only, never two |
| since Go 1.22 | one variable per turn | `func() int { return i }` returns `0 1 2` |

```go
s := []int{1, 2}
for i, v := range s {
    if i == 0 {
        s[1] = 9
    }
    fmt.Print(v) // 19: the slice shares its array
}

a := [2]int{1, 2}
for i, v := range a {
    if i == 0 {
        a[1] = 9
    }
    fmt.Print(v) // 12: the array was copied before the first turn
}
```

## Integer division

| Expression | Result | Why |
|---|---|---|
| `-7 / 2` | `-3` | truncation toward zero |
| `-7 % 2` | `-1` | the remainder keeps the dividend’s sign |
| `7 / -2` | `-3` | truncation toward zero |
| `7 % -2` | `1` | dividend’s sign |
| `1 / 0` | compile error: `invalid operation: division by zero` | both operands are constants |
| `d := 0`, then `10 / d` | panic: `runtime error: integer divide by zero` | a variable escapes the compiler |

An always-positive modulo is written `((n % m) + m) % m`.

## `iota`

`iota` counts the **lines** of the `const` block, `_` included, restarting per block.

```go
const (
    _  = iota             // 0: counted even though the value is dropped
    KB = 1 << (10 * iota) // 1024
    MB                    // 1048576, the expression is repeated verbatim
)

const Fresh = iota // 0: a new block, iota starts over
```

## Strings: concatenating inside a loop

A string is immutable: `s += w` allocates a new string and copies what comes
before it. Here, 20 000 turns of `s += "ab"` allocated ≈ 430 MB, for 40 000
bytes of result; the same code with a `Builder` allocates ≈ 40 KB.

```go
s := ""
for _, w := range words {
    s += w // one allocation and one copy per turn: quadratic
}

var b strings.Builder
for _, w := range words {
    b.WriteString(w) // one buffer, grown by doubling
}
s = b.String() // the string is built only once
```

## What the compiler rejects

| Declaration | Verdict |
|---|---|
| a local variable never read | error: `declared and not used` |
| an unused import | error: `"os" imported and not used` |
| a label never used | error: `label outer defined and not used` |
| writing into a string (`s[0] = 'x'`) | error: `cannot assign to s[0]` |
| a parameter never read | accepted |
| a package-level variable or type never read | accepted |

`_ = x` marks `x` as used when ignoring it is deliberate.
