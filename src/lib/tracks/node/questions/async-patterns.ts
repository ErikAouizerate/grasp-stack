import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait ce code ?\n\n```js\n[1, 2, 3].forEach(async (n) => {\n  await save(n);\n});\nconsole.log("fini");\n```',
			en: 'What does this code do?\n\n```js\n[1, 2, 3].forEach(async (n) => {\n  await save(n);\n});\nconsole.log("fini");\n```'
		},
		[
			{
				fr: 'Il affiche `fini` avant que les trois `save` soient terminés',
				en: 'It logs `fini` before the three `save` calls are done'
			},
			{
				fr: 'Il attend les trois `save`, puis affiche `fini`',
				en: 'It waits for the three `save` calls, then logs `fini`'
			},
			{
				fr: 'Il lève une `TypeError` : `forEach` refuse un callback `async`',
				en: 'It raises a `TypeError`: `forEach` refuses an `async` callback'
			},
			{
				fr: 'Il n’appelle `save` que sur le premier élément',
				en: 'It calls `save` on the first element only'
			}
		],
		0,
		{
			fr: '`forEach` ignore la promesse que rend le callback : la boucle finit avant les `save`, il faut `for…of` avec `await` ou un `map` sous `Promise.all`.',
			en: '`forEach` ignores the promise the callback returns: the loop ends before the `save` calls, so use `for…of` with `await` or a `map` under `Promise.all`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que rend `[1, 2].map(async (n) => n * 2)` ?',
			en: 'What does `[1, 2].map(async (n) => n * 2)` return?'
		},
		[
			{ fr: 'Un tableau de deux promesses', en: 'An array of two promises' },
			{ fr: 'Un tableau `[2, 4]`', en: 'An array `[2, 4]`' },
			{ fr: 'Une promesse de tableau', en: 'A promise of an array' },
			{ fr: 'Une `TypeError`', en: 'A `TypeError`' }
		],
		0,
		{
			fr: '`map` empile ce que le callback rend, donc des promesses : c’est `await Promise.all(...)` qui les résout, dans l’ordre des arguments.',
			en: '`map` collects whatever the callback returns, so promises: `await Promise.all(...)` resolves them, in argument order.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Trois tâches de 30 ms, lancées une fois par `for (const task of tasks) await task();`, une fois par `await Promise.all(tasks.map((task) => task()));`. Que valent les deux durées ?',
			en: 'Three 30 ms tasks, started once by `for (const task of tasks) await task();`, once by `await Promise.all(tasks.map((task) => task()));`. What are the two durations?'
		},
		[
			{ fr: 'Environ 90 ms, puis environ 30 ms', en: 'About 90 ms, then about 30 ms' },
			{ fr: 'Environ 30 ms dans les deux cas', en: 'About 30 ms in both cases' },
			{ fr: 'Environ 90 ms dans les deux cas', en: 'About 90 ms in both cases' },
			{ fr: 'Environ 30 ms, puis environ 90 ms', en: 'About 30 ms, then about 90 ms' }
		],
		0,
		{
			fr: '`await` dans une boucle attend chaque tâche avant de lancer la suivante, là où `Promise.all` les lance toutes avant d’attendre la première.',
			en: '`await` in a loop waits for each task before starting the next, where `Promise.all` starts them all before awaiting the first.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `Promise.all([])` ?',
			en: 'What does `Promise.all([])` return?'
		},
		[
			{
				fr: 'Une promesse déjà tenue, avec un tableau vide',
				en: 'An already-fulfilled promise with an empty array'
			},
			{ fr: 'Une promesse qui ne se tient jamais', en: 'A promise that never settles' },
			{ fr: '`[]` directement, sans promesse', en: '`[]` directly, without a promise' },
			{
				fr: 'Une `TypeError` : il faut au moins une promesse',
				en: 'A `TypeError`: at least one promise is required'
			}
		],
		0,
		{
			fr: 'Zéro promesse à attendre, c’est zéro attente : `all` se tient immédiatement avec `[]`, ce qui rend le cas « liste vide » gratuit à tester.',
			en: 'Zero promises to wait for means zero waiting: `all` fulfils immediately with `[]`, which makes the empty-list case free to test.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un rejet de promesse n’est jamais attrapé. Par défaut, que fait Node 24 ?',
			en: 'A promise rejection is never caught. By default, what does Node 24 do?'
		},
		[
			{
				fr: 'Il affiche l’erreur et termine le processus avec le code 1',
				en: 'It prints the error and exits the process with code 1'
			},
			{ fr: 'Il l’ignore, comme un `catch` vide', en: 'It ignores it, like an empty `catch`' },
			{
				fr: 'Il affiche un avertissement et continue',
				en: 'It prints a warning and keeps running'
			},
			{
				fr: 'Il le rejoue à la fin de la boucle, sans terminer',
				en: 'It replays it at the end of the loop, without exiting'
			}
		],
		0,
		{
			fr: 'Le défaut est `--unhandled-rejections=throw` : un rejet non géré est une erreur fatale depuis Node 15, pas un avertissement.',
			en: 'The default is `--unhandled-rejections=throw`: an unhandled rejection has been a fatal error since Node 15, not a warning.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Promise.all([a, b])` où `a` rejette tout de suite et `b` est encore en vol : que devient `b` ?',
			en: '`Promise.all([a, b])` where `a` rejects at once and `b` is still in flight: what becomes of `b`?'
		},
		[
			{
				fr: 'Elle continue et se termine, son résultat n’est lu par personne',
				en: 'It keeps running and finishes, with nobody reading its result'
			},
			{ fr: 'Elle est annulée immédiatement', en: 'It is cancelled immediately' },
			{
				fr: 'Elle est marquée « ignorée » et son rejet éventuel est avalé',
				en: 'It is marked “ignored” and its eventual rejection is swallowed'
			},
			{ fr: 'Elle est relancée par le prochain `Promise.all`', en: 'It is restarted by the next `Promise.all`' }
		],
		0,
		{
			fr: '`all` rejette au premier échec mais ne possède pas les promesses qu’on lui passe : rien ne s’annule, seul un `AbortSignal` arrête le travail.',
			en: '`all` rejects on the first failure but does not own the promises handed to it: nothing is cancelled, only an `AbortSignal` stops the work.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`await Promise.allSettled([...])` enveloppé dans un `try`/`catch` : le `catch` peut-il voir un rejet ?',
			en: '`await Promise.allSettled([...])` wrapped in a `try`/`catch`: can the `catch` ever see a rejection?'
		},
		[
			{
				fr: 'Jamais : `allSettled` ne rejette pas, un échec devient une entrée `rejected`',
				en: 'Never: `allSettled` does not reject, a failure becomes a `rejected` entry'
			},
			{ fr: 'Oui, dès qu’une des promesses rejette', en: 'Yes, as soon as one of the promises rejects' },
			{ fr: 'Oui, si toutes les promesses rejettent', en: 'Yes, if every promise rejects' },
			{ fr: 'Oui, avec un `AggregateError`', en: 'Yes, with an `AggregateError`' }
		],
		0,
		{
			fr: '`allSettled` rend une entrée par promesse (`status`, puis `value` ou `reason`) et ne rejette jamais : le `catch` autour est du code mort.',
			en: '`allSettled` returns one entry per promise (`status`, then `value` or `reason`) and never rejects: a `catch` around it is dead code.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une fonction `async` fait `try { return charge(); } catch { return null; }`, sans `await`. Le `catch` voit-il le rejet ?',
			en: 'An `async` function does `try { return charge(); } catch { return null; }`, without `await`. Does the `catch` see the rejection?'
		},
		[
			{
				fr: 'Non : la promesse sort du `try` avant de rejeter',
				en: 'No: the promise leaves the `try` before it rejects'
			},
			{ fr: 'Oui : `return` attend la promesse', en: 'Yes: `return` awaits the promise' },
			{
				fr: 'Non, et le rejet devient fatal pour le processus',
				en: 'No, and the rejection becomes fatal for the process'
			},
			{ fr: 'Oui, à condition d’ajouter un `finally`', en: 'Yes, provided a `finally` is added' }
		],
		0,
		{
			fr: '`return` rend la promesse telle quelle : le `try` est déjà quitté quand elle rejette, il faut `return await` pour attraper dans cette fonction.',
			en: '`return` hands the promise back untouched: the `try` is already left when it rejects, so catching in that function takes `return await`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`await Promise.race([])` : que se passe-t-il ?',
			en: '`await Promise.race([])`: what happens?'
		},
		[
			{
				fr: 'La promesse ne se tient jamais : l’`await` attend indéfiniment',
				en: 'The promise never settles: the `await` waits forever'
			},
			{ fr: 'Elle se tient tout de suite avec `undefined`', en: 'It settles at once with `undefined`' },
			{ fr: 'Elle rejette avec un `AggregateError`', en: 'It rejects with an `AggregateError`' },
			{ fr: 'Elle se tient avec `[]`', en: 'It settles with `[]`' }
		],
		0,
		{
			fr: '`race` attend qu’une des promesses se tienne : sans aucune promesse, aucune ne peut gagner, et il n’y a pas de course à terminer.',
			en: '`race` waits for one of the promises to settle: with no promise at all, none can win, and there is no race to finish.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une tâche a rendu son résultat, puis `controller.abort()` est appelé. Que devient ce résultat ?',
			en: 'A task already delivered its result, then `controller.abort()` is called. What becomes of that result?'
		},
		[
			{
				fr: 'Il reste valide : `abort` signale, il n’annule pas ce qui est fini',
				en: 'It stays valid: `abort` signals, it does not cancel what is finished'
			},
			{ fr: 'Il est remplacé par un rejet `AbortError`', en: 'It is replaced by an `AbortError` rejection' },
			{
				fr: 'Le `await` en cours rejette, même après la résolution',
				en: 'The pending `await` rejects, even after resolution'
			},
			{ fr: '`signal.aborted` repasse à `false`', en: '`signal.aborted` flips back to `false`' }
		],
		0,
		{
			fr: '`abort` passe `signal.aborted` à `true` et émet `abort` : c’est à la tâche d’écouter le signal, une promesse déjà tenue ne bouge plus.',
			en: '`abort` sets `signal.aborted` to `true` and emits `abort`: the task has to listen to the signal, and a promise already fulfilled does not move.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`await Promise.race([tache(), delai(50)])` rend le délai. Que devient `tache()`, qui n’a toujours pas répondu ?',
			en: '`await Promise.race([tache(), delai(50)])` returns the delay. What becomes of `tache()`, which has still not answered?'
		},
		[
			{
				fr: 'Elle continue jusqu’au bout, son résultat n’est lu par personne',
				en: 'It keeps running to the end, with nobody reading its result'
			},
			{ fr: 'Elle est annulée dès que la course se termine', en: 'It is cancelled as soon as the race settles' },
			{
				fr: 'Elle est mise en pause par la boucle d’événements',
				en: 'It is paused by the event loop'
			},
			{ fr: 'Elle est relancée jusqu’à ce qu’elle gagne', en: 'It is restarted until it wins' }
		],
		0,
		{
			fr: '`race` n’annule rien : la tâche perdante tourne encore et son travail continue en tâche de fond, il faut lui passer un `AbortSignal` pour l’arrêter.',
			en: '`race` cancels nothing: the losing task keeps running and its work goes on in the background, so stopping it takes an `AbortSignal`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un écouteur `unhandledRejection` est posé, puis un rejet de promesse n’est jamais attrapé. Que fait Node ?',
			en: 'An `unhandledRejection` listener is attached, then a promise rejection is never caught. What does Node do?'
		},
		[
			{
				fr: 'Il appelle l’écouteur et continue : le défaut fatal ne s’applique plus',
				en: 'It calls the listener and keeps going: the fatal default no longer applies'
			},
			{
				fr: 'Il appelle l’écouteur puis termine tout de même le processus',
				en: 'It calls the listener and then exits the process anyway'
			},
			{
				fr: 'Il refuse l’écouteur : le défaut est `throw`',
				en: 'It refuses the listener: the default is `throw`'
			},
			{
				fr: 'Il appelle l’écouteur, mais seulement hors d’un `await`',
				en: 'It calls the listener, but only outside an `await`'
			}
		],
		0,
		{
			fr: 'Un écouteur `unhandledRejection` remplace le comportement par défaut : le processus survit, et c’est à toi de marquer l’échec avec `process.exitCode`.',
			en: 'An `unhandledRejection` listener replaces the default behaviour: the process survives, and marking the failure with `process.exitCode` is on you.'
		}
	)
];
