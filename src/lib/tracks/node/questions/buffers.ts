import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que vaut `Buffer.from("ff", "hex").length` ?',
			en: 'What is `Buffer.from("ff", "hex").length`?'
		},
		[
			'1',
			'2',
			'0',
			{
				fr: 'Une `ERR_INVALID_ARG_VALUE` : `"ff"` n’est pas un octet',
				en: 'An `ERR_INVALID_ARG_VALUE`: `"ff"` is not a byte'
			}
		],
		0,
		{
			fr: 'Le second argument est un encodage de lecture : `"hex"` lit deux caractères par octet, sans lui la chaîne est du texte UTF-8 et pèse 2 octets.',
			en: 'The second argument is the input encoding: `"hex"` reads two characters per byte, without it the string is UTF-8 text and weighs 2 bytes.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `"" + Buffer.from("hi")` ?',
			en: 'What is `"" + Buffer.from("hi")`?'
		},
		['"hi"', '"<Buffer 68 69>"', '"104,105"', '"6869"'],
		0,
		{
			fr: 'Une concaténation appelle `toString()`, qui décode en UTF-8 par défaut : le Buffer se comporte en texte, il ne s’affiche pas en octets.',
			en: 'A concatenation calls `toString()`, which decodes as UTF-8 by default: the Buffer behaves as text, it does not print as bytes.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`Buffer.alloc(3)` et `Buffer.allocUnsafe(3)` : laquelle est garantie à zéro ?',
			en: '`Buffer.alloc(3)` and `Buffer.allocUnsafe(3)`: which one is guaranteed zeroed?'
		},
		[
			{
				fr: '`alloc` remplit de zéros ; `allocUnsafe` rend la mémoire telle qu’elle était',
				en: '`alloc` fills with zeros; `allocUnsafe` hands back the memory as it was'
			},
			{ fr: 'Les deux : le pool est remis à zéro entre deux allocations', en: 'Both: the pool is zeroed between two allocations' },
			{ fr: '`allocUnsafe`, qui réserve la zone propre', en: '`allocUnsafe`, which reserves the clean region' },
			{ fr: 'Aucune : il faut `fill(0)` dans les deux cas', en: 'Neither: both need `fill(0)`' }
		],
		0,
		{
			fr: '`allocUnsafe` saute le remplissage pour aller plus vite : son contenu est indéfini, et c’est ce qui en fait une fuite de mémoire si on l’envoie tel quel.',
			en: '`allocUnsafe` skips the fill to go faster: its content is undefined, which is what makes it a memory leak when sent as is.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que valent `Buffer.alloc(2) instanceof Uint8Array` et `Buffer.isBuffer(new Uint8Array(2))` ?',
			en: 'What are `Buffer.alloc(2) instanceof Uint8Array` and `Buffer.isBuffer(new Uint8Array(2))`?'
		},
		[
			{ fr: '`true` puis `false`', en: '`true` then `false`' },
			{ fr: '`false` puis `true`', en: '`false` then `true`' },
			{ fr: '`true` puis `true`', en: '`true` then `true`' },
			{ fr: '`false` puis `false`', en: '`false` then `false`' }
		],
		0,
		{
			fr: '`Buffer` hérite de `Uint8Array`, l’inverse est faux : d’où `Buffer.isBuffer` pour distinguer les deux quand une bibliothèque rend l’un ou l’autre.',
			en: '`Buffer` extends `Uint8Array`, the reverse is false: hence `Buffer.isBuffer` to tell them apart when a library returns either.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `Buffer.from([300])` ?',
			en: 'What is `Buffer.from([300])`?'
		},
		[
			{ fr: 'Un octet de valeur `44` : la valeur est ramenée modulo 256', en: 'One byte of value `44`: the value is taken modulo 256' },
			{ fr: 'Une `ERR_OUT_OF_RANGE` : 300 ne tient pas sur un octet', en: 'An `ERR_OUT_OF_RANGE`: 300 does not fit in one byte' },
			{ fr: 'Deux octets, `2` puis `44`', en: 'Two bytes, `2` then `44`' },
			{ fr: 'Un octet de valeur `255`, écrêté', en: 'One byte of value `255`, clamped' }
		],
		0,
		{
			fr: 'Les valeurs d’un tableau sont tronquées à leur octet de poids faible (`300 & 255`), alors qu’un entier hors bornes passé à `writeUInt8` lève : la source du nombre décide.',
			en: 'Array values are truncated to their low byte (`300 & 255`), where an out-of-range integer given to `writeUInt8` throws: where the number comes from decides.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `buf.toString()` à la fin ?\n\n```js\nconst buf = Buffer.from("hello");\nconst head = buf.subarray(0, 2);\nhead[0] = 0x48; // "H"\n```',
			en: 'What is `buf.toString()` at the end?\n\n```js\nconst buf = Buffer.from("hello");\nconst head = buf.subarray(0, 2);\nhead[0] = 0x48; // "H"\n```'
		},
		['"Hello"', '"hello"', '"He"', { fr: 'Rien : `head[0] = 0x48` lève, une vue ne s’écrit pas', en: 'Nothing: `head[0] = 0x48` throws, a view is not writable' }],
		0,
		{
			fr: '`subarray` rend une vue sur la même mémoire, sans copie : écrire dans la vue change le Buffer d’origine, là où un `Buffer.from(buf)` l’aurait isolé.',
			en: '`subarray` returns a view over the same memory, no copy: writing into the view changes the parent Buffer, where `Buffer.from(buf)` would have isolated it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `Buffer.from("aGk!", "base64").toString()` ?',
			en: 'What does `Buffer.from("aGk!", "base64").toString()` return?'
		},
		[
			'"hi"',
			{
				fr: 'Une `ERR_INVALID_ARG_VALUE` : `!` n’est pas dans l’alphabet base64',
				en: 'An `ERR_INVALID_ARG_VALUE`: `!` is not in the base64 alphabet'
			},
			'""',
			'"aGk!"'
		],
		0,
		{
			fr: 'Le décodeur base64 jette ce qui n’est pas de son alphabet, padding et espaces compris, sans erreur : une entrée tronquée rend un Buffer plus court, pas une exception.',
			en: 'The base64 decoder drops whatever is not in its alphabet, padding and spaces included, without an error: a truncated input returns a shorter Buffer, not an exception.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `Buffer.alloc(3).write("éé")` ?',
			en: 'What does `Buffer.alloc(3).write("éé")` return?'
		},
		['2', '4', '3', '1'],
		0,
		{
			fr: '`write` rend un nombre d’octets et refuse de couper un caractère : les 2 octets du premier `é` entrent, il n’en reste qu’un pour le second.',
			en: '`write` returns a byte count and refuses to split a character: the first `é` takes 2 bytes in, leaving only one for the second.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `Buffer.from([0xc3]).toString()` ?',
			en: 'What does `Buffer.from([0xc3]).toString()` return?'
		},
		[
			{ fr: 'Un caractère de remplacement `U+FFFD`, sans erreur', en: 'One replacement character `U+FFFD`, no error' },
			{ fr: 'Une `TypeError`: la suite UTF-8 est invalide', en: 'A `TypeError`: the UTF-8 sequence is invalid' },
			{ fr: 'Une chaîne vide', en: 'An empty string' },
			{ fr: 'Le texte `"c3"`, l’octet en hexadécimal', en: 'The text `"c3"`, the byte in hex' }
		],
		0,
		{
			fr: 'Un octet seul ne forme pas une suite UTF-8 : `toString()` remplace ce qu’il ne sait pas lire au lieu de lever, et la perte passe donc inaperçue.',
			en: 'One byte alone does not form a UTF-8 sequence: `toString()` replaces what it cannot read instead of throwing, so the loss goes unnoticed.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`console.log(buf)` affiche `<Buffer 68 69>`. Que rend `JSON.stringify(Buffer.from("hi"))` ?',
			en: '`console.log(buf)` prints `<Buffer 68 69>`. What does `JSON.stringify(Buffer.from("hi"))` return?'
		},
		['{"type":"Buffer","data":[104,105]}', '"hi"', '"6869"', '{}'],
		0,
		{
			fr: 'JSON ne connaît pas `Buffer` : son `toJSON` publie un objet `{ type, data }`, d’où les payloads qui partent en tableau d’octets au lieu du texte attendu.',
			en: 'JSON does not know `Buffer`: its `toJSON` publishes a `{ type, data }` object, hence payloads that leave as a byte array instead of the expected text.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un flux coupe `"hé"` en deux chunks. Que contient la concaténation ?\n\n```js\nconst first = Buffer.from([0x68, 0xc3]);\nconst second = Buffer.from([0xa9]);\nfirst.toString() + second.toString();\n```',
			en: 'A stream cuts `"hé"` into two chunks. What does the concatenation hold?\n\n```js\nconst first = Buffer.from([0x68, 0xc3]);\nconst second = Buffer.from([0xa9]);\nfirst.toString() + second.toString();\n```'
		},
		[
			{ fr: '3 caractères : `"h"` puis deux caractères de remplacement', en: '3 characters: `"h"` then two replacement characters' },
			{ fr: '2 caractères : `"hé"`', en: '2 characters: `"hé"`' },
			{ fr: '3 caractères : `"h"`, `"é"` et un caractère de remplacement', en: '3 characters: `"h"`, `"é"` and one replacement character' },
			{ fr: '4 caractères : chaque moitié en rend deux', en: '4 characters: each half returns two' }
		],
		0,
		{
			fr: 'Une suite UTF-8 peut être coupée n’importe où, et chaque moitié décodée seule est invalide : `StringDecoder`, ou `TextDecoder` avec `{ stream: true }`, garde l’octet en attente d’un chunk à l’autre.',
			en: 'A UTF-8 sequence can be cut anywhere, and each half decoded alone is invalid: `StringDecoder`, or `TextDecoder` with `{ stream: true }`, keeps the pending byte from one chunk to the next.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `buf.toString()` à la fin ?\n\n```js\nconst bytes = new Uint8Array([104, 105]);\nconst buf = Buffer.from(bytes.buffer);\nbytes[0] = 72;\n```',
			en: 'What is `buf.toString()` at the end?\n\n```js\nconst bytes = new Uint8Array([104, 105]);\nconst buf = Buffer.from(bytes.buffer);\nbytes[0] = 72;\n```'
		},
		[
			'"Hi"',
			'"hi"',
			{
				fr: 'Une `ERR_INVALID_ARG_TYPE` : `Buffer.from` veut un tableau de nombres',
				en: 'An `ERR_INVALID_ARG_TYPE`: `Buffer.from` wants an array of numbers'
			},
			{ fr: 'Une `TypeError` : un `ArrayBuffer` n’est pas un `Buffer`', en: 'A `TypeError`: an `ArrayBuffer` is not a `Buffer`' }
		],
		0,
		{
			fr: '`Buffer.from(arrayBuffer)` construit une vue sur la mémoire telle quelle, sans copie, là où `Buffer.from(buffer)` copie les octets : le type de l’argument décide.',
			en: '`Buffer.from(arrayBuffer)` builds a view over the memory as is, no copy, where `Buffer.from(buffer)` copies the bytes: the argument type decides.'
		},
		{ mono: true }
	)
];
