import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme d’un canal', en: 'Sum of a channel' },
		signature: 'func DrainSum(ch chan int) int {',
		prompt: {
			fr: 'Renvoie la somme des valeurs reçues de `ch` jusqu’à ce qu’il soit fermé ; un canal fermé sans valeur vaut 0.',
			en: 'Return the sum of the values received from `ch` until it is closed; a closed channel with no value is 0.'
		},
		examples: [
			[
				'ch := make(chan int, 3)\nch <- 1\nch <- 2\nch <- 3\nclose(ch)\nfmt.Println(DrainSum(ch))',
				'6'
			],
			['ch := make(chan int)\nclose(ch)\nfmt.Println(DrainSum(ch))', '0']
		],
		solution: ['total := 0', 'for v := range ch {', '    total += v', '}', 'return total'].join(
			'\n'
		),
		hints: [
			{
				fr: 'Personne ne fermera le canal après toi : c’est la fin de la réception qui décide, pas une longueur à tester.',
				en: 'Nobody closes the channel after you: the end of the reception decides, not a length you test.'
			},
			{
				fr: '`for v := range ch` s’arrête seul quand le canal est fermé, sans `if` ni `break`.',
				en: '`for v := range ch` stops on its own once the channel is closed, with no `if` and no `break`.'
			}
		],
		why: {
			fr: '`range` sur un canal rend chaque valeur et se termine à la fermeture : un canal fermé et vide sort de la boucle immédiatement, sans réception bloquante.',
			en: '`range` over a channel yields every value and ends at the close: a closed, empty channel leaves the loop at once, with no blocking receive.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Carrés à la demande', en: 'Squares on demand' },
		signature: 'func Squares(n int) <-chan int {',
		prompt: {
			fr: 'Renvoie un canal sur lequel arrivent les carrés de `0` à `n-1` ; c’est la goroutine qui les envoie qui le ferme.',
			en: 'Return a channel that carries the squares from `0` to `n-1`; the goroutine that sends them closes it.'
		},
		examples: [
			['total := 0\nfor v := range Squares(3) {\n    total += v\n}\nfmt.Println(total)', '5'],
			['count := 0\nfor range Squares(0) {\n    count++\n}\nfmt.Println(count)', '0']
		],
		solution: [
			'ch := make(chan int)',
			'go func() {',
			'    for i := 0; i < n; i++ {',
			'        ch <- i * i',
			'    }',
			'    close(ch)',
			'}()',
			'return ch'
		].join('\n'),
		hints: [
			{
				fr: 'Le canal est non tamponné : un envoi attend un récepteur, donc l’émetteur ne peut pas être la goroutine qui renvoie le canal.',
				en: 'The channel is unbuffered: a send waits for a receiver, so the sender cannot be the goroutine that returns the channel.'
			},
			{
				fr: 'Une fonction anonyme lancée par `go` peut remplir le canal ; c’est `close(ch)` qui annonce la fin à l’appelant.',
				en: 'An anonymous function started with `go` can fill the channel; `close(ch)` is what announces the end to the caller.'
			}
		],
		why: {
			fr: 'C’est l’émetteur qui ferme : `range` chez l’appelant sait alors qu’il n’y a plus rien à venir, sans compteur partagé. `n == 0` ferme un canal vide, la boucle de l’appelant ne tourne pas.',
			en: 'The sender closes: `range` in the caller then knows nothing else will come, with no shared counter. `n == 0` closes an empty channel, and the caller’s loop never runs.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compteur partagé', en: 'Shared counter' },
		signature: 'func Count(n int) int {',
		prompt: {
			fr: 'Lance `n` goroutines qui incrémentent chacune une fois le même compteur, attends-les toutes, et renvoie le compte.',
			en: 'Start `n` goroutines that each increment the same counter once, wait for all of them, and return the count.'
		},
		examples: [
			['fmt.Println(Count(5))', '5'],
			['fmt.Println(Count(0))', '0']
		],
		solution: [
			'var mu sync.Mutex',
			'var wg sync.WaitGroup',
			'total := 0',
			'for i := 0; i < n; i++ {',
			'    wg.Add(1)',
			'    go func() {',
			'        defer wg.Done()',
			'        mu.Lock()',
			'        total++',
			'        mu.Unlock()',
			'    }()',
			'}',
			'wg.Wait()',
			'return total'
		].join('\n'),
		hints: [
			{
				fr: 'La goroutine principale doit attendre, sinon elle lit `total` avant la fin des autres.',
				en: 'The main goroutine has to wait, or it reads `total` before the others are done.'
			},
			{
				fr: '`sync.WaitGroup` (un `Add` avant chaque `go`, un `Done` différé dedans, `Wait` après la boucle) et `sync.Mutex` autour de l’incrément.',
				en: '`sync.WaitGroup` (an `Add` before every `go`, a deferred `Done` inside, `Wait` after the loop) and `sync.Mutex` around the increment.'
			}
		],
		why: {
			fr: 'Le verrou rend chaque incrément indivisible et `Wait` bloque jusqu’au retour du compteur à zéro : sans l’un ou l’autre, le résultat dépend de l’entrelacement.',
			en: 'The mutex makes each increment indivisible and `Wait` blocks until the counter is back to zero: without either, the result depends on the interleaving.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Réception sans attendre', en: 'Receive without waiting' },
		signature: 'func TryRecv(ch chan int, fallback int) int {',
		prompt: {
			fr: 'Renvoie la valeur disponible sur `ch` sans jamais bloquer, et `fallback` quand il n’y a rien à recevoir.',
			en: 'Return the value available on `ch` without ever blocking, and `fallback` when there is nothing to receive.'
		},
		examples: [
			['ch := make(chan int, 1)\nch <- 42\nfmt.Println(TryRecv(ch, -1))', '42'],
			['ch := make(chan int)\nfmt.Println(TryRecv(ch, -1))', '-1']
		],
		solution: [
			'select {',
			'    case v := <-ch:',
			'        return v',
			'    default:',
			'        return fallback',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Une réception seule attend un émetteur : il faut une construction qui sache renoncer tout de suite.',
				en: 'A plain receive waits for a sender: you need a construct that can give up at once.'
			},
			{
				fr: '`select` accepte un `default` : c’est la branche qui part quand aucune autre n’est prête, sans attendre.',
				en: '`select` accepts a `default`: it is the branch that runs when no other is ready, without waiting.'
			}
		],
		why: {
			fr: '`default` ne s’exécute que si aucun `case` n’est prêt : c’est le seul moyen de lire un canal sans bloquer, et sur un canal vide il prend `fallback`.',
			en: '`default` runs only when no `case` is ready: it is the only way to read a channel without blocking, and on an empty channel it takes `fallback`.'
		}
	})
];
