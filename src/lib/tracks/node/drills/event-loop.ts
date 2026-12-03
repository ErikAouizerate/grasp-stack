import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Position de la promesse', en: 'Promise position' },
		signature: 'export async function promisePosition(ticks) {',
		prompt: {
			fr: 'Dans un callback, planifie `ticks` appels de `process.nextTick` puis une promesse tenue, et renvoie l’indice auquel la promesse passe dans l’ordre observé.',
			en: 'Inside a callback, schedule `ticks` `process.nextTick` calls then a fulfilled promise, and return the index at which the promise runs in the observed order.'
		},
		examples: [
			['await promisePosition(0)', '0'],
			['await promisePosition(3)', '3']
		],
		solution: [
			'const seen = [];',
			'await new Promise((resolve) => {',
			'  setImmediate(() => {',
			'    for (let i = 0; i < ticks; i += 1) process.nextTick(() => seen.push("tick"));',
			'    Promise.resolve().then(() => seen.push("promise"));',
			'    setImmediate(resolve);',
			'  });',
			'});',
			'return seen.indexOf("promise");'
		].join('\n'),
		hints: [
			{
				fr: 'Les deux files ne sont pas vidées ensemble : celle des `nextTick` passe avant les microtâches, si bien que la place de la promesse dépend du nombre de ticks déjà en file.',
				en: 'The two queues are not drained together: the `nextTick` one runs before the microtasks, so the promise’s place depends on how many ticks are already queued.'
			},
			{
				fr: '`process.nextTick` planifie dans sa propre file, `Promise.resolve().then` dans celle des microtâches ; construis un tableau des passages et lis-y l’indice.',
				en: '`process.nextTick` queues into its own list, `Promise.resolve().then` into the microtask one; build an array of the runs and read the index in it.'
			}
		],
		why: {
			fr: 'La file `nextTick` est vidée jusqu’à être vide avant la première microtâche : la promesse passe donc toujours après tous les ticks déjà en file, quel que soit leur nombre.',
			en: 'The `nextTick` queue is drained to emptiness before the first microtask: the promise therefore always runs after every tick already queued, however many there are.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Deux boucles qui se relaient', en: 'Two workers taking turns' },
		signature: 'export async function interleave(steps) {',
		prompt: {
			fr: 'Fais avancer deux boucles `async` de `steps` étapes chacune, qui poussent `<nom><étape>` dans un tableau : renvoie le tableau dans l’ordre observé.',
			en: 'Drive two `async` loops of `steps` steps each, pushing `<name><step>` into an array: return the array in the observed order.'
		},
		examples: [
			['await interleave(2)', '["a0","b0","a1","b1"]'],
			['await interleave(0)', '[]']
		],
		solution: [
			'const seen = [];',
			'const worker = async (name) => {',
			'  for (let i = 0; i < steps; i += 1) {',
			'    seen.push(`${name}${i}`);',
			'    await null;',
			'  }',
			'};',
			'await Promise.all([worker("a"), worker("b")]);',
			'return seen;'
		].join('\n'),
		hints: [
			{
				fr: 'Les deux boucles avancent en même temps : chaque `await` rend la main, donc l’autre boucle place son étape avant que la première reprenne.',
				en: 'The two loops make progress at the same time: every `await` yields, so the other loop places its step before the first one resumes.'
			},
			{
				fr: '`await null` suffit à passer par la file de microtâches, et `Promise.all` sur les deux boucles rend la main quand elles ont fini.',
				en: '`await null` is enough to go through the microtask queue, and `Promise.all` over both loops yields when they are done.'
			}
		],
		why: {
			fr: '`await` suspend la boucle courante et rend la main : les deux travailleurs alternent étape par étape, ce qu’une boucle `for` sans `await` ne ferait pas.',
			en: '`await` suspends the current loop and yields: the two workers alternate step by step, which a `for` loop without `await` would never do.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Chaînes entrelacées', en: 'Interleaved chains' },
		signature: 'export async function chainOrder(chains) {',
		prompt: {
			fr: 'Lance `chains` chaînes de deux `.then` chacune (le nom de la chaîne est `a`, `b`, `c`…), pousse `<nom>1` puis `<nom>2`, et renvoie l’ordre observé.',
			en: 'Start `chains` chains of two `.then` each (named `a`, `b`, `c`…), push `<name>1` then `<name>2`, and return the observed order.'
		},
		examples: [
			['await chainOrder(2)', '["a1","b1","a2","b2"]'],
			['await chainOrder(1)', '["a1","a2"]']
		],
		solution: [
			'const seen = [];',
			'for (let i = 0; i < chains; i += 1) {',
			'  const name = String.fromCharCode(97 + i);',
			'  Promise.resolve().then(() => seen.push(`${name}1`)).then(() => seen.push(`${name}2`));',
			'}',
			'await new Promise((resolve) => setImmediate(resolve));',
			'return seen;'
		].join('\n'),
		hints: [
			{
				fr: 'Un `.then` planifie la suite sans la lancer : les deuxièmes étages passent après tous les premiers, pas après leur propre premier.',
				en: 'A `.then` queues its continuation without running it: the second stages run after every first stage, not right after their own.'
			},
			{
				fr: 'Toutes les microtâches en file sont vidées avant la phase suivante : un `setImmediate` suffit à attendre la fin des chaînes.',
				en: 'Every queued microtask is drained before the next phase: one `setImmediate` is enough to wait for the chains to finish.'
			}
		],
		why: {
			fr: 'La file de microtâches est FIFO : `a2` n’entre en file qu’après le premier étage de `a`, donc après `b1`, et les chaînes s’entrelacent.',
			en: 'The microtask queue is FIFO: `a2` only gets queued after `a`’s first stage, hence after `b1`, so the chains interleave.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tick depuis une microtâche', en: 'Tick from a microtask' },
		signature: 'export async function lateTick(before) {',
		prompt: {
			fr: 'Dans un callback, planifie `before` promesses qui ne poussent rien, puis une promesse qui pousse `tick` et y planifie un `process.nextTick`. Renvoie l’ordre observé, avec `then<i>` pour les autres.',
			en: 'Inside a callback, schedule `before` promises that push nothing, then one that pushes `tick` and queues a `process.nextTick` from there. Return the observed order, with `then<i>` for the others.'
		},
		examples: [
			['await lateTick(1)', '["tick","then0","nextTick"]'],
			['await lateTick(0)', '["tick","nextTick"]']
		],
		solution: [
			'const seen = [];',
			'await new Promise((resolve) => {',
			'  setImmediate(() => {',
			'    Promise.resolve().then(() => {',
			'      seen.push("tick");',
			'      process.nextTick(() => seen.push("nextTick"));',
			'    });',
			'    for (let i = 0; i < before; i += 1) Promise.resolve().then(() => seen.push(`then${i}`));',
			'    setImmediate(resolve);',
			'  });',
			'});',
			'return seen;'
		].join('\n'),
		hints: [
			{
				fr: 'Planifié depuis une microtâche, un `nextTick` n’a plus la priorité qu’il a depuis un callback : il attend que la file de microtâches soit vide.',
				en: 'Queued from a microtask, a `nextTick` loses the priority it has from a callback: it waits for the microtask queue to empty.'
			},
			{
				fr: '`process.nextTick` alimente une file, `Promise.resolve().then` et `queueMicrotask` une autre : c’est l’ordre entre ces deux files que tu observes.',
				en: '`process.nextTick` feeds one queue, `Promise.resolve().then` and `queueMicrotask` another: what you observe is the order between those two queues.'
			}
		],
		why: {
			fr: 'La file de microtâches est vidée jusqu’au bout avant que la file `nextTick` ne reprenne : un tick planifié depuis une microtâche passe après toutes les autres microtâches.',
			en: 'The microtask queue is drained to the end before the `nextTick` queue resumes: a tick queued from a microtask runs after every other microtask.'
		}
	})
];
