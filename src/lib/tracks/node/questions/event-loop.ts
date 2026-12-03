import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Dans quel ordre ce fichier affiche-t-il ses lettres ?\n\n```js\nconsole.log("a");\nsetTimeout(() => console.log("b"), 0);\nPromise.resolve().then(() => console.log("c"));\nconsole.log("d");\n```',
			en: 'In what order does this file log its letters?\n\n```js\nconsole.log("a");\nsetTimeout(() => console.log("b"), 0);\nPromise.resolve().then(() => console.log("c"));\nconsole.log("d");\n```'
		},
		['a d c b', 'a d b c', 'a c d b', 'a b c d'],
		0,
		{
			fr: 'Le corps synchrone passe en premier, la file de microtâches est vidée ensuite, et la phase `timers` seulement après : `c` avant `b`.',
			en: 'The synchronous body runs first, the microtask queue drains next, and the `timers` phase only after: `c` before `b`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un callback calcule en synchrone pendant 200 ms. Que fait la boucle d’événements pendant ce temps ?',
			en: 'A callback computes synchronously for 200 ms. What does the event loop do meanwhile?'
		},
		[
			{
				fr: 'Rien : ni timer, ni requête, ni callback ne passe',
				en: 'Nothing: no timer, no request, no callback gets through'
			},
			{
				fr: 'Elle sert les autres requêtes sur les autres threads du pool',
				en: 'It serves the other requests on the other threads of the pool'
			},
			{
				fr: 'Elle exécute les timers échus entre deux itérations du calcul',
				en: 'It runs the expired timers between two iterations of the computation'
			},
			{
				fr: 'Elle lève `ERR_BLOCKED_LOOP` au-delà de 100 ms',
				en: 'It raises `ERR_BLOCKED_LOOP` past 100 ms'
			}
		],
		0,
		{
			fr: 'La boucle tient dans un seul thread et le pool libuv ne sert que les entrées/sorties : un calcul synchrone gèle tout le processus.',
			en: 'The loop lives in a single thread and the libuv pool only serves I/O: a synchronous computation freezes the whole process.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que garantit `setTimeout(fn, 0)` ?',
			en: 'What does `setTimeout(fn, 0)` guarantee?'
		},
		[
			{
				fr: 'Que `fn` passe après le code déjà en attente, jamais qu’elle parte tout de suite',
				en: 'That `fn` runs after the code already pending, never that it starts at once'
			},
			{
				fr: 'Une exécution à la fin du tour courant, avant les microtâches',
				en: 'A run at the end of the current turn, before the microtasks'
			},
			{ fr: 'Une exécution exactement 0 ms plus tard', en: 'A run exactly 0 ms later' },
			{
				fr: 'Rien : un délai nul n’arme aucun timer',
				en: 'Nothing: a zero delay arms no timer'
			}
		],
		0,
		{
			fr: 'Le délai est un minimum, et `0` est ramené à 1 ms : `fn` ne peut pas doubler le code synchrone ni les microtâches déjà en file.',
			en: 'The delay is a minimum, and `0` is clamped to 1 ms: `fn` cannot jump the synchronous code or the microtasks already queued.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Qu’affiche ce fichier ?\n\n```js\nasync function f() {\n  console.log(1);\n  await null;\n  console.log(2);\n}\nf();\nconsole.log(3);\n```',
			en: 'What does this file log?\n\n```js\nasync function f() {\n  console.log(1);\n  await null;\n  console.log(2);\n}\nf();\nconsole.log(3);\n```'
		},
		['1 3 2', '1 2 3', '3 1 2', '2 3 1'],
		0,
		{
			fr: '`await` rend la main même sur une valeur nue : la suite de `f` repart dans une microtâche, après le code synchrone qui suit l’appel.',
			en: '`await` yields even on a bare value: the rest of `f` resumes in a microtask, after the synchronous code that follows the call.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Dans quel ordre ces deux lignes affichent-elles, dans un callback ?\n\n```js\nsetImmediate(() => {\n  process.nextTick(() => console.log("tick"));\n  Promise.resolve().then(() => console.log("promise"));\n});\n```',
			en: 'In what order do these two lines log, inside a callback?\n\n```js\nsetImmediate(() => {\n  process.nextTick(() => console.log("tick"));\n  Promise.resolve().then(() => console.log("promise"));\n});\n```'
		},
		['tick promise', 'promise tick', 'promise', 'tick'],
		0,
		{
			fr: 'Dans un callback, Node vide la file `nextTick` avant celle des microtâches, donc le `tick` passe en premier.',
			en: 'Inside a callback, Node drains the `nextTick` queue before the microtask queue, so `tick` runs first.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un fichier de démarrage planifie `setTimeout(fn, 0)` puis `setImmediate(g)`. Que peut-on dire de l’ordre des deux ?',
			en: 'A startup file schedules `setTimeout(fn, 0)` then `setImmediate(g)`. What can be said about their order?'
		},
		[
			{
				fr: 'Rien : hors d’un callback d’E/S, l’ordre dépend du temps écoulé avant la première boucle',
				en: 'Nothing: outside an I/O callback, the order depends on the time elapsed before the first loop'
			},
			{ fr: '`g` passe toujours avant `fn`', en: '`g` always runs before `fn`' },
			{ fr: '`fn` passe toujours avant `g`', en: '`fn` always runs before `g`' },
			{
				fr: 'Les deux passent dans la même phase, dans l’ordre d’inscription',
				en: 'Both run in the same phase, in registration order'
			}
		],
		0,
		{
			fr: 'Au chargement, la phase `timers` arrive avant la phase `check` seulement si la milliseconde du timer a déjà filé ; depuis un callback d’E/S, la boucle passe par `check` d’abord, et `g` gagne toujours.',
			en: 'At load time the `timers` phase comes before `check` only if the timer’s millisecond already elapsed; from an I/O callback the loop reaches `check` first, so `g` always wins.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un `setInterval(fn, 10)` dont `fn` bloque 40 ms : que fait Node ?',
			en: 'A `setInterval(fn, 10)` whose `fn` blocks for 40 ms: what does Node do?'
		},
		[
			{
				fr: 'Il enchaîne `fn` dès que l’appel précédent rend la main, jamais deux à la fois',
				en: 'It chains `fn` as soon as the previous call yields, never two at once'
			},
			{
				fr: 'Il lance un second `fn` en parallèle pendant que le premier tourne',
				en: 'It starts a second `fn` in parallel while the first runs'
			},
			{
				fr: 'Il rattrape les appels manqués en les enchaînant en rafale',
				en: 'It catches up on the missed calls by firing them in a burst'
			},
			{
				fr: 'Il lève `ERR_TIMER_OVERRUN` au troisième dépassement',
				en: 'It raises `ERR_TIMER_OVERRUN` on the third overrun'
			}
		],
		0,
		{
			fr: 'Un timer ne coupe pas le thread : l’appel suivant attend que `fn` rende la main, donc les tours se collent au lieu de se chevaucher.',
			en: 'A timer does not preempt the thread: the next call waits for `fn` to yield, so the rounds stick together instead of overlapping.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un `setTimeout(fn, 60_000).unref()` armé, et rien d’autre en attente : que se passe-t-il ?',
			en: 'A `setTimeout(fn, 60_000).unref()` armed, with nothing else pending: what happens?'
		},
		[
			{
				fr: 'Le processus se termine tout de suite, `fn` ne passe jamais',
				en: 'The process exits at once, `fn` never runs'
			},
			{ fr: 'Le processus attend une minute, puis `fn` passe', en: 'The process waits a minute, then `fn` runs' },
			{ fr: '`fn` passe, puis le processus se termine', en: '`fn` runs, then the process exits' },
			{
				fr: 'Une `TypeError` : `unref` n’existe pas sur un timer',
				en: 'A `TypeError`: a timer has no `unref`'
			}
		],
		0,
		{
			fr: '`unref` retire le handle du décompte qui garde le processus en vie : le timer reste armé mais ne retient plus rien.',
			en: '`unref` removes the handle from the count that keeps the process alive: the timer stays armed but holds nothing back.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un serveur attend des requêtes, un timer est armé dans cinq minutes. Que fait le thread en phase `poll` ?',
			en: 'A server waits for requests, a timer is armed in five minutes. What does the thread do in the `poll` phase?'
		},
		[
			{
				fr: 'Il dort jusqu’à la prochaine requête ou l’échéance du timer',
				en: 'It sleeps until the next request or the timer deadline'
			},
			{
				fr: 'Il tourne à vide en relisant la liste des timers',
				en: 'It spins, re-reading the timer list'
			},
			{ fr: 'Il rend la main au processus, qui se termine', en: 'It hands back and the process exits' },
			{
				fr: 'Il délègue l’attente à un thread du pool libuv',
				en: 'It delegates the wait to a libuv pool thread'
			}
		],
		0,
		{
			fr: 'Quand il n’y a rien à faire, la phase `poll` bloque sur l’appel système jusqu’à la prochaine échéance : c’est pour ça qu’un serveur au repos ne consomme pas de CPU.',
			en: 'With nothing to do, the `poll` phase blocks on the system call until the next deadline: that is why an idle server burns no CPU.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux `setImmediate` planifiés ; le premier planifie un `.then`. Où passe ce `.then` ?\n\n```js\nsetImmediate(() => {\n  Promise.resolve().then(() => console.log("then"));\n  console.log("first");\n});\nsetImmediate(() => console.log("second"));\n```',
			en: 'Two `setImmediate` scheduled; the first queues a `.then`. Where does that `.then` run?\n\n```js\nsetImmediate(() => {\n  Promise.resolve().then(() => console.log("then"));\n  console.log("first");\n});\nsetImmediate(() => console.log("second"));\n```'
		},
		['first then second', 'first second then', 'then first second', 'first second'],
		0,
		{
			fr: 'Les microtâches sont vidées après chaque callback, pas seulement entre deux phases : le `.then` passe avant le second `setImmediate`.',
			en: 'Microtasks are drained after every callback, not only between phases: the `.then` runs before the second `setImmediate`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Une promesse se re-chaîne indéfiniment dans une microtâche : `const spin = () => Promise.resolve().then(spin); spin();`. Un `setTimeout(fn, 0)` est armé juste après. Que devient `fn` ?',
			en: 'A promise re-chains itself forever in a microtask: `const spin = () => Promise.resolve().then(spin); spin();`. A `setTimeout(fn, 0)` is armed right after. What becomes of `fn`?'
		},
		[
			{
				fr: 'Elle ne passe jamais : la file de microtâches ne se vide pas, la boucle ne rend pas la main',
				en: 'It never runs: the microtask queue never empties, the loop never gets control back'
			},
			{
				fr: 'Elle passe normalement, seules les microtâches sont retardées',
				en: 'It runs normally, only the microtasks are delayed'
			},
			{
				fr: 'Elle passe après 1 ms, la file est bornée par Node',
				en: 'It runs after 1 ms, Node bounds the queue'
			},
			{
				fr: 'Node lève `ERR_MICROTASK_LIMIT` et vide la file',
				en: 'Node raises `ERR_MICROTASK_LIMIT` and empties the queue'
			}
		],
		0,
		{
			fr: 'La file de microtâches est vidée jusqu’à être vide avant de rendre la main : une chaîne infinie affame la phase `timers`, les E/S et tout le reste.',
			en: 'The microtask queue is drained to emptiness before control returns: an infinite chain starves the `timers` phase, the I/O and everything else.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un `process.nextTick` qui se re-planifie sans fin : que devient une microtâche déjà en file ?',
			en: 'A `process.nextTick` that reschedules itself endlessly: what becomes of a microtask already queued?'
		},
		[
			{
				fr: 'Elle ne passe jamais : la file `nextTick` est vidée avant elle, et elle ne se vide pas',
				en: 'It never runs: the `nextTick` queue drains before it and never empties'
			},
			{
				fr: 'Elle passe au tour suivant, seule la file `nextTick` est bloquée',
				en: 'It runs on the next turn, only the `nextTick` queue is stuck'
			},
			{
				fr: 'Elle passe entre deux `nextTick`, la file est traitée en alternance',
				en: 'It runs between two `nextTick` calls, the queues alternate'
			},
			{
				fr: 'Node lève `RangeError: Maximum call stack size exceeded`',
				en: 'Node raises `RangeError: Maximum call stack size exceeded`'
			}
		],
		0,
		{
			fr: 'La file `nextTick` est vidée avant les microtâches, donc une récursion de `nextTick` affame les promesses, les timers et les E/S en même temps.',
			en: 'The `nextTick` queue drains before the microtasks, so a `nextTick` recursion starves promises, timers and I/O all at once.'
		}
	)
];
