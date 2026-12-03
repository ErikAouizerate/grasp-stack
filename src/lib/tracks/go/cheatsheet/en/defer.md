# defer and scope

`defer` postpones a call to the end of the function. Three questions decide the
outcome: **when** the arguments are evaluated, **in what order** the calls leave,
and **which** variable they read.

## What is evaluated, and when

```go
x := 1
defer fmt.Println(x)      // prints 1: the argument is copied here
x = 2

defer func() { fmt.Println(x) }()  // prints 2: the closure reads the variable
```

| Form | Evaluated at the `defer` statement | Evaluated at return |
|---|---|---|
| `defer f(a, b)` | the function, `a`, `b` | — |
| `defer obj.Method()` | `obj` (the receiver) | the call |
| `defer func() { … }()` | the anonymous function | its body |
| `defer func(x int) { … }(x)` | `x`, copied | the body, with the copy |

A `defer` on a method freezes the receiver: reassigning the variable afterwards
does not change the object that will be used.

## Order: a stack

```go
defer fmt.Println("one")
defer fmt.Println("two")
defer fmt.Println("three")
// prints: three, two, one
```

`defer`s stack and run in reverse declaration order. In a loop, every call is
stacked until the function returns:

```go
for _, name := range names {
	defer cleanup(name)   // a thousand iterations = a thousand pending calls
}
```

## Scope: the function, not the block

```go
func f() {
	if ready {
		defer unlock()   // runs when f returns, not when the if ends
	}
	// …
}
```

`defer` is tied to no block, `if` or loop. For a release tied to a block, an
immediately called anonymous function is the only way:

```go
func body() {
	mu.Lock()
	defer mu.Unlock()
	// critical section
}
```

## Named results

```go
func double(n int) (out int) {
	defer func() { out *= 2 }()
	return n
}
double(3)   // 6 — the defer changes the returned value
```

With named results, `return x` assigns `out` **then** runs the `defer`s: a
`defer` can therefore change what the function returns. That is the idiom behind
telemetry and transaction `defer`s (duration, error, rollback).

```go
func read(path string) (data []byte, err error) {
	defer func() {
		if err != nil {
			err = fmt.Errorf("read %s: %w", path, err)
		}
	}()
	return os.ReadFile(path)
}
```

## Panic and recover

```go
func safe(call func()) (ok bool) {
	defer func() { ok = recover() == nil }()
	call()
	return true
}
```

- A panic unwinds the stack, running the `defer`s of every function it crosses.
- `recover()` stops the unwinding only when called **directly** inside a `defer`
  of the panicking function.
- `recover()` returns `nil` when no panic is in flight.
- A `recover` in another goroutine sees nothing: each goroutine that can panic
  needs its own `defer`.

`os.Exit(1)` runs no `defer` at all: the process stops, the stack never unwinds.

## Loops and captures

```go
for i := 0; i < 3; i++ {
	defer func() { fmt.Print(i) }()   // 210 since Go 1.22
}
```

Since Go 1.22, the variable of a `for` loop (like that of a `range`) is recreated
on every iteration: each closure captures its own. Before 1.22 they all captured
the same variable and printed `222`. Code written before 1.22 used `i := i` inside
the loop; that line is now useless, and `go vet` does not complain about it.

## Shadowing

```go
x := 1
{
	x := 2   // a new variable, the outer x is untouched
	_ = x
}
fmt.Println(x)   // 1

if v, err := load(); err == nil {
	// v and err live inside the if
} else {
	// convention: only the error is set in the failure branch
}
```

`:=` declares as soon as one name on the left is new in the current block. An
inner variable masks the outer one until the block ends, without changing it.

## Traps to remember

```go
defer file.Close()        // error ignored: prefer defer func(){ _ = f.Close() }()
defer rows.Close()        // a defer in a loop = connections open until the end
defer func() { recover() }() // recover ignored: the panic goes on
```

A `defer` costs little (one stack entry, a few nanoseconds), but it delays
everything it holds: files, locks, connections. A long function that defers a
resource keeps it open.
