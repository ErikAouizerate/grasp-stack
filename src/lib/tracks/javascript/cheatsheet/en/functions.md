# Functions and closures

A function is a value: it is declared, hoisted, passed around and captures the
variables of the place where it is written. What surprises a reader is its scope and
its moment of execution, not its syntax.

## Four ways to write one

| Form | Hoisted | `this` | `arguments` |
|---|---|---|---|
| `function f() {}` | yes, usable before its line | dynamic | yes |
| `const f = function () {}` | no: temporal dead zone | dynamic | yes |
| `const f = () => {}` | no: temporal dead zone | lexical | no |
| `{ f() {} }` | — | dynamic | yes |

A declaration is usable before its line; a function assigned to `const` is not, even
though the name is hoisted: it stays in the temporal dead zone.

```js
hoisted(); // 'ok'
function hoisted() {
	return 'ok';
}

arrow(); // ReferenceError: Cannot access 'arrow' before initialization
const arrow = () => 'ok';
```

## Parameters

```js
const pair = (a, b = a + 1) => [a, b];
pair(5); // [5, 6]     — b reads a
pair(5, null); // [5, null]  — a default only replaces undefined
pair(5, 6, 7); // [5, 6]     — extra arguments are ignored
```

Default values are evaluated at call time, left to right. A missing argument is
`undefined`, without an error.

| Form | `f.length` | Receives the arguments |
|---|---|---|
| `(a, b)` | 2 | `arguments`, array-like |
| `(a, b = 1, c)` | 1 — `length` stops at the first default | `arguments` |
| `(a, ...rest)` | 1 | `rest`, a real array |
| `() => {}` | 0 | nothing: no `arguments` |

`arguments` is not an array: `arguments.map` is `undefined`, and
`Array.from(arguments)` builds the real thing. An arrow has none of its own: it reads
the `arguments` of the function around it.

## `name` and returning an object

```js
const greet = () => {};
greet.name; // 'greet' — inferred from the assignment
(() => {}).name; // ''
const g = function inner() {};
g.name; // 'inner'

const point = () => ({ x: 1 }); // the object needs parentheses
const bad = () => {
	x: 1;
}; // returns undefined
```

## Closures: the variable, not the value

```js
const old = [];
for (var i = 0; i < 3; i++) old.push(() => i);
old.map((fn) => fn()); // [3, 3, 3] — one shared i

const fresh = [];
for (let i = 0; i < 3; i++) fresh.push(() => i);
fresh.map((fn) => fn()); // [0, 1, 2] — one binding per pass
```

`var` has a single binding for the whole loop; `let` creates one per pass. A function
captures the binding, so it reads that binding's value at call time, not at creation
time.

## Callbacks: what they receive on top

```js
[1, 2, 3].map(parseInt); // [1, NaN, NaN]
[1, 2, 3].map((n) => parseInt(n, 10)); // [1, 2, 3]
```

`map` passes `(value, index, array)`: `parseInt` takes the index as its radix. A
callback runs later, so a closure over a mutated variable reads the final value:

```js
let total = 0;
const read = () => total;
total = 5;
read(); // 5
```

## `return` and `typeof`

```js
function broken() {
	return;
	42; // semicolon inserted: the function returns undefined
}

typeof notDeclared; // 'undefined', no ReferenceError
```

A `return` followed by a line break returns `undefined`: keep the expression on the
same line. `typeof` is the only operator that accepts an undeclared identifier.
