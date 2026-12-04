import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Bascule', en: 'Toggle' },
		signature: 'export function useToggle(initial = false) {',
		prompt: {
			fr: 'Rends `[value, toggle]` : une valeur initialisée par `initial`, et une fonction stable qui l’inverse sans lire la valeur du rendu.',
			en: 'Return `[value, toggle]`: a value initialised by `initial`, and a stable function that flips it without reading the render’s value.'
		},
		examples: [
			[
				`function Probe() {
  const [on, toggle] = useToggle();
  return h('button', { onClick: () => toggle() }, on ? 'on' : 'off');
}
const v = await mount(h(Probe));
await v.click('button');
return v.text();`,
				'"on"'
			],
			[
				`function Probe() {
  const [on, toggle] = useToggle(true);
  return h('button', { onClick: () => toggle() }, on ? 'on' : 'off');
}
const v = await mount(h(Probe));
await v.click('button');
return v.text();`,
				'"off"'
			]
		],
		solution:
			'const [on, setOn] = useState(initial);\nreturn [on, () => setOn((value) => !value)];',
		hints: [
			{
				fr: 'La bascule ne doit pas dépendre de la valeur lue au rendu, sinon deux clics rapides dans la même fermeture se perdent.',
				en: 'The toggle must not depend on the value read at render, or two quick clicks in the same closure lose one.'
			},
			{
				fr: 'La forme fonction de `setOn` reçoit la valeur courante : `setOn((value) => !value)`.',
				en: 'The functional form of `setOn` receives the current value: `setOn((value) => !value)`.'
			}
		],
		why: {
			fr: 'Une mise à jour fonctionnelle lit la valeur au moment de l’application : le setter reste stable et une rafale de clics s’additionne au lieu de s’écraser.',
			en: 'A functional update reads the value when it is applied: the setter stays stable and a burst of clicks adds up instead of overwriting itself.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur précédente', en: 'Previous value' },
		signature: 'export function usePrevious(value) {',
		prompt: {
			fr: 'Rends la valeur du rendu précédent, et `undefined` au premier rendu.',
			en: 'Return the previous render’s value, and `undefined` on the first render.'
		},
		examples: [
			[
				`function Probe({ value }) {
  return h('i', null, usePrevious(value) ?? 'none');
}
const v = await mount(h(Probe, { value: 'a' }));
return v.text();`,
				'"none"'
			],
			[
				`function Probe({ value }) {
  return h('i', null, usePrevious(value) ?? 'none');
}
const v = await mount(h(Probe, { value: 'a' }));
await v.rerender(h(Probe, { value: 'b' }));
await v.rerender(h(Probe, { value: 'c' }));
return v.text();`,
				'"b"'
			]
		],
		solution:
			'const ref = useRef();\nuseEffect(() => {\n  ref.current = value;\n}, [value]);\nreturn ref.current;',
		hints: [
			{
				fr: 'La valeur précédente doit survivre au rendu sans provoquer de rendu : c’est un travail de boîte mutable.',
				en: 'The previous value must survive the render without triggering one: that is a mutable box’s job.'
			},
			{
				fr: 'Un `useRef` initialement vide, écrit par un `useEffect` qui dépend de `value`, est relu au rendu suivant.',
				en: 'A `useRef` starting empty, written by a `useEffect` depending on `value`, is read back on the next render.'
			}
		],
		why: {
			fr: 'L’effet s’exécute après le rendu : pendant le rendu suivant, la ref contient encore la valeur de la fois d’avant, ce qui donne exactement « précédent ».',
			en: 'The effect runs after the render: during the next render the ref still holds the value from the time before, which is exactly “previous”.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur retardée', en: 'Delayed value' },
		signature: 'export function useDebounced(value, delay) {',
		prompt: {
			fr: 'Rends `value` seulement après `delay` millisecondes sans nouveau changement ; un changement plus tôt annule le précédent.',
			en: 'Return `value` only after `delay` milliseconds without a new change; an earlier change cancels the previous one.'
		},
		examples: [
			[
				`function Probe({ value }) {
  return h('span', null, useDebounced(value, 10));
}
const v = await mount(h(Probe, { value: 'a' }));
await v.rerender(h(Probe, { value: 'b' }));
const before = v.text();
await v.flush(20);
return [before, v.text()];`,
				'["a","b"]'
			],
			[
				`function Probe({ value }) {
  return h('span', null, useDebounced(value, 10));
}
const v = await mount(h(Probe, { value: 'a' }));
await v.rerender(h(Probe, { value: 'b' }));
await v.rerender(h(Probe, { value: 'c' }));
await v.flush(20);
return v.text();`,
				'"c"'
			]
		],
		solution:
			'const [shown, setShown] = useState(value);\nuseEffect(() => {\n  const id = setTimeout(() => setShown(value), delay);\n  return () => clearTimeout(id);\n}, [value, delay]);\nreturn shown;',
		hints: [
			{
				fr: 'Un retard qui doit s’annuler est une minuterie dont le nettoyage défait la précédente.',
				en: 'A delay that must cancel itself is a timer whose cleanup undoes the previous one.'
			},
			{
				fr: '`setTimeout` dans l’effet, `clearTimeout` dans la fonction de nettoyage, les deux dépendances en tableau.',
				en: '`setTimeout` in the effect, `clearTimeout` in the cleanup function, both dependencies in the array.'
			}
		],
		why: {
			fr: 'Le nettoyage court avant chaque nouvel effet : la minuterie en attente est annulée, donc seule la dernière valeur arrive à échéance.',
			en: 'Cleanup runs before each new effect: the pending timer is cancelled, so only the last value reaches its deadline.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compteur borné', en: 'Clamped counter' },
		signature: 'export function useCounter({ min = 0, max = 10 } = {}) {',
		prompt: {
			fr: 'Rends `[count, inc, dec]` : le compteur démarre à `min`, et les deux fonctions le déplacent d’un cran sans jamais sortir de `[min, max]`.',
			en: 'Return `[count, inc, dec]`: the counter starts at `min`, and both functions move it by one without ever leaving `[min, max]`.'
		},
		examples: [
			[
				`function Probe() {
  const [count, inc] = useCounter({ min: 1, max: 3 });
  return h('div', null,
    h('button', { onClick: inc }, '+'),
    h('span', null, count));
}
const v = await mount(h(Probe));
await v.click('button');
await v.click('button');
await v.click('button');
return v.text();`,
				'"+3"'
			],
			[
				`function Probe() {
  const [count, inc, dec] = useCounter({ min: 1, max: 3 });
  return h('div', null,
    h('button', { onClick: inc }, '+'),
    h('button', { onClick: dec }, '-'),
    h('span', null, count));
}
const v = await mount(h(Probe));
const [, minus] = v.findAll('button');
await v.click(minus);
await v.click(minus);
return v.text();`,
				'"+-1"'
			]
		],
		solution:
			'const [count, setCount] = useState(min);\nreturn [\n  count,\n  () => setCount((value) => Math.min(value + 1, max)),\n  () => setCount((value) => Math.max(value - 1, min))\n];',
		hints: [
			{
				fr: 'Les bornes ne doivent pas être lues dans la fermeture du rendu : la mise à jour reçoit la valeur courante.',
				en: 'The bounds must not be read from the render’s closure: the update receives the current value.'
			},
			{
				fr: '`Math.min(value + 1, max)` et `Math.max(value - 1, min)` dans la forme fonction du setter.',
				en: '`Math.min(value + 1, max)` and `Math.max(value - 1, min)` inside the setter’s functional form.'
			}
		],
		why: {
			fr: 'Le serrage se fait dans la mise à jour, pas à l’affichage : l’état lui-même reste dans les bornes, et un clic de trop est simplement sans effet.',
			en: 'Clamping happens in the update, not at display time: the state itself stays within bounds, and one extra click simply has no effect.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Dernier gestionnaire', en: 'Latest handler' },
		signature: 'export function useEventCallback(handler) {',
		prompt: {
			fr: 'Rends une fonction d’identité stable qui appelle toujours le dernier `handler` reçu, même quand on l’appelle après plusieurs rendus.',
			en: 'Return a function with a stable identity that always calls the latest `handler`, even when called after several renders.'
		},
		examples: [
			[
				`let captured;
function Probe({ a }) {
  captured = useEventCallback(() => a);
  return h('i', null, a);
}
const v = await mount(h(Probe, { a: 1 }));
const first = captured;
await v.rerender(h(Probe, { a: 2 }));
return [captured === first, captured()];`,
				'[true,2]'
			],
			[
				`let captured;
function Probe({ a }) {
  captured = useEventCallback(() => a);
  return h('i', null, a);
}
const v = await mount(h(Probe, { a: 1 }));
const first = captured;
await v.rerender(h(Probe, { a: 5 }));
return [captured === first, captured()];`,
				'[true,5]'
			]
		],
		solution:
			'const ref = useRef(handler);\nuseLayoutEffect(() => {\n  ref.current = handler;\n});\nreturn useCallback((...args) => ref.current(...args), []);',
		hints: [
			{
				fr: 'Deux contraintes opposées : l’identité ne doit pas bouger, la cible doit être à jour. Une boîte stable et un contenu réécrit à chaque rendu les tiennent toutes les deux.',
				en: 'Two opposite constraints: the identity must not move, the target must be current. A stable box with content rewritten on every render holds both.'
			},
			{
				fr: 'Une ref mise à jour par `useLayoutEffect` sans tableau, et une `useCallback` à dépendances vides qui lit `ref.current`.',
				en: 'A ref updated by `useLayoutEffect` with no array, and a `useCallback` with empty dependencies reading `ref.current`.'
			}
		],
		why: {
			fr: 'La fonction rendue est créée une fois et ne lit que la ref : sa fermeture ne vieillit pas, et la ref, réécrite après chaque commit, porte la dernière version du gestionnaire.',
			en: 'The returned function is created once and reads only the ref: its closure never goes stale, and the ref, rewritten after every commit, carries the handler’s latest version.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Intervalle déclaratif', en: 'Declarative interval' },
		signature: 'export function useInterval(callback, delay) {',
		prompt: {
			fr: 'Appelle `callback` toutes les `delay` millisecondes, avec le dernier `callback` reçu, et arrête tout quand `delay` est `null`.',
			en: 'Call `callback` every `delay` milliseconds, with the latest `callback`, and stop everything when `delay` is `null`.'
		},
		examples: [
			[
				`function Probe({ delay }) {
  const [n, setN] = useState(0);
  useInterval(() => setN((value) => value + 1), delay);
  return h('i', null, n);
}
const v = await mount(h(Probe, { delay: 10 }));
await v.flush(35);
return Number(v.text()) >= 2;`,
				'true'
			],
			[
				`function Probe({ delay }) {
  const [n, setN] = useState(0);
  useInterval(() => setN((value) => value + 1), delay);
  return h('i', null, n);
}
const v = await mount(h(Probe, { delay: 10 }));
await v.flush(15);
await v.rerender(h(Probe, { delay: null }));
const paused = Number(v.text());
await v.flush(25);
return Number(v.text()) === paused;`,
				'true'
			]
		],
		solution:
			'const saved = useRef(callback);\nuseLayoutEffect(() => {\n  saved.current = callback;\n}, [callback]);\nuseEffect(() => {\n  if (delay == null) return;\n  const id = setInterval(() => saved.current(), delay);\n  return () => clearInterval(id);\n}, [delay]);',
		hints: [
			{
				fr: 'Relancer l’intervalle à chaque rendu le remet à zéro ; ne jamais le relancer fige le callback du premier rendu. Il faut séparer les deux.',
				en: 'Restarting the interval on every render resets it; never restarting it freezes the first render’s callback. The two must be separated.'
			},
			{
				fr: 'Un `useEffect` qui ne dépend que de `delay` installe et nettoie l’intervalle ; une ref mise à jour à chaque commit porte le callback courant.',
				en: 'A `useEffect` depending only on `delay` installs and cleans the interval; a ref updated on every commit carries the current callback.'
			}
		],
		why: {
			fr: 'L’effet ne dépend que de `delay` : l’intervalle survit aux rendus et n’est remplacé que si le rythme change, tandis que la ref évite d’être figé sur la première fermeture.',
			en: 'The effect depends only on `delay`: the interval survives renders and is only replaced when the rhythm changes, while the ref keeps it from freezing on the first closure.'
		}
	})
];
