import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait `ch := make(chan int)` suivi de `ch <- 1` dans `main`, sans récepteur ?',
			en: 'What does `ch := make(chan int)` followed by `ch <- 1` do in `main`, with no receiver?'
		},
		[
			{ fr: 'Un interblocage : `all goroutines are asleep - deadlock!`', en: 'A deadlock: `all goroutines are asleep - deadlock!`' },
			{
				fr: 'Une erreur de compilation : un envoi exige un récepteur',
				en: 'A compile error: a send requires a receiver'
			},
			{
				fr: 'La valeur attend dans le canal jusqu’à la fin du programme',
				en: 'The value waits in the channel until the program ends'
			},
			{ fr: 'Un panic : `send on closed channel`', en: 'A panic: `send on closed channel`' }
		],
		0,
		{
			fr: 'Un canal non tamponné n’a pas de place : l’envoi attend un récepteur, et `main` est la seule goroutine, donc le runtime arrête le programme.',
			en: 'An unbuffered channel has no room: the send waits for a receiver, and `main` is the only goroutine, so the runtime stops the program.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que vaut `fmt.Println(v, ok)` avec `v, ok := <-ch` sur un canal `chan int` déjà fermé ?',
			en: 'What does `fmt.Println(v, ok)` print with `v, ok := <-ch` on a `chan int` that is already closed?'
		},
		['0 false', '0 true', '0 nil', 'Un panic : receive from closed channel'],
		0,
		{
			fr: 'Un canal fermé ne bloque plus : il rend la valeur zéro du type, et `ok` vaut `false` pour le signaler.',
			en: 'A closed channel never blocks: it returns the type’s zero value, and `ok` is `false` to say so.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `fmt.Println(len(ch), cap(ch))` après `ch := make(chan int, 3)` puis un seul envoi ?',
			en: 'What does `fmt.Println(len(ch), cap(ch))` print after `ch := make(chan int, 3)` and a single send?'
		},
		['1 3', '3 3', '0 3', '1 0'],
		0,
		{
			fr: '`len` compte les valeurs en attente dans le tampon, `cap` la taille du tampon : un envoi remplit une place sur trois.',
			en: '`len` counts the values queued in the buffer, `cap` its size: one send fills one slot out of three.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Avec `wg.Add(1)`, `go func() { defer wg.Done(); fmt.Println("ok") }()` puis `wg.Wait()`, qu’affiche le programme ?',
			en: 'With `wg.Add(1)`, `go func() { defer wg.Done(); fmt.Println("ok") }()` then `wg.Wait()`, what does the program print?'
		},
		[
			{ fr: '`ok`, à chaque exécution', en: '`ok`, on every run' },
			{
				fr: 'Rien : `main` peut se terminer avant la goroutine',
				en: 'Nothing: `main` may end before the goroutine does'
			},
			{
				fr: 'Une erreur de compilation : `wg` est capturé par valeur',
				en: 'A compile error: `wg` is captured by value'
			},
			{ fr: '`ok` deux fois', en: '`ok` twice' }
		],
		0,
		{
			fr: '`Wait` bloque tant que le compteur n’est pas revenu à zéro : c’est le `Done` différé qui le fait descendre, après l’affichage.',
			en: '`Wait` blocks until the counter is back to zero: the deferred `Done` lowers it, after the print.'
		}
	),
	q(
		'facile',
		{
			fr: 'Avec `ch := make(chan int, 1)`, `ch <- 1`, `close(ch)`, que vaut `fmt.Println(<-ch, <-ch)` ?',
			en: 'With `ch := make(chan int, 1)`, `ch <- 1`, `close(ch)`, what does `fmt.Println(<-ch, <-ch)` print?'
		},
		['1 0', '0 0', '1 1', 'Un panic : receive from closed channel'],
		0,
		{
			fr: 'La fermeture ne vide pas le tampon : la première réception rend `1`, la seconde trouve un canal vide et fermé, donc `0`.',
			en: 'Closing does not empty the buffer: the first receive returns `1`, the second finds a drained, closed channel, so `0`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Sur un canal vide, que fait `select { case v := <-ch: fmt.Println(v); default: fmt.Println("vide") }` ?',
			en: 'On an empty channel, what does `select { case v := <-ch: fmt.Println(v); default: fmt.Println("vide") }` do?'
		},
		[
			{ fr: 'Il affiche `vide` tout de suite', en: 'It prints `vide` immediately' },
			{ fr: 'Il bloque jusqu’au premier envoi', en: 'It blocks until the first send' },
			{ fr: 'Il affiche `0`', en: 'It prints `0`' },
			{ fr: 'Un panic : aucun `case` n’est prêt', en: 'A panic: no `case` is ready' }
		],
		0,
		{
			fr: '`default` s’exécute dès qu’aucun `case` n’est prêt sans attendre : c’est lui qui rend le `select` non bloquant.',
			en: '`default` runs as soon as no `case` is ready: it is what makes the `select` non-blocking.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `case` d’un `select` reçoit d’un canal fermé, les autres ne sont pas prêts. Que se passe-t-il ?',
			en: 'One `case` of a `select` receives from a closed channel, the others are not ready. What happens?'
		},
		[
			{
				fr: 'Ce `case` part immédiatement, avec la valeur zéro',
				en: 'That `case` fires at once, with the zero value'
			},
			{ fr: 'Il attend une vraie valeur', en: 'It waits for a real value' },
			{ fr: 'Le `select` part dans `default`', en: 'The `select` takes `default`' },
			{ fr: 'Un panic : receive on closed channel', en: 'A panic: receive on closed channel' }
		],
		0,
		{
			fr: 'Recevoir d’un canal fermé est toujours prêt : le `case` part sans attendre, et un `default` ne changerait rien.',
			en: 'A receive on a closed channel is always ready: the `case` fires without waiting, and a `default` would change nothing.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `mu.Lock()` appelé une seconde fois, dans la même goroutine, sans `Unlock` entre les deux ?',
			en: 'What does a second `mu.Lock()` do, in the same goroutine, with no `Unlock` in between?'
		},
		[
			{
				fr: 'Un interblocage : `all goroutines are asleep - deadlock!`',
				en: 'A deadlock: `all goroutines are asleep - deadlock!`'
			},
			{
				fr: 'Le second `Lock` réussit : le mutex est réentrant',
				en: 'The second `Lock` succeeds: the mutex is reentrant'
			},
			{
				fr: 'Un panic : `sync: unlock of unlocked mutex`',
				en: 'A panic: `sync: unlock of unlocked mutex`'
			},
			{
				fr: 'Une erreur de compilation : `mu` est déjà verrouillé',
				en: 'A compile error: `mu` is already locked'
			}
		],
		0,
		{
			fr: '`sync.Mutex` n’est pas réentrant : la seconde acquisition attend un `Unlock` que la même goroutine ne fera jamais.',
			en: '`sync.Mutex` is not reentrant: the second acquisition waits for an `Unlock` the same goroutine will never do.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `wg.Wait()` sur un `sync.WaitGroup` dont le compteur vaut 0 ?',
			en: 'What does `wg.Wait()` do on a `sync.WaitGroup` whose counter is 0?'
		},
		[
			{ fr: 'Il rend la main immédiatement', en: 'It returns immediately' },
			{ fr: 'Il bloque jusqu’au prochain `Add`', en: 'It blocks until the next `Add`' },
			{
				fr: 'Un panic : `sync: negative WaitGroup counter`',
				en: 'A panic: `sync: negative WaitGroup counter`'
			},
			{ fr: 'Il attend un `Done` avant de rendre la main', en: 'It waits for a `Done` before returning' }
		],
		0,
		{
			fr: '`Wait` compare le compteur à zéro : à zéro il ne bloque pas, et une goroutine dont le `Add` n’a pas encore tourné lui échappe.',
			en: '`Wait` compares the counter to zero: at zero it does not block, so a goroutine whose `Add` has not run yet escapes the wait.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait un second `close(ch)` sur un canal déjà fermé ?',
			en: 'What does a second `close(ch)` on a channel that is already closed do?'
		},
		[
			{ fr: 'Un panic : `close of closed channel`', en: 'A panic: `close of closed channel`' },
			{ fr: 'Rien : le second `close` est ignoré', en: 'Nothing: the second `close` is ignored' },
			{ fr: 'Un panic : `send on closed channel`', en: 'A panic: `send on closed channel`' },
			{ fr: 'Il rouvre le canal', en: 'It reopens the channel' }
		],
		0,
		{
			fr: '`close` ne s’appelle qu’une fois, du côté de l’émetteur : un second appel panique, et Go n’offre aucun moyen de tester si un canal est fermé.',
			en: '`close` runs once, on the sender side: a second call panics, and Go offers no way to test whether a channel is closed.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux `case` d’un `select` sont prêts en même temps. Lequel s’exécute ?',
			en: 'Two `case`s of a `select` are ready at the same time. Which one runs?'
		},
		[
			{
				fr: 'Aucun ordre garanti : le runtime en tire un au hasard',
				en: 'No order guaranteed: the runtime picks one at random'
			},
			{ fr: 'Toujours le premier écrit', en: 'Always the first one written' },
			{ fr: 'Toujours le dernier écrit', en: 'Always the last one written' },
			{ fr: 'Les deux, l’un après l’autre', en: 'Both, one after the other' }
		],
		0,
		{
			fr: 'Un `select` tire au sort parmi les `case` prêts : pour une priorité, tenter une réception avec `default` avant le `select` bloquant.',
			en: 'A `select` picks at random among the ready cases: for a priority, try a receive with `default` before the blocking `select`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Avec `func (c Counter) Inc() { c.mu.Lock(); c.n++; c.mu.Unlock() }`, 50 goroutines appellent `c.Inc()`, puis `wg.Wait()`. Que vaut `fmt.Println(c.n)` ?',
			en: 'With `func (c Counter) Inc() { c.mu.Lock(); c.n++; c.mu.Unlock() }`, 50 goroutines call `c.Inc()`, then `wg.Wait()`. What is `fmt.Println(c.n)`?'
		},
		[
			{ fr: '`0` : chaque appel incrémente une copie', en: '`0`: every call increments a copy' },
			{
				fr: '`50` : le verrou sérialise les incréments',
				en: '`50`: the mutex serialises the increments'
			},
			{
				fr: 'Un interblocage : la seconde goroutine attend le verrou',
				en: 'A deadlock: the second goroutine waits for the mutex'
			},
			{
				fr: 'Une erreur de compilation : un mutex ne se copie pas',
				en: 'A compile error: a mutex cannot be copied'
			}
		],
		0,
		{
			fr: 'Un récepteur par valeur copie le struct, mutex compris : chaque appel verrouille et incrémente une copie qui disparaît, `c.n` ne bouge pas.',
			en: 'A value receiver copies the struct, mutex included: every call locks and increments a copy that vanishes, so `c.n` never moves.'
		}
	)
];
