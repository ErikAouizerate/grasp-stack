# Arrays

A JavaScript array is an object with numeric keys: its length, its holes and the
reference matter as much as its content. The first question to ask in front of
any method is always: does it modify the array it receives?

## Mutate or copy

| Method | Modifies the array? | Returns |
|---|---|---|
| `push`, `pop` | yes | the new length, the removed item |
| `shift`, `unshift` | yes | the removed item, the new length |
| `splice` | yes | the removed items |
| `sort`, `reverse` | yes | the same array, not a copy |
| `slice`, `concat` | no | a new array |
| `map`, `filter`, `flat` | no | a new array |
| `toSorted`, `toReversed`, `with` | no | a new array |

```js
const a = [3, 1, 2];
const b = a.sort();          // b === a: same reference, a is [1, 2, 3]
const c = a.toSorted();      // c !== a: a sorted copy
const d = [...a].sort();     // another way to copy before sorting
```

`sort` and `reverse` modify in place **and** return the array itself: `a.sort()`
and `a` name the same reference. To keep the original, copy first with `[...a]`,
`a.slice()` or `a.toSorted()`.

## `splice` versus `slice`

```js
const xs = [1, 2, 3, 4];
xs.slice(1, 3)        // [2, 3] — a copy, xs is still [1, 2, 3, 4]
xs.splice(1, 2)       // [2, 3] — and xs is now [1, 4]
xs.splice(1, 0, 2, 3) // [] — insertion: nothing removed, xs is [1, 2, 3, 4] again
```

Both return items, and only one cuts the original array.
`splice(start, count, ...toInsert)`: the second argument is a count, not an end
position.

## Sort

```js
[3, 10, 2].sort()                    // [10, 2, 3] — string comparison
[3, 10, 2].sort((a, b) => a - b)     // [2, 3, 10] — numeric order
[3, 10, 2].toSorted((a, b) => a - b) // same, without touching the original
```

Without a comparator, `sort` converts every item to a string: `10` comes before
`2` because `'10' < '2'`. A comparator returns a negative, zero or positive
number; a boolean (`(a, b) => a > b`) gives a wrong but silent order.

## Find and test

| Call | On `[1, 2, 3]` | Note |
|---|---|---|
| `indexOf(2)` | `1` | `-1` if absent, compares with `===` |
| `includes(2)` | `true` | boolean |
| `find((x) => x > 1)` | `2` | the item, or `undefined` |
| `findIndex((x) => x > 1)` | `1` | the position, or `-1` |
| `filter((x) => x > 1)` | `[2, 3]` | always an array |

`find` returns an item or `undefined`, `filter` always returns an array: same
predicate, different contract. `NaN` cannot be found by `indexOf` (`===`
comparison), but `includes` finds it.

## Reduce

```js
[1, 2, 3].reduce((total, x) => total + x)      // 6 — the first item seeds it
[1, 2, 3].reduce((total, x) => total + x, 0)   // 6 — the initial value is explicit
[].reduce((total, x) => total + x)             // TypeError, no initial value
[].reduce((total, x) => total + x, 0)          // 0
```

Always pass the initial value when the array can be empty: without it, `reduce`
takes the first item as the accumulator and throws on `[]`.

## Sparse arrays

```js
const holes = new Array(3);          // length 3, no keys
Object.keys(holes)                   // []
holes.length                         // 3
holes.map(() => 1).join('-')         // '--' — map skips the holes
Array.from({ length: 3 }, () => 1)   // [1, 1, 1] — really fills them
new Array(3).fill(0)                 // [0, 0, 0] — fill fills the holes
new Array(3).fill({})                // the same reference three times
```

`new Array(n)` sets the length without creating any item. `map`, `forEach` and
`filter` skip holes; `fill` and `Array.from` fill them. `fill` with an object
copies the reference, not the object.

## Length and holes

```js
const xs = [1, 2, 3];
xs.length = 1        // [1] — truncates
xs.length = 3        // length 3, two holes, not undefined values
delete xs[0]         // a hole at the front, length unchanged
```

`length` is writable: lowering it cuts, raising it creates holes. `delete`
reindexes nothing and does not change the length.

## Flatten and join back

```js
[1, [2, [3]]].flat()             // [1, 2, [3]] — one level
[1, [2, [3]]].flat(Infinity)     // [1, 2, 3]
[1, [2]].concat([3, [4]])        // [1, [2], 3, [4]] — concat does not flatten
[1, 2].flatMap((x) => [x, x])    // [1, 1, 2, 2] — map then flat
```

`flat()` with no argument goes down one level, `concat` zero. For a full
flattening, `flat(Infinity)`.

## Read the last item

```js
const xs = [1, 2, 3];
xs.at(-1)       // 3
xs[-1]          // undefined — no negative index with brackets
xs.slice(-2)    // [2, 3] — a copy, not an item
xs[xs.length]   // undefined — one slot past the end
[].at(-1)       // undefined, no error
```
