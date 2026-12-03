# Strings, runes, bytes

A Go string is an **immutable** sequence of bytes, almost always UTF-8.
`len` counts bytes, `range` decodes runes: everything else in this theme follows
from that one sentence.

## Three types for one character

| Type | Defined as | What it is | Zero value |
|---|---|---|---|
| `byte` | `uint8` | a raw byte, prints as a number | `0` |
| `rune` | `int32` | a Unicode code point, prints as a number | `0` |
| `string` | a `{pointer, length}` header | immutable, read-only bytes | `""` |

```go
var b byte = 'a'   // 97
var r rune = 'é'   // 233
'é'                // rune literal  (single quotes)
"é"                // string: two bytes in UTF-8
`é`                // raw string, no escaping
fmt.Println('é')   // 233 — a rune prints as a number
fmt.Printf("%c", 'é') // é — %c for the character
```

A string is not a `[]rune`: `[]rune(s)` copies and decodes, `string(runes)`
encodes and copies back. Neither is free.

## `len` counts bytes

| Expression | Result | Why |
|---|---|---|
| `len("héllo")` | `6` | `é` takes two bytes in UTF-8 |
| `utf8.RuneCountInString("héllo")` | `5` | number of decoded runes |
| `len([]rune("héllo"))` | `5` | decode, then count |
| `"héllo"[0]` | `104` | indexing yields a `byte`, printed as a number |
| `"héllo"[1]` | `195` | first of the two bytes of `é` |
| `"héllo"[1:3]` | `"é"` | two bytes, one character: the cut lands right |
| `"héllo"[:3]` | `"hé"` | three bytes are not three characters |
| `utf8.ValidString("héllo"[1:2])` | `false` | one lone byte is not a character |
| `strings.Index("héllo", "l")` | `3` | the index it returns is in bytes too |
| `utf8.RuneLen('é')` | `2` | UTF-8 size of one code point |

Searching for a substring gives a byte index: `s[strings.Index(s, "l"):]` stays
safe, but cutting at `i+1` in the middle of a rune does not.

## `range` decodes, the index stays in bytes

```go
for i, r := range "héllo" {
    fmt.Println(i, r)
}
// 0 104
// 1 233
// 3 108
// 4 108
// 5 111
```

`i` jumps from 1 to 3: `é` occupies bytes 1 and 2. A
`for i := 0; i < len(s); i++` moves one **byte** per turn and gives `195` then
`169` for a single character. An invalid byte does not make `range` fail: it
yields `U+FFFD` (`utf8.RuneError`, 65533) and keeps going.

```go
for _, r := range "\xc3" { fmt.Println(r) } // 65533
```

## Immutability

```go
s := "abc"
s[0] = 'z'   // compile error: cannot assign to s[0]
s += "!"     // OK, but it is a new string stored in s
t := s       // copy of the header: t and s are two distinct strings
```

| Conversion | Effect | Remark |
|---|---|---|
| `[]byte(s)` | copies the bytes | changing the slice leaves `s` alone |
| `string(b)` | copies into a string | does not share the array |
| `[]rune(s)` | decoded copy | one slot per character |
| `string(rs)` | encodes in UTF-8 | length in bytes, not in runes |
| `string(42)` | `"*"` | a code point, not digits |

To change a string, write into a `[]byte` or a `[]rune`, then convert back: the
original string is never touched. Two slices of a string, on the other hand,
share the same bytes: `a := s[:2]` keeps `s` alive in memory.

## Concatenating

| Form | Cost | Use it when |
|---|---|---|
| `a + b` | allocates and copies both | two or three pieces, once |
| `s += x` in a loop | copies everything every turn, O(n²) | never in a loop |
| `strings.Builder` | one buffer, no copying | a loop, unknown size |
| `strings.Join(xs, sep)` | one allocation | the slice is already there |
| `fmt.Sprintf` | reflection and `any` | readable text, not a hot loop |

```go
var b strings.Builder
b.WriteString("hé")
b.WriteRune('l')
b.WriteByte('l')
b.WriteString("o")
fmt.Println(b.String()) // héllo
fmt.Println(b.Len())    // 6 — bytes, not runes
```

The zero value of a `strings.Builder` is usable: no `strings.NewBuilder`
needed. Two traps:

- `Len()` counts bytes;
- copying a `Builder` **after** a write breaks its internal pointer: the first
  write to the copy panics (`strings: illegal use of non-zero Builder copied by
  value`). Pass it by pointer, never by value.

`Reset()` empties the buffer so it can be reused; `String()` returns the string
without copying the buffer.

## Slicing, trimming, searching

| Expression | Result | Why |
|---|---|---|
| `strings.TrimPrefix("go-go", "go-")` | `"go"` | the prefix goes once, at the head only |
| `strings.TrimSuffix("a-b-", "-")` | `"a-b"` | same rule, at the end |
| `strings.Trim("go-go", "go-")` | `""` | a **cutset** of characters, at both ends |
| `strings.TrimSpace("\u00a0a\u00a0")` | `"a"` | Unicode spaces, not only `" "` |
| `strings.Split("a,,b", ",")` | 3 fields | empty fields are kept |
| `strings.Split("", ",")` | 1 empty field | never 0 |
| `strings.Fields("  a  b ")` | 2 fields | splits on consecutive spaces |
| `strings.Replace("a-b-c", "-", "+", 1)` | `"a+b-c"` | the fourth argument is mandatory |
| `strings.Repeat("ab", 2)` | `"abab"` | panics on a negative count |
| `strings.ToUpper("héllo")` | `"HÉLLO"` | Unicode, not ASCII |
| `strings.ToUpper("straße")` | `"STRAßE"` | one rune stays one rune: no `ß` → `SS` |
| `strings.Contains("héllo", "ll")` | `true` | byte comparison, no normalisation |

`TrimPrefix` on a string that does not start with the prefix returns it
unchanged, with no error: it is a safe operation, not a cut.

## `strconv`: numbers and text

| Expression | Result | Remark |
|---|---|---|
| `strconv.Itoa(42)` | `"42"` | the int → digits conversion |
| `string(42)` | `"*"` | a code point, never digits |
| `fmt.Sprint(42)` | `"42"` | goes through `any`, heavier |
| `strconv.Atoi("007")` | `7`, no error | leading zeros are accepted |
| `strconv.Atoi(" 7")` | `0` and an error | no space, no glued sign, no prefix |
| `strconv.Atoi("0x10")` | `0` and an error | `Atoi` is base 10 only |
| `strconv.ParseInt("0x10", 0, 64)` | `16` | base `0`: the prefix decides |
| `strconv.FormatInt(255, 16)` | `"ff"` | base of your choice, hex digits |

On failure the `strconv` functions return the zero value **and** an error: they
never fix the input. `fmt.Println(n, err != nil)` on `Atoi(" 7")` prints
`0 true`.
