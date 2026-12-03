# this and the call site

`this` is not read from the function body: it depends on how the function is
called. Detaching a method, passing it as a callback or binding it changes
everything, without touching a line of the body.

## Call sites

| Call | `this` received |
|---|---|
| `f()` | `undefined` in strict mode, `globalThis` otherwise |
| `o.f()` | `o` |
| `f.call(a, …)` / `f.apply(a, […])` | `a`, imposed by the call |
| `f.bind(a)` then `g()` | `a`, frozen for good |
| `new F()` | the fresh object, even on a bound function |

ES modules are always strict, and so is a class body: in production code, a bare
call gives `undefined`, never `globalThis`.

## Detaching a method

```js
const o = { n: 1, read() { return this.n; } };
o.read();           // 1
const f = o.read;
f();                // TypeError: this is undefined, this.n throws
f.call(o);          // 1
const g = o.read.bind(o);
g();                // 1
```

A detached reference has no receiver left. The body of `read` is the same in all
five cases: only the call site decides.

## Arrows: an inherited `this`, never a received one

```js
const o = {
  n: 2,
  read() { return [1].map(() => this.n)[0]; },                    // 2
  broken() { return [1].map(function () { return this.n; })[0]; } // TypeError
};
```

| Form | `this` | `call` / `bind` |
|---|---|---|
| `function () {}` | the call site’s | replaces it |
| `() => {}` | the enclosing scope’s | ignored |
| class method | the call site’s, strict | replaces it |
| field `read = () => this.n` | the instance, captured | ignored |

There is nothing to bind on an arrow: `f.call(a)` and `f.bind(a)` keep the `this`
of the place where it is written.

## `bind` is not rewritten

```js
const fn = function () { return this.n; };
const a = { n: 'a' };
const b = { n: 'b' };
fn.bind(a).bind(b)();   // 'a' — the first bind wins
const g = fn.bind(a);
g.call(b);              // 'a' — call does not replace the binding
new (fn.bind(a))().n;   // undefined — new ignores the bound receiver
```

`bind` is also how a method survives being passed as a callback:
`setTimeout(o.read.bind(o), 0)`.

## Getters and object methods

```js
const o = { n: 2, get double() { return this.n * 2; } };
o.double;                 // 4
const { double } = o;     // 4: reading triggers the getter, with o as this
Object.getOwnPropertyDescriptor(o, 'double').get.call({ n: 3 }); // 6
```

Destructuring reads the property: it runs the getter instead of carrying a
function around. The `read() {}` shorthand of an object literal is a real
method: `o.read()` receives `o`.

## Callbacks: who sets the receiver

```js
[1].map(o.read);                                   // this undefined
[1].map(function () { return this.n; }, { n: 3 }); // [3], map's thisArg
setTimeout(o.read, 0);                             // this: Node's Timeout object
```

`map`, `filter` and `forEach` accept a `thisArg` as their last argument;
`setTimeout` does not: in Node, the timer calls the callback with the `Timeout`
object as `this`.

## Reading a `this` in three questions

| What you read | What to check |
|---|---|
| `x.f()` | is `x` the expected object? |
| `const f = x.f` | the receiver is lost |
| `() => … this …` | where is the arrow written? |
| `.bind(a).bind(b)` | `a` wins |
| `f.call(null)` | a strict function keeps `null` |

Everything else — a getter’s `this`, an arrow field, a nested function — follows
the same three rules: the call site, the enclosing scope, the strict mode.
