import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un `Writable` a un `highWaterMark` de 4 octets et une écriture qui prend 1 ms. `sink.write("aa")` rend `true`, puis `sink.write("bb")` rend `false`. Que dit ce `false` ?',
			en: 'A `Writable` has a 4-byte `highWaterMark` and a write that takes 1 ms. `sink.write("aa")` returns `true`, then `sink.write("bb")` returns `false`. What does that `false` say?'
		},
		[
			{
				fr: 'Le tampon est plein : arrête d’écrire jusqu’à `drain`, le chunk est accepté quand même',
				en: 'The buffer is full: stop writing until `drain`, the chunk is accepted anyway'
			},
			{ fr: 'Le chunk a été refusé et perdu', en: 'The chunk was refused and lost' },
			{ fr: 'Une erreur est en file et sera émise', en: 'An error is queued and will be emitted' },
			{ fr: 'Le flux est fermé, il faut le rouvrir', en: 'The stream is closed and must be reopened' }
		],
		0,
		{
			fr: '`write` rend `false` dès que la taille tamponnée atteint `highWaterMark`, et le chunk entre quand même dans la file : c’est une invitation à attendre `drain`, pas un rejet.',
			en: '`write` returns `false` as soon as the buffered size reaches `highWaterMark`, and the chunk still enters the queue: it is an invitation to wait for `drain`, not a rejection.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un transform du milieu d’une chaîne lève une erreur. La chaîne a été montée avec `.pipe()`, pas avec `pipeline()`. Où va l’erreur ?',
			en: 'A transform in the middle of a chain throws. The chain was wired with `.pipe()`, not with `pipeline()`. Where does the error go?'
		},
		[
			{
				fr: 'Sur le maillon fautif seulement : l’écriture finale ne reçoit rien et ne se termine jamais',
				en: 'On the failing link only: the destination receives nothing and never finishes'
			},
			{
				fr: 'Sur toute la chaîne : `pipe` la propage et détruit chaque flux',
				en: 'On the whole chain: `pipe` propagates it and destroys every stream'
			},
			{ fr: 'Nulle part : `pipe` l’avale en silence', en: 'Nowhere: `pipe` swallows it silently' },
			{ fr: 'Sur la source, qui la relance en fin de flux', en: 'On the source, which rethrows it at end of stream' }
		],
		0,
		{
			fr: '`pipe` ne branche que les flux, sans remonter l’erreur : `pipeline` est la version qui rejette et détruit toute la chaîne.',
			en: '`pipe` only connects streams and never forwards the error: `pipeline` is the version that rejects and destroys the whole chain.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un flux est créé par `Readable.from(["ab", "cd"])`. Que reçoit une boucle `for await` ?',
			en: 'A stream is built by `Readable.from(["ab", "cd"])`. What does a `for await` loop receive?'
		},
		[
			{ fr: 'Deux chunks, `"ab"` puis `"cd"`', en: 'Two chunks, `"ab"` then `"cd"`' },
			{ fr: 'Un seul chunk `"abcd"`', en: 'One chunk, `"abcd"`' },
			{ fr: 'Quatre chunks, un par caractère', en: 'Four chunks, one per character' },
			{ fr: 'Une `TypeError` : un tableau n’est pas un flux', en: 'A `TypeError`: an array is not a stream' }
		],
		0,
		{
			fr: '`Readable.from` travaille en `objectMode` : un élément du tableau est un chunk, ni concaténé ni découpé, et l’itérable est le flux lui-même.',
			en: '`Readable.from` works in `objectMode`: one array element is one chunk, neither concatenated nor split, and the iterable is the stream itself.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Une boucle sort d’un flux par `break` :\n\n```js\nfor await (const chunk of source) {\n  break;\n}\n```\nQue devient `source` ?',
			en: 'A loop leaves a stream through `break`:\n\n```js\nfor await (const chunk of source) {\n  break;\n}\n```\nWhat becomes of `source`?'
		},
		[
			{ fr: 'Il est détruit : l’itérateur appelle `destroy()` en sortant', en: 'It is destroyed: the iterator calls `destroy()` on the way out' },
			{ fr: 'Il reste ouvert et en pause pour une autre boucle', en: 'It stays open and paused for another loop' },
			{ fr: 'Il continue de tamponner les chunks restants', en: 'It keeps buffering the remaining chunks' },
			{ fr: 'Il émet `end` au tour suivant', en: 'It emits `end` on the next turn' }
		],
		0,
		{
			fr: 'Sortir de la boucle ferme le flux : `source.iterator({ destroyOnReturn: false })` est la variante qui le laisse vivant.',
			en: 'Leaving the loop closes the stream: `source.iterator({ destroyOnReturn: false })` is the variant that keeps it alive.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Quel `highWaterMark` prend un flux quand on ne le fixe pas, dans le constructeur `Readable` ou `Writable` ?',
			en: 'What `highWaterMark` does a stream take when it is not set, in the `Readable` or `Writable` constructor?'
		},
		[
			{
				fr: '65 536 octets pour un flux d’octets, 16 objets en `objectMode`',
				en: '65 536 bytes for a byte stream, 16 objects in `objectMode`'
			},
			{ fr: '16 384 octets dans les deux modes', en: '16 384 bytes in both modes' },
			{ fr: '1 Mio pour un flux d’octets, 1 en `objectMode`', en: '1 MiB for a byte stream, 1 in `objectMode`' },
			{ fr: 'Aucune limite tant que rien n’est écrit', en: 'No limit as long as nothing is written' }
		],
		0,
		{
			fr: 'Le budget se compte dans l’unité du flux : `getDefaultHighWaterMark(false)` rend 65 536, `getDefaultHighWaterMark(true)` rend 16.',
			en: 'The budget counts in the unit of the stream: `getDefaultHighWaterMark(false)` returns 65 536, `getDefaultHighWaterMark(true)` returns 16.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un `Writable` a reçu `end()`, puis le code appelle `write("x")`. Que se passe-t-il ?',
			en: 'A `Writable` received `end()`, then the code calls `write("x")`. What happens?'
		},
		[
			{
				fr: '`write` rend `false` et le flux émet `ERR_STREAM_WRITE_AFTER_END`',
				en: '`write` returns `false` and the stream emits `ERR_STREAM_WRITE_AFTER_END`'
			},
			{ fr: '`write` lève l’erreur en synchrone, dans le `try` courant', en: '`write` throws the error synchronously, in the current `try`' },
			{ fr: 'Le chunk est ignoré en silence', en: 'The chunk is silently ignored' },
			{ fr: 'Le flux se rouvre et écrit quand même', en: 'The stream reopens and writes anyway' }
		],
		0,
		{
			fr: '`ERR_STREAM_WRITE_AFTER_END` part en événement `error`, pas en exception : sans écouteur, il termine le processus.',
			en: '`ERR_STREAM_WRITE_AFTER_END` goes out as an `error` event, not as an exception: with no listener it terminates the process.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une source est branchée par `.pipe()` sur une écriture lente. Que fait `pipe` de la contre-pression ?',
			en: 'A source is wired by `.pipe()` to a slow writable. What does `pipe` do with backpressure?'
		},
		[
			{ fr: 'Il la respecte : la source est mise en pause jusqu’à `drain`', en: 'It honours it: the source is paused until `drain`' },
			{ fr: 'Il l’ignore : la source continue et le tampon grossit', en: 'It ignores it: the source keeps going and the buffer grows' },
			{ fr: 'Il la respecte seulement en `objectMode`', en: 'It honours it only in `objectMode`' },
			{ fr: 'Il détruit la source au premier `false`', en: 'It destroys the source on the first `false`' }
		],
		0,
		{
			fr: '`pipe` suspend la source quand l’écriture rend `false` et la relance sur `drain` : la contre-pression est native, `pipeline` n’y ajoute que la gestion d’erreur.',
			en: '`pipe` pauses the source when the writable returns `false` and resumes it on `drain`: backpressure is built in, `pipeline` only adds error handling on top.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `pipeline(source, transform, destination)` échoue dans le transform. Que deviennent les trois flux ?',
			en: 'A `pipeline(source, transform, destination)` fails inside the transform. What becomes of the three streams?'
		},
		[
			{ fr: 'Les trois sont détruits, la source comprise', en: 'All three are destroyed, the source included' },
			{ fr: 'Seul le transform est détruit', en: 'Only the transform is destroyed' },
			{ fr: 'La source reste lisible pour un autre consommateur', en: 'The source stays readable for another consumer' },
			{ fr: 'La destination reste ouverte, à charge de la fermer', en: 'The destination stays open, on you to close it' }
		],
		0,
		{
			fr: '`pipeline` détruit chaque flux de la chaîne, la source comprise, pour qu’un échec au milieu ne laisse ni descripteur ni tampon en vie.',
			en: '`pipeline` destroys every stream of the chain, the source included, so a failure in the middle leaves neither descriptor nor buffer alive.'
		}
	),
	q(
		'moyen',
		{
			fr: '`sink.write(1)` sur un `Writable` en mode octets, sans `objectMode`. Que se passe-t-il ?',
			en: '`sink.write(1)` on a byte-mode `Writable`, without `objectMode`. What happens?'
		},
		[
			{ fr: 'Une `ERR_INVALID_ARG_TYPE` levée en synchrone', en: 'An `ERR_INVALID_ARG_TYPE` thrown synchronously' },
			{ fr: 'Le nombre est converti en `"1"`', en: 'The number is converted to `"1"`' },
			{ fr: 'L’octet `0x01` est écrit', en: 'The byte `0x01` is written' },
			{ fr: 'Le chunk est mis en file puis refusé à la fin', en: 'The chunk is queued then refused at the end' }
		],
		0,
		{
			fr: 'Un flux d’octets n’accepte que `string`, `Buffer`, `TypedArray` ou `DataView` : un nombre demande `objectMode`, sinon `write` lève `ERR_INVALID_ARG_TYPE`.',
			en: 'A byte stream only accepts `string`, `Buffer`, `TypedArray` or `DataView`: a number needs `objectMode`, or `write` throws `ERR_INVALID_ARG_TYPE`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'À quoi sert `finished(stream)` de `node:stream/promises` ?',
			en: 'What is `finished(stream)` from `node:stream/promises` for?'
		},
		[
			{
				fr: 'À attendre la fin du flux — `finish` en écriture, `end` en lecture — et à rejeter sur `error`',
				en: 'To wait for the stream to end — `finish` when writing, `end` when reading — and to reject on `error`'
			},
			{ fr: 'À fermer le flux proprement', en: 'To close the stream cleanly' },
			{ fr: 'À vider le tampon avant d’écrire', en: 'To flush the buffer before writing' },
			{ fr: 'À attendre que le flux soit détruit', en: 'To wait until the stream is destroyed' }
		],
		0,
		{
			fr: '`finished` observe sans agir : il résout quand le flux a fini son travail et rejette sur la première erreur, sans jamais appeler `end()` à ta place.',
			en: '`finished` watches without acting: it resolves when the stream has finished its work and rejects on the first error, without ever calling `end()` for you.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `Readable` reçoit `Buffer.from([0xc3])` puis `Buffer.from([0xa9])`, les deux octets de `é`. Après `setEncoding("utf8")`, que reçoit un écouteur `data` ?',
			en: 'A `Readable` receives `Buffer.from([0xc3])` then `Buffer.from([0xa9])`, the two bytes of `é`. After `setEncoding("utf8")`, what does a `data` listener receive?'
		},
		[
			{ fr: 'Un seul chunk `"é"` : le premier octet attend son second', en: 'One chunk, `"é"`: the first byte waits for its second' },
			{ fr: 'Deux chunks, `"Ã"` puis `"©"`', en: 'Two chunks, `"Ã"` then `"©"`' },
			{ fr: 'Deux `Buffer`', en: 'Two `Buffer`s' },
			{ fr: 'Un `U+FFFD` puis `"©"`', en: 'A `U+FFFD` then `"©"`' }
		],
		0,
		{
			fr: '`setEncoding` installe un `StringDecoder` qui garde l’octet incomplet jusqu’au suivant : la frontière entre chunks ne coupe plus un caractère.',
			en: '`setEncoding` installs a `StringDecoder` that holds the incomplete byte until the next one: a chunk boundary no longer cuts a character.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un `pipeline(source, destination, { signal })` tourne quand son `AbortController` est avorté. Que rend le `await` ?',
			en: 'A `pipeline(source, destination, { signal })` runs when its `AbortController` is aborted. What does the `await` return?'
		},
		[
			{ fr: 'Un rejet `AbortError`, de code `ABORT_ERR`, les flux détruits', en: 'An `AbortError` rejection, code `ABORT_ERR`, streams destroyed' },
			{ fr: 'Une résolution : la chaîne s’arrête proprement', en: 'A resolution: the chain stops cleanly' },
			{ fr: 'Un rejet `ERR_STREAM_PREMATURE_CLOSE`', en: 'An `ERR_STREAM_PREMATURE_CLOSE` rejection' },
			{ fr: 'Rien : le signal ne vaut que pour `fetch`', en: 'Nothing: the signal only applies to `fetch`' }
		],
		0,
		{
			fr: '`pipeline` suit le signal : l’abandon détruit chaque flux de la chaîne et rejette avec un `AbortError` de code `ABORT_ERR`.',
			en: '`pipeline` follows the signal: aborting destroys every stream of the chain and rejects with an `AbortError` of code `ABORT_ERR`.'
		}
	)
];
