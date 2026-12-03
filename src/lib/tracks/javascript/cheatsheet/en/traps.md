# Traps

The surprises that survive a careful read: the code is short, it looks obvious,
and the engine decides otherwise. Everything below is checked on Node 24.

## ASI: the semicolon that falls by itself

```js
function f() {
  return
    1;   // f() is undefined
}
```

Automatic semicolon insertion closes the line after `return`, `throw`, `break`,
`continue` and `yield`: a `return` with no value on its line is a silent `undefined`.

## The operators that convert

| Expression | Result | Why |
|---|---|---|
| `[] + {}` | `'[object Object]'` | two objects: `+` concatenates `''` and `'[object Object]'` |
| `true + true` | `2` | no string operand: `true` is 1 |
| `null + 1` | `1` | `null` becomes 0 |
| `undefined + 1` | `NaN` | `undefined` becomes `NaN` |
| `'5' - - '5'` | `10` | two minuses, so two numbers |
| `[] == ![]` | `true` | `![]` is `false`, `[]` becomes `''` then `0` |
| `'b' + 'a' + + 'a' + 'a'` | `'baNaNa'` | the third `+` is unary |

## `+new Date()` is not `new Date() + 0`

| Expression | Type | Value |
|---|---|---|
| `+new Date()` | `'number'` | the milliseconds, through `valueOf` |
| `new Date() + 0` | `'string'` | the date `toString`, with `'0'` glued on |

The unary plus asks for a number, so `valueOf` runs; as soon as one operand of
`+` is an object, that object goes out as a string.

## A comparison does not chain

```js
1 < 2 < 3    // true  — (1 < 2) is true, and true < 3
3 > 2 > 1    // false — (3 > 2) is true, and true > 1 is false
```

`<` and `>` return a boolean, which the next comparison turns into 1 or 0. For a
range, join two comparisons: `lo <= x && x <= hi`.

## `map` passes three arguments

```js
[1, 2, 3].map(parseInt);                  // [1, NaN, NaN]
[1, 2, 3].map((n) => parseInt(n, 10));    // [1, 2, 3]
```

`map` calls the callback with `(value, index, array)`: `parseInt(1, 0)` is 1,
then `parseInt(2, 1)` and `parseInt(3, 2)` are `NaN`, since base 1 does not
exist. Any function with more than one parameter wants an arrow.

## `delete` leaves a hole

```js
const a = [1, 2, 3];
delete a[1];
a.length;            // 3 — the length does not move
1 in a;              // false
JSON.stringify(a);   // '[1,null,3]' — the hole becomes null
a.filter(Boolean);   // [1, 3] — filter skips holes
```

`delete` removes the property, not the element. To remove an element: `splice`,
`toSpliced`, or a `filter`.

## `JSON` does not carry everything

| Input | `JSON.stringify` | Why |
|---|---|---|
| `NaN`, `Infinity` | `'null'` | JSON has no such numbers |
| `undefined` | `undefined` | no JSON form, no string at all |
| `() => {}`, `Symbol()` | `undefined` | no JSON form |
| `-0` | `'0'` | negative zero does not exist in JSON |
| `[undefined]` | `'[null]'` | inside an array the slot is kept |
| `{ a: undefined }` | `'{}'` | inside an object the key disappears |

## `typeof` always answers a string

```js
typeof typeof 1;           // 'string'
typeof [];                 // 'object'
new Boolean(false) ? 1 : 0 // 1 — an object is always truthy
```

The second `typeof` inspects the string the first one returned. And `new Boolean`,
`new Number`, `new String` build objects: the value they wrap decides nothing, an
object is truthy.

## Dates: UTC on the way in, local on the way out

```js
new Date('2024-01-01').getMonth();     // 0 in London, 11 in New York
new Date('2024-01-01').getUTCMonth();  // 0 everywhere
new Date('2024-01-01T00:00:00');       // LOCAL midnight, with no Z
```

A date alone, `YYYY-MM-DD`, is read as UTC midnight; a date-time with no `Z` is
read as local time. Getters without `UTC` return the machine’s time: west of
Greenwich, January becomes December.

## `var` does not know about blocks

```js
{ var total = 1; }
total;   // 1 — hoisted to the function or module

{ let local = 1; }
local;   // ReferenceError
```

## Precedence and edges

```js
-2 ** 2;      // SyntaxError: parentheses are required
(-2) ** 2;    // 4
-(2 ** 2);    // -4
Math.min();   // Infinity
Math.max();   // -Infinity
[NaN].includes(NaN);  // true
[NaN].indexOf(NaN);   // -1
```
