# Strings

A JavaScript string is an **immutable** sequence of UTF-16 code units. Every
method that "modifies" a string actually returns a new one: the assignment is
what decides what you keep.

## Read a character

| Notation | `'abcdef'` | Note |
|---|---|---|
| `s[1]` | `'b'` | brackets: an existing key only |
| `s.charAt(1)` | `'b'` | returns `''` out of range |
| `s.slice(1, 3)` | `'bc'` | end excluded, negative indexes accepted |
| `s.substring(1, 3)` | `'bc'` | never negative, swaps the bounds |

`slice` and `substring` look alike and do not behave alike: `slice` accepts
negative indexes, `substring` clamps them to 0 and swaps the bounds when the
order is reversed.

## UTF-16 units, not characters

```js
'👍'.length            // 2 — two UTF-16 units
'👍'.split('').length  // 2 — split by unit, the character is cut in half
[...'👍'].length       // 1 — the iterator works by code point
[...'a👍'].reverse().join('')       // '👍a' — the order stays correct
'a👍'.split('').reverse().join('')  // '\udc4d\ud83da' — broken
```

As soon as a string can hold composed accents or emoji, iterate with `[...s]`,
and only split with `split('')` on ASCII.

## Immutable: assign the result

```js
let s = 'abc';
s.toUpperCase();       // 'ABC' — thrown away, s is still 'abc'
s = s.toUpperCase();   // 'ABC'

const t = 'abc';
t[0] = 'x';            // ignored in sloppy mode, TypeError in strict mode
```

A string never changes in place: every method returns a new string, and
`s[0] = 'x'` writes nothing at all.

## Search

| Call | Result | Type |
|---|---|---|
| `'abcdef'.indexOf('cd')` | `2` | position, `-1` if absent |
| `'abcabc'.lastIndexOf('b')` | `4` | last position |
| `'abcdef'.includes('cd')` | `true` | boolean |
| `'abcdef'.startsWith('abc')` | `true` | boolean |

`indexOf` gives you the position, `includes` only the true/false answer.

## Replace

```js
'a-b-c'.replace('-', '+')       // 'a+b-c' — one occurrence only
'a-b-c'.replaceAll('-', '+')    // 'a+b+c'
'a-b-c'.replace(/-/g, '+')      // 'a+b+c' — the old global way
```

A string pattern replaces the first occurrence only; `replaceAll` (or a regex
with `g`) handles every other one. The replacement can also be a function:
`'a1b22'.replace(/\d+/g, (n) => String(Number(n) * 2))`.

## `split` and `join`

```js
'a,b,c'.split(',')        // ['a', 'b', 'c']
'a,b,c'.split(',', 2)     // ['a', 'b'] — a limit, not the rest
'abc'.split('')           // ['a', 'b', 'c']
'a  b'.split(/\s+/)       // ['a', 'b']
['a', 'b'].join('-')      // 'a-b'
```

`split` and `join` are inverses, and `join` converts every item to a string:
that is the same conversion as `String([1, 2])`, which is `'1,2'`.

## Case, spaces, padding

```js
'  a b  '.trim()        // 'a b'
'  a b  '.trimStart()   // 'a b  '
'ab'.repeat(3)          // 'ababab'
'7'.padStart(3, '0')    // '007'
'7'.padEnd(3, '.')      // '7..'
```

`padStart` pads on the left up to the requested length, `padEnd` on the right:
neither ever truncates a string longer than the target.

## Compare and sort

```js
'a' < 'b'            // true
'a' < 'B'            // false — 'B' is 66, 'a' is 97
'abc'.localeCompare('abd')  // -1 — a number, not a boolean
```

Two strings compare unit by unit, not in human alphabetical order: to ignore
case or accents, use `['b', 'A'].sort((x, y) => x.localeCompare(y))`.

## Numbers to strings

| Call | Result | Note |
|---|---|---|
| `String(1e21)` | `'1e+21'` | exponent notation from there on |
| `String(0.000001)` | `'0.000001'` | still decimal |
| `String(0.0000001)` | `'1e-7'` | same for very small numbers |
| `(1.005).toFixed(2)` | `'1.00'` | rounds the binary float |
| `Number(' 42 ')` | `42` | spaces are ignored |

`toFixed` returns a string: it is for display, not for computing, and the float
stored is not always the one you wrote.

## Templates

```js
`${[1, 2]}`        // '1,2'
`${null}`          // 'null'
`${undefined}`     // 'undefined'
```

A template converts every interpolation to a string: objects give
`'[object Object]'`, arrays go through `join(',')`.
