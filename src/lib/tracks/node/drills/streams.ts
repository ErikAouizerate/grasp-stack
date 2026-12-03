import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Concaténer un flux', en: 'Concatenate a stream' },
		signature: 'export async function collect(source) {',
		setup: ["import { Readable } from 'node:stream';"],
		prompt: {
			fr: 'Renvoie le texte formé par tous les chunks du flux `source`, mis bout à bout.',
			en: 'Return the text made of every chunk of the stream `source`, joined end to end.'
		},
		examples: [
			["await collect(Readable.from(['ab', 'cd']))", '"abcd"'],
			['await collect(Readable.from([]))', '""']
		],
		solution: [
			'let text = "";',
			'for await (const chunk of source) text += chunk;',
			'return text;'
		].join('\n'),
		hints: [
			{
				fr: 'Un flux ne donne pas son contenu d’un coup : il faut attendre chaque chunk, dans l’ordre, jusqu’à la fin.',
				en: 'A stream does not hand over its content at once: every chunk has to be awaited, in order, until the end.'
			},
			{
				fr: 'Un `Readable` est un itérable asynchrone : `for await (const chunk of source)` le consomme et s’arrête seul.',
				en: 'A `Readable` is an async iterable: `for await (const chunk of source)` consumes it and stops on its own.'
			}
		],
		why: {
			fr: 'La boucle rend la main à chaque chunk au lieu d’écouter `data` et `end` à la main, et elle se termine quand le flux se ferme.',
			en: 'The loop yields on every chunk instead of listening to `data` and `end` by hand, and it ends when the stream closes.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Étiqueter au passage', en: 'Tag on the way through' },
		signature: 'export async function tag(chunks) {',
		setup: [
			"import { Readable, Transform, Writable } from 'node:stream';",
			"import { pipeline } from 'node:stream/promises';"
		],
		prompt: {
			fr: 'Fais passer les `chunks` dans une chaîne `Readable → Transform → Writable` : le transform préfixe chaque chunk par son rang (`0:a`, `1:b`…), et la fonction renvoie les chunks arrivés à l’écriture finale.',
			en: 'Push the `chunks` through a `Readable → Transform → Writable` chain: the transform prefixes each chunk with its rank (`0:a`, `1:b`…), and the function returns the chunks that reached the destination.'
		},
		examples: [
			["await tag(['a', 'b'])", '["0:a","1:b"]'],
			['await tag([])', '[]']
		],
		solution: [
			'const seen = [];',
			'let index = 0;',
			'const label = new Transform({',
			'  transform(chunk, _encoding, callback) {',
			'    callback(null, `${index++}:${chunk}`);',
			'  }',
			'});',
			'const sink = new Writable({',
			'  write(chunk, _encoding, callback) {',
			'    seen.push(String(chunk));',
			'    callback();',
			'  }',
			'});',
			'await pipeline(Readable.from(chunks), label, sink);',
			'return seen;'
		].join('\n'),
		hints: [
			{
				fr: 'Le rang ne vit pas dans le chunk : il se tient dans une variable de la fonction, incrémentée à chaque passage du transform.',
				en: 'The rank does not live in the chunk: it sits in a variable of the function, incremented on every pass through the transform.'
			},
			{
				fr: '`new Transform({ transform })` pour le préfixe, `new Writable({ write })` pour collecter, et `pipeline` pour tenir les trois ensemble jusqu’à la fin.',
				en: '`new Transform({ transform })` for the prefix, `new Writable({ write })` to collect, and `pipeline` to hold the three together until the end.'
			}
		],
		why: {
			fr: '`pipeline` attend que la destination ait fini avant de rendre la main, donc `seen` est complet à la sortie de l’`await` ; un `.pipe()` suivi d’une lecture immédiate ne l’aurait pas été.',
			en: '`pipeline` waits for the destination to finish before yielding, so `seen` is complete when the `await` returns; a `.pipe()` followed by an immediate read would not have been.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Signal de contre-pression', en: 'Backpressure signal' },
		signature: 'export async function backpressureSignal(chunks, highWaterMark) {',
		setup: [
			"import { Writable } from 'node:stream';",
			"import { finished } from 'node:stream/promises';"
		],
		prompt: {
			fr: 'Écris les `chunks` dans un `Writable` de `highWaterMark` octets dont chaque écriture prend 1 ms, et arrête-toi à la première écriture qui rend `false`. Renvoie `{ ok, seen }` : le nombre d’écritures qui ont rendu `true`, et l’ordre des chunks que l’écriture a vus.',
			en: 'Write the `chunks` into a `Writable` of `highWaterMark` bytes whose every write takes 1 ms, and stop at the first write that returns `false`. Return `{ ok, seen }`: how many writes returned `true`, and the order of the chunks the writable saw.'
		},
		examples: [
			["await backpressureSignal(['aa', 'bb', 'cc'], 100)", '{"ok":3,"seen":["aa","bb","cc"]}'],
			["await backpressureSignal(['aa', 'bb', 'cc'], 4)", '{"ok":1,"seen":["aa","bb"]}']
		],
		solution: [
			'const seen = [];',
			'const sink = new Writable({',
			'  highWaterMark,',
			'  write(chunk, _encoding, callback) {',
			'    seen.push(String(chunk));',
			'    setTimeout(callback, 1);',
			'  }',
			'});',
			'let ok = 0;',
			'for (const chunk of chunks) {',
			'  if (!sink.write(chunk)) break;',
			'  ok += 1;',
			'}',
			'await finished(sink.end());',
			'return { ok, seen };'
		].join('\n'),
		hints: [
			{
				fr: 'Le refus n’est pas une perte : le chunk fautif entre quand même dans le tampon, c’est pour ça que `seen` en contient un de plus que `ok`.',
				en: 'The refusal is not a loss: the offending chunk still enters the buffer, which is why `seen` holds one more entry than `ok`.'
			},
			{
				fr: '`sink.write(chunk)` rend un booléen, `highWaterMark` se passe dans les options du `Writable`, et `finished(sink.end())` attend que le tampon soit vidé.',
				en: '`sink.write(chunk)` returns a boolean, `highWaterMark` goes in the `Writable` options, and `finished(sink.end())` waits for the buffer to drain.'
			}
		],
		why: {
			fr: '`write` rend `false` dès que la taille tamponnée atteint `highWaterMark` — 2 octets plus 2 pour la deuxième écriture sous un plafond de 4 — et le chunk refusé est tout de même écrit.',
			en: '`write` returns `false` as soon as the buffered size reaches `highWaterMark` — 2 bytes plus 2 on the second write under a cap of 4 — and the refused chunk is written all the same.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Chaîne interrompue', en: 'Broken chain' },
		signature: 'export async function pipelineAbort(chunks) {',
		setup: [
			"import { Readable, Transform, Writable } from 'node:stream';",
			"import { pipeline } from 'node:stream/promises';"
		],
		prompt: {
			fr: 'Fais passer les `chunks` dans une chaîne dont le transform rejette une erreur de message `boom` sur le chunk `boom`. Renvoie `{ failed, seen }` : le message de l’erreur (ou `null` si la chaîne est allée au bout), et les chunks arrivés à l’écriture finale.',
			en: 'Push the `chunks` through a chain whose transform rejects with an error of message `boom` on the chunk `boom`. Return `{ failed, seen }`: the error message (or `null` if the chain went through), and the chunks that reached the destination.'
		},
		examples: [
			["await pipelineAbort(['a', 'boom', 'c'])", '{"failed":"boom","seen":["a"]}'],
			["await pipelineAbort(['a', 'b'])", '{"failed":null,"seen":["a","b"]}']
		],
		solution: [
			'const seen = [];',
			'const guard = new Transform({',
			'  transform(chunk, _encoding, callback) {',
			'    const text = String(chunk);',
			'    if (text === "boom") callback(new Error("boom"));',
			'    else callback(null, text);',
			'  }',
			'});',
			'const sink = new Writable({',
			'  write(chunk, _encoding, callback) {',
			'    seen.push(String(chunk));',
			'    callback();',
			'  }',
			'});',
			'let failed = null;',
			'try {',
			'  await pipeline(Readable.from(chunks), guard, sink);',
			'} catch (error) {',
			'  failed = error.message;',
			'}',
			'return { failed, seen };'
		].join('\n'),
		hints: [
			{
				fr: 'Une erreur au milieu coupe la chaîne : ce qui est déjà arrivé à l’écriture reste, ce qui suit le chunk fautif ne passe jamais.',
				en: 'An error in the middle cuts the chain: what already reached the destination stays, what follows the offending chunk never gets through.'
			},
			{
				fr: '`callback(new Error(...))` détruit le transform, `pipeline` rejette la promesse, et un `try` autour de l’`await` sépare les deux issues.',
				en: '`callback(new Error(...))` destroys the transform, `pipeline` rejects the promise, and a `try` around the `await` tells the two outcomes apart.'
			}
		],
		why: {
			fr: '`pipeline` détruit chaque flux et rejette dès qu’un maillon échoue, donc l’`await` sépare l’échec du succès sans écouter un seul événement.',
			en: '`pipeline` destroys every stream and rejects as soon as a link fails, so the `await` separates failure from success without listening to a single event.'
		}
	})
];
