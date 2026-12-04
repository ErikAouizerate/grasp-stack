import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Titre synchronisé', en: 'Synchronised title' },
		signature: 'export function Title({ label }) {',
		prompt: {
			fr: 'Recopie `label` dans `document.title` à chaque changement, et ne rends rien.',
			en: 'Copy `label` into `document.title` on every change, and render nothing.'
		},
		examples: [
			['const v = await mount(h(Title, { label: "grasp" })); return document.title;', '"grasp"'],
			[
				'const v = await mount(h(Title, { label: "a" })); await v.rerender(h(Title, { label: "b" })); return document.title;',
				'"b"'
			]
		],
		solution: 'useEffect(() => {\n  document.title = label;\n}, [label]);\nreturn null;',
		hints: [
			{
				fr: 'Écrire dans le document est un effet de bord : cela n’a pas sa place dans le corps du rendu.',
				en: 'Writing to the document is a side effect: it has no place in the render body.'
			},
			{
				fr: 'Un `useEffect` qui dépend de `label` couvre le montage et chaque nouvelle valeur.',
				en: 'A `useEffect` depending on `label` covers the mount and every new value.'
			}
		],
		why: {
			fr: 'Le titre appartient au DOM, pas à l’arbre React : un effet le met à jour après le commit, et la dépendance évite d’écrire à chaque rendu inutile.',
			en: 'The title belongs to the DOM, not the React tree: an effect updates it after the commit, and the dependency avoids writing on every needless render.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Touche pressée', en: 'Key pressed' },
		signature: 'export function Tracker() {',
		prompt: {
			fr: 'Affiche la dernière touche pressée dans la fenêtre, et retire l’écouteur au démontage.',
			en: 'Render the last key pressed on the window, and remove the listener on unmount.'
		},
		examples: [
			[
				`const v = await mount(h(Tracker));
await act(async () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
});
return v.text();`,
				'"x"'
			],
			[
				`const first = await mount(h(Tracker));
const second = await mount(h(Tracker));
await act(async () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'y' }));
});
return [first.text(), second.text()];`,
				'["y","y"]'
			]
		],
		solution:
			"const [last, setLast] = useState('none');\nuseEffect(() => {\n  const onKey = (event) => setLast(event.key);\n  window.addEventListener('keydown', onKey);\n  return () => window.removeEventListener('keydown', onKey);\n}, []);\nreturn h('i', null, last);",
		hints: [
			{
				fr: 'L’écouteur survit au composant : c’est la fonction de nettoyage qui le retire, pas React.',
				en: 'The listener outlives the component: the cleanup function removes it, not React.'
			},
			{
				fr: '`window.addEventListener` dans l’effet, `window.removeEventListener` en retour, avec `[]` : l’abonnement est posé une fois.',
				en: '`window.addEventListener` in the effect, `window.removeEventListener` as its return, with `[]`: the subscription is set once.'
			}
		],
		why: {
			fr: 'Le nettoyage rend l’effet réversible : deux instances gardent deux écouteurs, et un démontage n’en laisse aucun derrière lui.',
			en: 'Cleanup makes the effect reversible: two instances keep two listeners, and an unmount leaves none behind.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Dernière requête', en: 'Last request' },
		signature: 'export function Result({ id }) {',
		setup: [
			"const api = (id) => new Promise((resolve) => setTimeout(() => resolve('data-' + id), id === 1 ? 30 : 5));"
		],
		prompt: {
			fr: 'Affiche le résultat de `api(id)` pour l’`id` courant — `loading` avant — et ignore la réponse d’un `id` qui n’est plus affiché.',
			en: 'Render `api(id)`’s result for the current `id` — `loading` before — and ignore the response of an `id` that is no longer displayed.'
		},
		examples: [
			[
				`const v = await mount(h(Result, { id: 1 }));
await v.rerender(h(Result, { id: 2 }));
await v.flush(50);
return v.text();`,
				'"data-2"'
			],
			[
				`const v = await mount(h(Result, { id: 2 }));
const before = v.text();
await v.flush(20);
return [before, v.text()];`,
				'["loading","data-2"]'
			]
		],
		solution:
			"const [data, setData] = useState(null);\nuseEffect(() => {\n  let live = true;\n  api(id).then((value) => {\n    if (live) setData(value);\n  });\n  return () => {\n    live = false;\n  };\n}, [id]);\nreturn h('i', null, data ?? 'loading');",
		hints: [
			{
				fr: 'Deux requêtes en vol ne reviennent pas dans l’ordre : c’est l’effet qui décide quelle réponse a encore le droit d’écrire.',
				en: 'Two in-flight requests do not return in order: the effect decides which response is still allowed to write.'
			},
			{
				fr: 'Un drapeau local à l’effet, passé à `false` dans le nettoyage, suffit à jeter la réponse périmée.',
				en: 'A flag local to the effect, set to `false` in cleanup, is enough to discard the stale response.'
			}
		],
		why: {
			fr: 'Le nettoyage court quand `id` change : la requête du rendu précédent est marquée morte, donc sa réponse tardive n’écrase plus la plus récente.',
			en: 'Cleanup runs when `id` changes: the previous render’s request is marked dead, so its late response no longer overwrites the most recent one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Focus au montage', en: 'Focus on mount' },
		signature: 'export function Search() {',
		prompt: {
			fr: 'Rends un `<input>` et donne-lui le focus dès son montage, sans le reprendre aux rendus suivants.',
			en: 'Render an `<input>` and give it focus as soon as it mounts, without taking it back on later renders.'
		},
		examples: [
			['const v = await mount(h(Search)); return document.activeElement.tagName;', '"INPUT"'],
			[
				'const v = await mount(h(Search)); await v.rerender(h(Search)); return document.activeElement.tagName;',
				'"INPUT"'
			]
		],
		solution:
			"const ref = useRef(null);\nuseEffect(() => {\n  ref.current.focus();\n}, []);\nreturn h('input', { ref, 'aria-label': 'search' });",
		hints: [
			{
				fr: 'Le nœud DOM n’existe qu’après le commit : le focus se pose dans un effet, pas dans le rendu.',
				en: 'The DOM node only exists after the commit: focus is set in an effect, not during render.'
			},
			{
				fr: 'Une `ref` sur l’input, et un `useEffect` avec `[]` qui appelle `ref.current.focus()`.',
				en: 'A `ref` on the input, and a `useEffect` with `[]` calling `ref.current.focus()`.'
			}
		],
		why: {
			fr: '`[]` borne le focus au montage : un effet sans tableau volerait le focus à chaque frappe, puisque chaque rendu le replacerait.',
			en: '`[]` limits focus to mount: an effect with no array would steal focus on every keystroke, since every render would put it back.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Avant le suivant', en: 'Before the next one' },
		signature: 'export function Tracked({ id, onEffect }) {',
		prompt: {
			fr: 'Signale `mount:<id>` à l’entrée et `cleanup:<id>` à la sortie. Un changement d’`id` doit nettoyer l’ancien avant de monter le nouveau, et un rendu avec le même `id` ne doit rien signaler.',
			en: 'Report `mount:<id>` on entry and `cleanup:<id>` on exit. An `id` change must clean up the old one before mounting the new one, and a render with the same `id` must report nothing.'
		},
		examples: [
			[
				`const log = [];
const track = (entry) => log.push(entry);
const v = await mount(h(Tracked, { id: 'a', onEffect: track }));
await v.rerender(h(Tracked, { id: 'b', onEffect: track }));
await v.unmount();
return log;`,
				'["mount:a","cleanup:a","mount:b","cleanup:b"]'
			],
			[
				`const log = [];
const track = (entry) => log.push(entry);
const v = await mount(h(Tracked, { id: 'a', onEffect: track }));
await v.rerender(h(Tracked, { id: 'a', onEffect: track }));
await v.unmount();
return log;`,
				'["mount:a","cleanup:a"]'
			]
		],
		solution:
			"useEffect(() => {\n  onEffect('mount:' + id);\n  return () => onEffect('cleanup:' + id);\n}, [id]);\nreturn h('i', null, id);",
		hints: [
			{
				fr: 'Le nettoyage n’est pas un « au démontage » : il court aussi avant la réexécution de l’effet, ce qui donne exactement l’ordre demandé.',
				en: 'Cleanup is not “on unmount”: it also runs before the effect replays, which gives exactly the requested order.'
			},
			{
				fr: '`id` en dépendance, `onEffect` supposé stable ; la fonction renvoyée referme l’`id` de son rendu.',
				en: '`id` as the dependency, `onEffect` assumed stable; the returned function closes over its own render’s `id`.'
			}
		],
		why: {
			fr: 'Les dépendances décident des exécutions : quand `id` change, React nettoie l’ancienne exécution puis monte la nouvelle, et un rendu identique ne touche à rien.',
			en: 'Dependencies decide executions: when `id` changes, React cleans up the old run then mounts the new one, and an identical render touches nothing.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Sans doublon', en: 'No duplicate' },
		signature: 'export function Seen({ value }) {',
		prompt: {
			fr: 'Garde la liste des valeurs vues, dans l’ordre, sans doublon consécutif, et affiche-les séparées par `,`. Le composant doit supporter deux exécutions d’effet au montage sans dupliquer.',
			en: 'Keep the list of values seen, in order, with no consecutive duplicate, and render them separated by `,`. The component must survive two effect runs on mount without duplicating.'
		},
		examples: [
			[
				`const v = await mount(h(StrictMode, null, h(Seen, { value: 'a' })));
await v.rerender(h(StrictMode, null, h(Seen, { value: 'b' })));
return v.text();`,
				'"a,b"'
			],
			[
				`const v = await mount(h(StrictMode, null, h(Seen, { value: 'a' })));
await v.rerender(h(StrictMode, null, h(Seen, { value: 'a' })));
return v.text();`,
				'"a"'
			]
		],
		solution:
			"const [seen, setSeen] = useState([]);\nuseEffect(() => {\n  setSeen((list) => (list[list.length - 1] === value ? list : [...list, value]));\n}, [value]);\nreturn h('i', null, seen.join(','));",
		hints: [
			{
				fr: 'Le montage en `StrictMode` exécute l’effet deux fois : une mise à jour qui ajoute sans regarder produit un doublon.',
				en: 'Mounting under `StrictMode` runs the effect twice: an update that appends blindly produces a duplicate.'
			},
			{
				fr: 'La forme fonction de `setSeen` reçoit la liste courante : compare son dernier élément et renvoie la même liste si rien ne change.',
				en: 'The functional form of `setSeen` receives the current list: compare its last element and return the same list when nothing changes.'
			}
		],
		why: {
			fr: 'Renvoyer la liste reçue quand la valeur est déjà la dernière fait sortir React par `Object.is` : la deuxième exécution ne re-rend pas, et le doublon n’existe jamais.',
			en: 'Returning the received list when the value is already the last makes React bail out through `Object.is`: the second run does not re-render, and the duplicate never exists.'
		}
	})
];
