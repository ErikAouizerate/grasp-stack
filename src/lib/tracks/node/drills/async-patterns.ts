import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Statuts de chaque promesse', en: 'Status of every promise' },
		signature: 'export async function outcomes(promises) {',
		prompt: {
			fr: 'Attends toutes les promesses reçues, échecs compris, et renvoie un tableau de leurs statuts : `fulfilled` ou `rejected`, sans jamais rejeter.',
			en: 'Wait for every promise received, failures included, and return an array of their statuses: `fulfilled` or `rejected`, without ever rejecting.'
		},
		examples: [
			[
				"await outcomes([Promise.resolve(1), Promise.reject('boom')])",
				'["fulfilled","rejected"]'
			],
			['await outcomes([])', '[]']
		],
		solution: [
			'const results = await Promise.allSettled(promises);',
			'return results.map((result) => result.status);'
		].join('\n'),
		hints: [
			{
				fr: '`Promise.all` s’arrête au premier échec : il te faut la variante qui attend chaque promesse et rend une entrée par promesse.',
				en: '`Promise.all` stops on the first failure: you need the variant that waits for every promise and returns one entry per promise.'
			},
			{
				fr: '`Promise.allSettled` ne rejette jamais et donne un `status` par entrée, dans l’ordre des arguments.',
				en: '`Promise.allSettled` never rejects and gives one `status` per entry, in argument order.'
			}
		],
		why: {
			fr: '`all` et `allSettled` répondent à deux questions différentes : `all` échoue au premier rejet, `allSettled` rend le sort de chaque promesse et ne rejette jamais.',
			en: '`all` and `allSettled` answer two different questions: `all` fails on the first rejection, `allSettled` reports the fate of each promise and never rejects.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une tâche à la fois', en: 'One task at a time' },
		signature: 'export async function sequential(tasks) {',
		prompt: {
			fr: 'Lance les fabriques de tâches une par une, et renvoie `{ results, peak }` : les résultats dans l’ordre reçu, et le nombre maximum de tâches en vol en même temps.',
			en: 'Start the task factories one at a time, and return `{ results, peak }`: the results in the order received, and the maximum number of tasks in flight at once.'
		},
		examples: [
			['await sequential([() => 1, async () => 2])', '{"results":[1,2],"peak":1}'],
			['await sequential([])', '{"results":[],"peak":0}']
		],
		solution: [
			'const results = [];',
			'let active = 0;',
			'let peak = 0;',
			'for (const task of tasks) {',
			'  active += 1;',
			'  peak = Math.max(peak, active);',
			'  results.push(await task());',
			'  active -= 1;',
			'}',
			'return { results, peak };'
		].join('\n'),
		hints: [
			{
				fr: 'Lancer toutes les fabriques puis attendre `Promise.all` donnerait la même liste de résultats mais le double de tâches en vol : c’est `await` qui doit tenir le compteur à un.',
				en: 'Starting every factory then awaiting `Promise.all` would give the same list of results but twice the tasks in flight: `await` has to hold the counter at one.'
			},
			{
				fr: '`await` dans une boucle `for…of` suspend l’itération courante : la tâche suivante ne démarre qu’ici, jamais en parallèle.',
				en: '`await` inside a `for…of` loop suspends the current iteration: the next task only starts here, never in parallel.'
			}
		],
		why: {
			fr: '`await` dans une boucle sérialise : une seule tâche tourne à la fois, là où un `map` de fabriques sous `Promise.all` les lancerait toutes d’un coup.',
			en: '`await` in a loop serialises: only one task runs at a time, where a `map` of factories under `Promise.all` would start them all at once.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Attendre avec un signal', en: 'Wait with a signal' },
		signature: 'export async function untilAborted(signal, promise) {',
		prompt: {
			fr: 'Rends la valeur de `promise` si elle arrive la première ; si `signal` est ou est déjà passé à `aborted`, rejette avec sa `reason`.',
			en: 'Resolve with the value of `promise` if it arrives first; if `signal` aborts, or is already aborted, reject with its `reason`.'
		},
		examples: [
			["await untilAborted(AbortSignal.timeout(60_000), Promise.resolve('ok'))", '"ok"'],
			['await untilAborted(AbortSignal.abort(), Promise.resolve("ok"))', 'AbortError']
		],
		solution: [
			'const aborted = new Promise((resolve, reject) => {',
			'  if (signal.aborted) {',
			'    reject(signal.reason);',
			'    return;',
			'  }',
			'  signal.addEventListener("abort", () => reject(signal.reason), { once: true });',
			'});',
			'return Promise.race([aborted, promise]);'
		].join('\n'),
		hints: [
			{
				fr: 'L’ordre des deux promesses dans la course compte quand les deux sont déjà réglées, et un signal déjà annulé n’émettra jamais d’événement.',
				en: 'The order of the two promises in the race matters when both are already settled, and an already-aborted signal will never emit an event.'
			},
			{
				fr: '`signal.aborted` se lit tout de suite, `signal.addEventListener("abort", …)` pour la suite, et `Promise.race` départage les deux.',
				en: '`signal.aborted` is read right away, `signal.addEventListener("abort", …)` covers the rest, and `Promise.race` settles the match.'
			}
		],
		why: {
			fr: 'Un signal n’annule rien par lui-même : c’est une course entre la promesse et l’événement `abort` qui rend la main, et `signal.reason` porte la cause du rejet.',
			en: 'A signal cancels nothing by itself: a race between the promise and the `abort` event yields, and `signal.reason` carries the cause of the rejection.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Plafond de parallélisme', en: 'Concurrency ceiling' },
		signature: 'export async function mapLimit(items, limit, task) {',
		prompt: {
			fr: 'Applique `task` à chaque élément, jamais plus de `limit` appels en vol, et renvoie `{ results, peak }` : les résultats dans l’ordre des éléments et le pic réel de parallélisme.',
			en: 'Apply `task` to every item, never more than `limit` calls in flight, and return `{ results, peak }`: the results in item order and the actual concurrency peak.'
		},
		examples: [
			['await mapLimit([1, 2, 3, 4], 2, async (n) => n * 2)', '{"results":[2,4,6,8],"peak":2}'],
			['await mapLimit([], 2, async (n) => n)', '{"results":[],"peak":0}']
		],
		solution: [
			'const results = new Array(items.length);',
			'let next = 0;',
			'let active = 0;',
			'let peak = 0;',
			'const worker = async () => {',
			'  while (next < items.length) {',
			'    const index = next;',
			'    next += 1;',
			'    active += 1;',
			'    peak = Math.max(peak, active);',
			'    results[index] = await task(items[index]);',
			'    active -= 1;',
			'  }',
			'};',
			'const workers = Math.min(limit, items.length);',
			'await Promise.all(Array.from({ length: workers }, worker));',
			'return { results, peak };'
		].join('\n'),
		hints: [
			{
				fr: '`Promise.all(items.map(task))` ignore le plafond : il faut un nombre fixe de travailleurs qui piochent le prochain indice, et l’indice doit être réservé avant le premier `await`.',
				en: '`Promise.all(items.map(task))` ignores the ceiling: you need a fixed set of workers pulling the next index, and the index has to be reserved before the first `await`.'
			},
			{
				fr: 'Un compteur `next` partagé, `Array.from({ length: Math.min(limit, items.length) })` de travailleurs, et `results[index]` pour garder l’ordre des éléments.',
				en: 'A shared `next` counter, `Array.from({ length: Math.min(limit, items.length) })` workers, and `results[index]` to keep the item order.'
			}
		],
		why: {
			fr: 'Chaque travailleur ne reprend un élément qu’une fois le précédent terminé : le pic vaut donc `min(limit, items.length)`, et il est mesuré côté tâche, pas dans `Promise.all`.',
			en: 'A worker only takes another item once the previous one is done: the peak therefore is `min(limit, items.length)`, and it is measured on the task side, not in `Promise.all`.'
		}
	})
];
