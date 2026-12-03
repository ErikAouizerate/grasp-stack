import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Texte en hexadécimal', en: 'Text to hex' },
		signature: 'export function toHex(text) {',
		prompt: {
			fr: 'Renvoie les octets UTF-8 de `text` en hexadécimal minuscule, deux caractères par octet.',
			en: 'Return the UTF-8 bytes of `text` as lowercase hex, two characters per byte.'
		},
		examples: [
			["toHex('hi')", '"6869"'],
			["toHex('é')", '"c3a9"']
		],
		solution: "return Buffer.from(text, 'utf8').toString('hex');",
		hints: [
			{
				fr: 'Un caractère n’est pas un octet : la longueur de la chaîne ne dit pas combien de paires hexadécimales vont sortir.',
				en: 'A character is not a byte: the length of the string does not tell how many hex pairs come out.'
			},
			{
				fr: '`Buffer.from(text)` encode en UTF-8 par défaut, et `toString("hex")` écrit deux caractères par octet.',
				en: '`Buffer.from(text)` encodes as UTF-8 by default, and `toString("hex")` writes two characters per byte.'
			}
		],
		why: {
			fr: '`é` pèse 2 octets en UTF-8, donc `c3a9` : l’hexadécimal décrit des octets, jamais des caractères.',
			en: '`é` weighs 2 bytes in UTF-8, hence `c3a9`: hex describes bytes, never characters.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tranches d’octets', en: 'Byte slices' },
		signature: 'export function chunkHex(text, size) {',
		prompt: {
			fr: 'Découpe les octets UTF-8 de `text` en tranches de `size` octets et renvoie ces tranches en hexadécimal ; la dernière peut être plus courte.',
			en: 'Cut the UTF-8 bytes of `text` into slices of `size` bytes and return those slices as hex; the last one may be shorter.'
		},
		examples: [
			["chunkHex('abcdef', 2)", '["6162","6364","6566"]'],
			["chunkHex('éa', 1)", '["c3","a9","61"]']
		],
		solution: [
			"const buf = Buffer.from(text, 'utf8');",
			'const chunks = [];',
			'for (let index = 0; index < buf.length; index += size) {',
			'  chunks.push(buf.subarray(index, index + size).toString("hex"));',
			'}',
			'return chunks;'
		].join('\n'),
		hints: [
			{
				fr: 'Découper la chaîne par caractères place les coupures au mauvais endroit dès qu’un caractère pèse plusieurs octets.',
				en: 'Cutting the string by characters puts the boundaries in the wrong place as soon as one character weighs several bytes.'
			},
			{
				fr: '`buf.subarray(début, fin)` rend une vue sur la tranche, et `toString("hex")` l’écrit en hexadécimal.',
				en: '`buf.subarray(start, end)` returns a view over the slice, and `toString("hex")` writes it as hex.'
			}
		],
		why: {
			fr: '`é` pèse 2 octets : une tranche d’un octet coupe le caractère en deux, ce qui est permis en octets et impossible en caractères.',
			en: '`é` weighs 2 bytes: a one-byte slice cuts the character in two, which is allowed in bytes and impossible in characters.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'UTF-8 valide', en: 'Valid UTF-8' },
		signature: 'export function validUtf8(hex) {',
		prompt: {
			fr: 'Renvoie `true` si les octets désignés par `hex` forment une suite UTF-8 valide, `false` sinon.',
			en: 'Return `true` if the bytes named by `hex` form a valid UTF-8 sequence, `false` otherwise.'
		},
		examples: [
			["validUtf8('6869')", 'true'],
			["validUtf8('c3')", 'false']
		],
		solution: [
			'try {',
			`  new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(hex, 'hex'));`,
			'  return true;',
			'} catch {',
			'  return false;',
			'}'
		].join('\n'),
		hints: [
			{
				fr: '`toString()` remplacerait ce qu’il ne sait pas lire sans rien dire : il faut un décodeur qui refuse au lieu de réparer.',
				en: '`toString()` would replace what it cannot read without a word: you need a decoder that refuses instead of repairing.'
			},
			{
				fr: 'Le constructeur `TextDecoder` prend une option `{ fatal: true }` qui fait lever sur la première suite invalide.',
				en: 'The `TextDecoder` constructor takes a `{ fatal: true }` option that throws on the first invalid sequence.'
			}
		],
		why: {
			fr: '`fatal: true` fait lever le décodeur sur l’octet qui ne forme pas une suite, là où `toString()` rendrait `U+FFFD` en silence.',
			en: '`fatal: true` makes the decoder throw on the byte that forms no sequence, where `toString()` would return `U+FFFD` silently.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Morceaux d’un caractère', en: 'Pieces of a character' },
		signature: 'export function decodeFrames(frames) {',
		prompt: {
			fr: 'Décode `frames`, des `Buffer` qui portent un même texte UTF-8 coupé n’importe où, et renvoie le texte entier.',
			en: 'Decode `frames`, `Buffer`s carrying one UTF-8 text cut anywhere, and return the whole text.'
		},
		examples: [
			['decodeFrames([Buffer.from([0x68, 0xc3]), Buffer.from([0xa9, 0x21])])', '"hé!"'],
			['decodeFrames([])', '""']
		],
		solution: [
			'const decoder = new TextDecoder();',
			"let text = '';",
			'for (const frame of frames) text += decoder.decode(frame, { stream: true });',
			'return text + decoder.decode();'
		].join('\n'),
		hints: [
			{
				fr: 'Les coupures tombent au milieu d’un caractère : décoder chaque morceau pour lui-même perd celui qui chevauche la frontière.',
				en: 'The cuts fall in the middle of a character: decoding each piece on its own loses the one straddling the boundary.'
			},
			{
				fr: '`decoder.decode(frame, { stream: true })` garde les octets incomplets pour le morceau suivant, et un dernier `decode()` sans argument les vide.',
				en: '`decoder.decode(frame, { stream: true })` keeps incomplete bytes for the next piece, and a final `decode()` with no argument flushes them.'
			}
		],
		why: {
			fr: 'Le décodeur en flux met de côté l’octet incomplet au lieu de le remplacer : le caractère se recompose au chunk d’après, au lieu de finir en `U+FFFD`.',
			en: 'The streaming decoder sets the incomplete byte aside instead of replacing it: the character rebuilds on the next chunk instead of ending up as `U+FFFD`.'
		}
	})
];
