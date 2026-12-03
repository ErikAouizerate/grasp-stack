# Buffers

Un `Buffer` est une suite d’octets : une sous-classe de `Uint8Array` avec des
méthodes de lecture et d’écriture. Le texte entre et sort par un encodage
explicite, et c’est là que des caractères se perdent sans un mot.

## Octets contre texte

`buf.length` compte des octets, `'é'.length` compte des caractères : `é` pèse
2 octets en UTF-8, et une chaîne n’a pas de taille en octets avant d’être encodée.

| Appel | Ce qu’il lit | Copie |
|---|---|---|
| `Buffer.from('hi')` | UTF-8 par défaut | oui |
| `Buffer.from('6869', 'hex')` | deux caractères par octet | oui |
| `Buffer.from('aGk=', 'base64')` | base64, padding facultatif | oui |
| `Buffer.from([104, 105])` | valeurs ramenées modulo 256 | oui |
| `Buffer.from(buf)` | les octets d’un Buffer | oui |
| `Buffer.from(arrayBuffer)` | la mémoire telle quelle | non, une vue |

`Buffer.from([300])` rend un octet de valeur `44`, tronqué au poids faible.

## Allouer

```js
const zeroed = Buffer.alloc(4);        // 00 00 00 00
const raw = Buffer.allocUnsafe(4);     // contenu indéfini, à remplir avant lecture
const filled = Buffer.alloc(4, 0xff);  // ff ff ff ff
```

| Appel | Garantie de contenu |
|---|---|
| `Buffer.alloc(n)` | rempli de zéros |
| `Buffer.alloc(n, fill)` | rempli, mais un fill texte s’arrête net |
| `Buffer.allocUnsafe(n)` | aucune : la mémoire n’est pas nettoyée |

`Buffer.alloc(3, 'é')` rend `c3 a9 c3` : le remplissage coupe le caractère. Sous
`Buffer.poolSize >>> 1` octets (32 Kio), l’allocation vient d’un pool partagé : un
petit `Buffer.from` a donc un `buf.buffer.byteLength` de 65 536, plus grand que lui.

## Encodages

| Encodage | Dans le Buffer | À retenir |
|---|---|---|
| `utf8` (défaut) | 1 à 4 octets par caractère | le seul qui rende du texte lisible |
| `hex` | 2 caractères par octet | la lecture s’arrête au premier couple invalide |
| `base64` | 4 caractères pour 3 octets | `!`, espaces et padding sont ignorés |
| `base64url` | comme base64, `-` et `_` | ni `+`, ni `/`, ni `=` |
| `latin1` | 1 octet par caractère, tronqué | `é` devient `e9`, illisible en UTF-8 |
| `utf16le` | 2 octets par unité | uniquement pour un format imposé |

`Buffer.byteLength('é')` vaut 2, `Buffer.byteLength('é', 'latin1')` vaut 1.

## Lire et écrire du texte

```js
const buf = Buffer.alloc(3);
buf.write('éé');   // 2 : des octets écrits, pas des caractères
buf.toString();    // "é\0" — le second é n'a pas tenu
```

`write` ne coupe jamais un caractère : il écrit ce qui tient entier et rend le
nombre d’octets posés ; `toString(encoding, start, end)` borne la lecture.

## Sous-vues et copies

```js
const buf = Buffer.from('hello');
const view = buf.subarray(0, 2);   // une vue sur la même mémoire
const copy = Buffer.from(buf);     // une copie, mémoire neuve
view[0] = 0x48;
buf.toString();                    // "Hello" : la vue a écrit dans buf
```

`slice` est l’alias déprécié de `subarray`. `Buffer.concat(list)` copie et
calcule le total lui-même ; un `totalLength` plus court tronque le résultat.

## Décoder du texte venu en morceaux

Un flux coupe où il veut, y compris au milieu d’un caractère :

```js
const first = Buffer.from([0x68, 0xc3]);
const second = Buffer.from([0xa9]);
first.toString() + second.toString();   // "h" puis deux U+FFFD, pas "hé"
```

Un décodeur en flux garde l’octet incomplet pour le morceau suivant :

```js
import { StringDecoder } from 'node:string_decoder';
const decoder = new StringDecoder('utf8');
decoder.write(first) + decoder.write(second) + decoder.end();   // "hé"

const stream = new TextDecoder();
stream.decode(first, { stream: true }) + stream.decode(second) + stream.decode();  // "hé"
```

`new TextDecoder('utf-8', { fatal: true })` lève une `TypeError` sur une suite
invalide, là où `toString()` rend `U+FFFD` en silence.

## Nombres et ordre des octets

| Appel | Rend |
|---|---|
| `buf.readUInt8(i)` | `0` à `255`, `ERR_OUT_OF_RANGE` hors bornes |
| `buf.readInt8(i)` | `-128` à `127` : `0xff` donne `-1` |
| `buf.readUInt16BE(i)` | 2 octets, du poids fort au poids faible |
| `buf.readUInt16LE(i)` | 2 octets dans l’autre sens |
| `buf.writeUInt32BE(v, i)` | écrit 4 octets, lève si `v` ne tient pas |

Sur `01 02`, `readUInt16BE(0)` rend `258` et `readUInt16LE(0)` rend `513` ;
`b[9]` rend `undefined` là où `readUInt8(9)` lève.

## Ce que le Buffer n’est pas

`console.log(buf)` affiche `<Buffer 68 69>`, `JSON.stringify(buf)` rend
`{"type":"Buffer","data":[104,105]}` : un Buffer sérialisé est un tableau
d’octets, pas du texte. `new TextEncoder().encode('hi')` rend un `Uint8Array` —
`Buffer.isBuffer` dit `false`, son `toString()` rend `"104,105"`.
