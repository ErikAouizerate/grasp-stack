# Goroutines and channels

`go` starts a function and returns at once; a channel carries values and is what
orders the goroutines. The program ends when `main` returns: whatever nobody
waits for is killed on the way, and whatever waits forever ends in a deadlock the
runtime names itself.

## Starting a goroutine

```go
go work()                    // returns at once
go func(n int) {              // arguments are evaluated at the call
	fmt.Println(n)
}(3)
```

`go` returns neither a value nor an error: a channel is how a result comes back.
When `main` returns, the program ends and the other goroutines are killed, even
in the middle of a computation. A goroutine blocked forever does not make the
program fail: it is a leak, not an error. When no goroutine can make progress any
more, the runtime stops everything:
`fatal error: all goroutines are asleep - deadlock!`.

## Unbuffered channels

| Code | What happens | Why |
|---|---|---|
| `make(chan int)` | send and receive meet | no room to store |
| `ch <- 1` with no receiver in `main` | deadlock | the send waits for a receiver |
| `go func() { ch <- 1 }()` then `<-ch` | prints `1` | the receive frees the send |

```go
ch := make(chan int)
go func() { ch <- 42 }()
fmt.Println(<-ch) // 42 — the receive unblocks the send
```

An unbuffered channel is a rendezvous: the sender and the receiver have to be
there at the same time, in either order.

## Buffered channels

| Expression | Result | Why |
|---|---|---|
| `make(chan int, 3)` then one send | `len` is 1, `cap` is 3 | `len` counts the queued values |
| `make(chan int, 3)` then four sends | the fourth blocks | the buffer is full |
| `make(chan int, 1)` then two sends in `main` | deadlock | nothing frees the slot |
| `make(chan int, 0)` | same as `make(chan int)` | zero capacity |
| `var ch chan int`; `len`, `cap` | `0 0` | a `nil` channel, no buffer |

The buffer postpones the rendezvous, it does not remove it: once full, a send
waits exactly as on an unbuffered channel.

## `close` and the zero reception

| Code | Result | Why |
|---|---|---|
| `v, ok := <-ch` after `close(ch)` | `0 false` | the type’s zero value, `ok` false |
| `make(chan int, 1)`, `ch <- 1`, `close(ch)`, two receives | `1` then `0` | the buffer drains before the zero |
| `for v := range ch` | drains, then ends | `range` stops on `close` |
| `ch <- 1` on a closed channel | `panic: send on closed channel` | closing is final |
| a second `close(ch)` | `panic: close of closed channel` | one `close` per channel |
| `close` on a `nil` channel | `panic: close of nil channel` | `nil` is not a channel |

```go
ch := make(chan int, 1)
ch <- 1
close(ch)
fmt.Println(<-ch) // 1 — the buffered value comes out despite the close
fmt.Println(<-ch) // 0 — empty and closed
```

`close` belongs to the sender: once, after the last send. Several senders → a
`sync.WaitGroup` whose last goroutine closes. Go has no `isClosed`: `ok` and
`range` are the answers.

## select

| Code | Result | Why |
|---|---|---|
| `select` with `default` on an empty channel | `default` at once | no `case` is ready |
| a `case` on a closed channel | fires at once, zero value | a closed receive is always ready |
| a `case` on a `nil` channel | never chosen | a `nil` channel blocks forever |
| two ready `case`s | a random pick | no priority, no order |
| no ready `case`, no `default` | deadlock | `select` waits |

```go
select {
case v := <-ch:
	fmt.Println(v)
case <-time.After(time.Second):
	fmt.Println("timeout") // an empty channel, one second later
}

select { // an attempt, without waiting: default is always ready
case v := <-ch:
	fmt.Println(v)
default:
	fmt.Println("empty")
}
```

`select {}` with no `case` at all blocks forever. A `case` on a `nil` channel is
the idiomatic way to disable a branch. For a priority, try the first receive in a
`select` with `default` before the blocking `select`: only that one decides at
random.

## sync.WaitGroup

```go
var wg sync.WaitGroup
for i := 0; i < n; i++ {
	wg.Add(1)
	go func(i int) { defer wg.Done(); work(i) }(i)
}
wg.Wait()
```

- `wg.Add(1)` before the `go`, in the calling goroutine: an `Add` placed inside
  the goroutine can land after the `Wait`, which then returns too early.
- a counter at zero makes `Wait` return immediately, with no error.
- a `WaitGroup` passed by value is copied: the `Done` hits the copy and the
  original waits forever. `go vet` reports it (`copies lock value`).
- one `Done` too many panics: `sync: negative WaitGroup counter`.

## sync.Mutex

```go
var mu sync.Mutex
mu.Lock()
defer mu.Unlock()
```

- Not reentrant: a second `Lock` in the same goroutine, with no `Unlock` in
  between, blocks forever.
- The mutex is copied with the struct: a value receiver (`func (c Counter)`)
  locks a copy, the original stays intact and the counter never moves. `go vet`
  says it: `passes lock by value`.
- To share, use a pointer receiver (`func (c *Counter)`) or a `*sync.Mutex`
  parameter.
- `defer mu.Unlock()` releases the lock even on an early return; `Lock` and
  `Unlock` must stay in the same goroutine.

## Leaks, races, deadlocks

```go
var never chan int
never <- 1 // blocks forever
```

- A `nil` channel: sends and receives block forever, with no panic.
- A goroutine sending on a channel nobody reads stays blocked: the leak is
  invisible and the program keeps running.
- `for v := range ch` on a channel nobody closes waits for a value that never
  comes.
- Two goroutines writing the same variable with no lock: the result depends on
  the interleaving. Locally, `go run -race main.go` reports it; this site’s
  sandbox has no detector, so you reason about the order yourself.

## The traps in one table

| Code | What happens | Why |
|---|---|---|
| `ch <- 1` with no receiver | `all goroutines are asleep - deadlock!` | nobody frees the send |
| `close(ch)` twice | `panic: close of closed channel` | closing happens once |
| `v, ok := <-ch` on a closed channel | `0 false` | zero value, no block |
| two ready `select` cases | one of the two, at random | no reading order |
| `wg.Wait()` at counter zero | returns at once | nothing to wait for |
| `mu.Lock()` twice in the same goroutine | deadlock | the mutex is not reentrant |
| `WaitGroup` or `Mutex` by value | `Done`/`Unlock` on a copy | the struct is copied at the call |
