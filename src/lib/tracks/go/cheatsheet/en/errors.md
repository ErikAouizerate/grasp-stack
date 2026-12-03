# Errors and panic

An error in Go is not an exception: it is a value, which is returned, compared, wrapped and
inspected. `panic` is the other mechanism, reserved for impossible states.

## `error` is an interface

`error` fits in one method: `Error() string`. Any value that has it is an error: `errors.New`,
a type of yours, a pointer. Nothing else is required, so nothing else is guaranteed either.

| Expression | Result | Why |
|---|---|---|
| `var err error; fmt.Println(err)` | `<nil>` | a nil interface: nothing to format |
| `errors.New("boom") == errors.New("boom")` | `false` | two distinct pointers, same text |
| `err != nil` | the right test | any non-nil error is an error |

## Sentinel errors

A sentinel is an exported error, one per condition, declared once at package level.

```go
var ErrNotFound = errors.New("not found")

if err := Find(1); err == ErrNotFound { /* returned as is */ }
```

`errors.New("not found")` written inside a function is **another** error, same text: the
comparison is a comparison of identity, not of message.

| Expression | Result | Why |
|---|---|---|
| `errors.Is(ErrNotFound, ErrNotFound)` | `true` | same value |
| `errors.Is(errors.New("not found"), ErrNotFound)` | `false` | identity, not text |
| `err == ErrNotFound` | `true` only without a wrapper | `==` does not descend |

## Wrap with `%w`

```go
err := fmt.Errorf("db: %w", ErrNotFound)

err.Error()                 // "db: not found"
errors.Is(err, ErrNotFound) // true
errors.Unwrap(err)          // ErrNotFound
```

Only `%w` keeps the original error. `%v`, `%s` and `%+v` write exactly the same message but
leave no `Unwrap` method behind them.

| Verb | Message | Chain |
|---|---|---|
| `%w` | `db: not found` | keeps the error |
| `%v` | `db: not found` | lost |
| `%s` | `db: not found` | lost |
| `%+v` | `db: not found` | lost |

```go
inner := fmt.Errorf("db: %w", ErrNotFound)
outer := fmt.Errorf("api: %w", inner) // "api: db: not found"
errors.Unwrap(outer)                  // inner, one level only
errors.Is(outer, ErrNotFound)         // true, every level

two := fmt.Errorf("%w / %w", io.EOF, ErrNotFound) // Go 1.20 and later
errors.Is(two, ErrNotFound)                       // true
errors.Unwrap(two)                                // nil: Unwrap() []error

joined := errors.Join(io.EOF, ErrNotFound)
joined.Error()                 // "EOF\nnot found"
errors.Is(joined, ErrNotFound) // true
```

A `nil` operand cannot be wrapped: `fmt.Errorf("%w", nil)` returns a **non-nil** error whose
message is `%!w(<nil>)`. An operand that is not an error gives `%!w(string=boom)` and no
chain at all.

## `errors.Is`: the comparison that descends

| Call | Result | Why |
|---|---|---|
| `errors.Is(fmt.Errorf("db: %w", ErrNotFound), ErrNotFound)` | `true` | walks every `Unwrap` |
| `fmt.Errorf("db: %w", ErrNotFound) == ErrNotFound` | `false` | `==` stops at the wrapper |
| `errors.Is(fmt.Errorf("db: %v", ErrNotFound), ErrNotFound)` | `false` | nothing to walk |
| `errors.Is(nil, nil)` | `true` | starts with `err == target` |
| `errors.Is(nil, ErrNotFound)` | `false` | no chain |

Rule: `==` only when the error is returned without a wrapper, `errors.Is` as soon as one
level can exist.

## `errors.As`: get the typed value out

```go
type PathError struct{ Path string }

func (e *PathError) Error() string { return "cannot read " + e.Path }

err := fmt.Errorf("load: %w", &PathError{"/etc/passwd"})

_, ok := err.(*PathError) // false: the assertion only sees the wrapper

var pe *PathError
if errors.As(err, &pe) {
	fmt.Println(pe.Path) // /etc/passwd
}
```

The target is always the **address** of the variable, never the variable: `errors.As(err, target)`
panics (`errors: target must be a non-nil pointer`). And `As` assigns, it does not convert:
`PathError` carries its `Error` method on the pointer, `ValErr` on the value.

| Chain holds | Target | Result |
|---|---|---|
| `*PathError` | `var pe *PathError` | `true`, `pe` filled |
| `ValErr{}` | `var v ValErr` | `true` |
| `ValErr{}` | `var v *ValErr` | `false`: no conversion |
| anything | `target` without `&` | panic |

## The typed `nil`

```go
type MyErr struct{}

func (e *MyErr) Error() string { return "mine" }

func fail() error {
	var p *MyErr
	return p // non-nil interface: type *MyErr, value nil
}

fail() == nil       // false
fail().Error()      // "mine"
fmt.Println(fail()) // mine
```

| Expression | Result | Why |
|---|---|---|
| `fail() == nil` | `false` | the interface carries a type |
| `fmt.Println(fail())` | `mine` | `Println` calls `Error` |
| `errors.Is(fail(), nil)` | `false` | no nil error in the chain |

The fix: return `nil` explicitly, `return nil` and not `return p`, when there is nothing to
report.

## `panic` and `recover`

```go
defer func() {
	if r := recover(); r != nil {
		fmt.Println("panic:", r) // panic: boom
	}
}()
panic("boom")
```

| Situation | `recover()` returns | What follows |
|---|---|---|
| called directly by the deferred function | the `panic` value | the program continues |
| called by an intermediate function | `nil` | the panic goes on |
| outside a deferred function | `nil` | the panic goes on |
| in another goroutine | nothing | the program dies, status 2 |
| after `os.Exit(1)` | nothing runs | immediate exit |

A `panic` in a goroutine is caught by nobody: a `recover` set up in `main` never sees it, the
program dies with the trace. `os.Exit` goes through no deferred function, `recover` included.
`panic(nil)` is recoverable since Go 1.21 (`*runtime.PanicNilError`).

Last reflex: return the sentinel when the caller has to decide, wrap with `%w` when you add
context without changing the decision, and leave `panic` for broken invariants.
