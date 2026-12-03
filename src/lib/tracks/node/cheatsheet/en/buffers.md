# Buffers

A `Buffer` is a run of bytes: a subclass of `Uint8Array` with read and write
methods on top. Text goes in and out through an explicit encoding, and that is
where characters get lost without a word.

## Bytes versus text

`buf.length` counts bytes, `'é'.length` counts characters: `é` weighs 2 bytes in
UTF-8, and a string has no size in bytes until it has been encoded.

| Call | What it reads | Copy |
|---|---|---|
| `Buffer.from('hi')` | UTF-8 by default | yes |
| `Buffer.from('6869', 'hex')` | two characters per byte | yes |
| `Buffer.from('aGk=', 'base64')` | base64, padding optional | yes |
| `Buffer.from([104, 105])` | values taken modulo 256 | yes |
| `Buffer.from(buf)` | the bytes of a Buffer | yes |
| `Buffer.from(arrayBuffer)` | the memory as is | no, a view |

`Buffer.from([300])` returns one byte of value `44`, truncated to its low byte.

## Allocating

```js
const zeroed = Buffer.alloc(4);        // 00 00 00 00
const raw = Buffer.allocUnsafe(4);     // undefined content, fill it before reading
const filled = Buffer.alloc(4, 0xff);  // ff ff ff ff
```

| Call | Content guarantee |
|---|---|
| `Buffer.alloc(n)` | filled with zeros |
| `Buffer.alloc(n, fill)` | filled, but a text fill stops short |
| `Buffer.allocUnsafe(n)` | none: the memory is not cleaned |

`Buffer.alloc(3, 'é')` returns `c3 a9 c3`: the fill cuts the character in two.
Below `Buffer.poolSize >>> 1` bytes (32 KiB) the allocation comes from a shared
pool, so a small `Buffer.from` has a `buf.buffer.byteLength` of 65 536.

## Encodings

| Encoding | In the Buffer | Worth knowing |
|---|---|---|
| `utf8` (default) | 1 to 4 bytes per character | the only one that yields readable text |
| `hex` | 2 characters per byte | reading stops at the first invalid pair |
| `base64` | 4 characters for 3 bytes | `!`, spaces and padding are ignored |
| `base64url` | like base64, `-` and `_` | no `+`, no `/`, no `=` |
| `latin1` | 1 byte per character, truncated | `é` becomes `e9`, unreadable as UTF-8 |
| `utf16le` | 2 bytes per unit | only for a format imposed on you |

`Buffer.byteLength('é')` is 2, `Buffer.byteLength('é', 'latin1')` is 1.

## Reading and writing text

```js
const buf = Buffer.alloc(3);
buf.write('éé');   // 2: bytes written, not characters
buf.toString();    // "é\0" — the second é did not fit
```

`write` never splits a character: it writes what fits whole and returns the
number of bytes placed; `toString(encoding, start, end)` bounds the read.

## Views and copies

```js
const buf = Buffer.from('hello');
const view = buf.subarray(0, 2);   // a view over the same memory
const copy = Buffer.from(buf);     // a copy, fresh memory
view[0] = 0x48;
buf.toString();                    // "Hello": the view wrote into buf
```

`slice` is the deprecated alias of `subarray`. `Buffer.concat(list)` copies and
computes the total itself; a shorter `totalLength` truncates the result.

## Decoding text that arrives in pieces

A stream cuts wherever it likes, including in the middle of a character:

```js
const first = Buffer.from([0x68, 0xc3]);
const second = Buffer.from([0xa9]);
first.toString() + second.toString();   // "h" then two U+FFFD, not "hé"
```

A streaming decoder keeps the incomplete byte for the next piece:

```js
import { StringDecoder } from 'node:string_decoder';
const decoder = new StringDecoder('utf8');
decoder.write(first) + decoder.write(second) + decoder.end();   // "hé"

const stream = new TextDecoder();
stream.decode(first, { stream: true }) + stream.decode(second) + stream.decode();  // "hé"
```

`new TextDecoder('utf-8', { fatal: true })` throws a `TypeError` on an invalid
sequence, where `toString()` returns `U+FFFD` silently.

## Numbers and byte order

| Call | Returns |
|---|---|
| `buf.readUInt8(i)` | `0` to `255`, `ERR_OUT_OF_RANGE` out of bounds |
| `buf.readInt8(i)` | `-128` to `127`: `0xff` gives `-1` |
| `buf.readUInt16BE(i)` | 2 bytes, most significant first |
| `buf.readUInt16LE(i)` | 2 bytes the other way round |
| `buf.writeUInt32BE(v, i)` | writes 4 bytes, throws when `v` does not fit |

On `01 02`, `readUInt16BE(0)` returns `258` and `readUInt16LE(0)` returns `513`;
`b[9]` returns `undefined` where `readUInt8(9)` throws.

## What a Buffer is not

`console.log(buf)` prints `<Buffer 68 69>`, `JSON.stringify(buf)` returns
`{"type":"Buffer","data":[104,105]}`: a serialised Buffer is an array of bytes,
not text. `new TextEncoder().encode('hi')` returns a `Uint8Array` —
`Buffer.isBuffer` says `false`, and its `toString()` returns `"104,105"`.
