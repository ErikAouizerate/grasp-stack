# Values and coercion

JavaScript converts before it compares. What the engine does between the two
operands decides the result — not what the variable names suggest.

## The types, as `typeof` sees them

| Type | Example | `typeof` | Truthy |
|---|---|---|---|
| `undefined` | `undefined`, an undeclared variable (`typeof` only) | `'undefined'` | no |
| `null` | `null` | `'object'` | no |
| `boolean` | `true`, `false` | `'boolean'` | — |
| `number` | `42`, `-0`, `NaN`, `Infinity` | `'number'` | yes, except `0`, `-0`, `NaN` |
| `bigint` | `42n` | `'bigint'` | yes, except `0n` |
| `string` | `'abc'`, `''` | `'string'` | yes, except `''` |
| `symbol` | `Symbol('x')` | `'symbol'` | yes |
| `object` | `{}`, `[]`, `new Date()` | `'object'` | yes |
| `function` | `() => {}`, `class A {}` | `'function'` | yes |

`typeof null` is `'object'`: a 1995 bug kept for compatibility. To test for
`null`, compare: `value === null`.

The eight falsy values, worth knowing by heart: `false`, `0`, `-0`, `0n`, `''`,
`null`, `undefined`, `NaN`. Everything else is truthy, including `'0'`,
`'false'`, `[]` and `{}`.

## `==`: the conversion table

`==` compares values, `===` compares values **and** types. The coercion `==`
applies follows precise rules, not chance:

| Expression | Result | Why |
|---|---|---|
| `'5' == 5` | `true` | the string becomes a number |
| `'' == 0` | `true` | `''` → `0` |
| `null == undefined` | `true` | the only loose-equality pair with no conversion |
| `null == 0` | `false` | `null` only converts with `undefined` |
| `undefined == 0` | `false` | same |
| `'0' == false` | `true` | `false` → `0`, `'0'` → `0` |
| `[] == false` | `true` | `[]` → `''` → `0` |
| `[0] == false` | `true` | `[0]` → `'0'` → `0` |
| `[1, 2] == 1` | `false` | `[1, 2]` → `'1,2'` → `NaN` |
| `NaN == NaN` | `false` | NaN equals nothing, not even itself |
| `'10' < '9'` | `true` | two strings: character by character |
| `'10' < 9` | `false` | one number: numeric comparison |

One rule is enough in production code: `===` and `!==` everywhere. The only
readable exception is `value == null`, which covers `null` and `undefined` in a
single comparison — provided you write it on purpose.

## `+`: concatenates as soon as a string is involved

| Expression | Result |
|---|---|
| `'11' + 1` | `'111'` |
| `1 + '11'` | `'111'` |
| `'11' - 1` | `10` |
| `'11' * 2` | `22` |
| `1 + 2 + '3'` | `'33'` |
| `'1' + 2 + 3` | `'123'` |
| `[] + {}` | `'[object Object]'` |
| `({}) + []` | `'[object Object]'` |
| `[1] + [2]` | `'12'` |

`+` adds two numbers and concatenates as soon as one operand is a string (or an
object, which becomes one). `-`, `*` and `/` only exist for numbers: they convert
before computing.

## Explicit conversions

```js
Number('')          // 0
Number(' ')         // 0
Number('12px')      // NaN  — Number is strict
Number(null)        // 0
Number(undefined)   // NaN
Number(true)        // 1
Number([])          // 0
Number([5])         // 5
Number([1, 2])      // NaN  — '1,2'
+'42'               // 42   — unary plus is the Number shortcut

parseInt('12px', 10)   // 12   — reads a prefix, stops at the first invalid character
parseInt('0x10', 10)   // 0    — radix 10 ignores the hexadecimal prefix
parseInt('0x10')       // 16   — without a radix, the prefix is interpreted
parseFloat('3.9px')    // 3.9
Number.parseInt === parseInt // true, it is the same call
```

`Number` converts, `parseInt` reads: the first refuses anything that is not a
number, the second takes what it can. Always pass radix 10 to `parseInt`,
otherwise `'0x10'` is 16 and `'08'` depends on the engine.

## Floats and rounding

```js
0.1 + 0.2                 // 0.30000000000000004
0.1 + 0.2 === 0.3         // false
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON  // true, the correct comparison
(0.1 + 0.2).toFixed(2)    // '0.30' — a string, not a number
1 / 3                     // 0.3333333333333333
Number.MAX_SAFE_INTEGER   // 9007199254740991
9007199254740992 + 1      // 9007199254740992 — past that, integers are lost
```

| Call | Result |
|---|---|
| `Math.round(2.5)` | `3` — halves go up |
| `Math.round(-2.5)` | `-2` — toward +Infinity, not to the even value |
| `Math.floor(-2.5)` | `-3` |
| `Math.ceil(-2.5)` | `-2` |
| `Math.trunc(-2.5)` | `-2` — toward zero |
| `Math.max()` | `-Infinity` |
| `Math.min()` | `Infinity` |
| `-0 === 0` | `true`, but `Object.is(-0, 0)` is `false` |
| `1 / -0` | `-Infinity` |

## `NaN` and the equality that surprises

```js
NaN === NaN            // false
Number.isNaN(NaN)      // true  — no conversion
isNaN('abc')           // true  — converts first: 'abc' → NaN
Number.isNaN('abc')    // false — 'abc' is not NaN
Object.is(NaN, NaN)    // true  — the only difference with ===
Object.is(-0, 0)       // false
Object.is('5', 5)      // false
```

`Object.is` handles the two cases `===` cannot tell apart: `NaN` and negative
zero. Everywhere else, `===` remains the rule.
