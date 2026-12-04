import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Nom du nœud', en: 'Node name' },
		signature: 'export function Inspector({ as }) {',
		prompt: {
			fr: 'Rends un élément du type `as`, et affiche son `tagName` une fois monté.',
			en: 'Render an element of type `as`, and display its `tagName` once mounted.'
		},
		examples: [
			["const v = await mount(h(Inspector, { as: 'div' })); return v.text();", '"DIV"'],
			["const v = await mount(h(Inspector, { as: 'section' })); return v.text();", '"SECTION"']
		],
		solution:
			"const ref = useRef(null);\nconst [tag, setTag] = useState('');\nuseEffect(() => {\n  setTag(ref.current.tagName);\n}, []);\nreturn h(as, { ref }, tag);",
		hints: [
			{
				fr: 'Le nœud n’existe pas au rendu : `ref.current` y est `null`, la lecture doit attendre le commit.',
				en: 'The node does not exist during render: `ref.current` is `null` there, the read must wait for the commit.'
			},
			{
				fr: 'Une ref sur l’élément, puis un `useEffect` avec `[]` qui lit `ref.current.tagName` et le pose en état.',
				en: 'A ref on the element, then a `useEffect` with `[]` reading `ref.current.tagName` and storing it in state.'
			}
		],
		why: {
			fr: 'La ref est posée pendant le commit, avant l’effet : c’est le premier moment où le nœud est joignable, et l’état le fait apparaître à l’écran.',
			en: 'The ref is attached during the commit, before the effect: that is the first moment the node is reachable, and state makes it appear on screen.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Focus impératif', en: 'Imperative focus' },
		signature: 'export function Fancy({ ref }) {',
		prompt: {
			fr: 'Expose au parent un objet `{ focus() }` qui donne le focus à l’input interne, et rends cet input.',
			en: 'Expose to the parent a `{ focus() }` object giving focus to the internal input, and render that input.'
		},
		examples: [
			[
				`let published;
function Host() {
  const ref = useRef(null);
  published = ref;
  return h(Fancy, { ref });
}
const v = await mount(h(Host));
published.current.focus();
return document.activeElement.tagName;`,
				'"INPUT"'
			],
			[
				`let published;
function Host() {
  const ref = useRef(null);
  published = ref;
  return h(Fancy, { ref });
}
const v = await mount(h(Host));
return typeof published.current.focus;`,
				'"function"'
			]
		],
		solution:
			"const inner = useRef(null);\nuseImperativeHandle(ref, () => ({ focus: () => inner.current.focus() }), []);\nreturn h('input', { ref: inner });",
		hints: [
			{
				fr: 'La ref du parent doit recevoir autre chose que le nœud : c’est exactement le rôle de `useImperativeHandle`.',
				en: 'The parent’s ref must receive something other than the node: that is exactly `useImperativeHandle`’s job.'
			},
			{
				fr: 'Une ref interne sur l’input, et `useImperativeHandle(ref, () => ({ focus: () => inner.current.focus() }), [])`.',
				en: 'An internal ref on the input, and `useImperativeHandle(ref, () => ({ focus: () => inner.current.focus() }), [])`.'
			}
		],
		why: {
			fr: 'Le composant choisit ce qu’il expose : le parent ne voit pas le nœud, seulement l’API déclarée, et le reste de l’implémentation reste privé.',
			en: 'The component chooses what it exposes: the parent does not see the node, only the declared API, and the rest of the implementation stays private.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Champ transmis', en: 'Forwarded field' },
		signature: 'export function Field({ label, ref }) {',
		prompt: {
			fr: 'Rends un `<label>` contenant `label` et un `<input>` qui reçoit la `ref` reçue, sans `forwardRef`.',
			en: 'Render a `<label>` containing `label` and an `<input>` receiving the passed `ref`, without `forwardRef`.'
		},
		examples: [
			[
				`let published;
function Host() {
  const ref = useRef(null);
  published = ref;
  return h(Field, { label: 'name', ref });
}
const v = await mount(h(Host));
published.current.focus();
return [document.activeElement.tagName, v.text()];`,
				'["INPUT","name"]'
			],
			[
				`let node = null;
const attach = (value) => { node = value; };
const v = await mount(h(Field, { label: 'x', ref: attach }));
return node.tagName;`,
				'"INPUT"'
			]
		],
		solution: "return h('label', null, label, h('input', { ref }));",
		hints: [
			{
				fr: 'En React 19, `ref` arrive dans les props d’un composant fonction : il se transmet comme n’importe quelle valeur.',
				en: 'In React 19, `ref` arrives in a function component’s props: it is passed on like any value.'
			},
			{
				fr: '`h("input", { ref })` : la ref de l’appelant atterrit sur le nœud, sans `forwardRef`.',
				en: '`h("input", { ref })`: the caller’s ref lands on the node, without `forwardRef`.'
			}
		],
		why: {
			fr: '`ref` est une prop en React 19 : un composant la reçoit et décide où la poser, ce qui remplace `forwardRef` et rend la composition plus directe.',
			en: '`ref` is a prop in React 19: a component receives it and decides where to place it, which replaces `forwardRef` and makes composition more direct.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Refs de liste', en: 'List refs' },
		signature: 'export function Fields({ ids }) {',
		prompt: {
			fr: 'Rends un `<input id={id}>` par identifiant, et un bouton `focus` qui donne le focus au dernier. Les nœuds se rangent par identifiant, pas dans un tableau par index.',
			en: 'Render one `<input id={id}>` per identifier, and a `focus` button giving focus to the last one. Nodes are stored by identifier, not in an index-based array.'
		},
		examples: [
			[
				`const v = await mount(h(Fields, { ids: ['a', 'b'] }));
await v.click('#focus');
return document.activeElement.id;`,
				'"b"'
			],
			[
				`const v = await mount(h(Fields, { ids: ['a'] }));
await v.click('#focus');
return document.activeElement.id;`,
				'"a"'
			]
		],
		solution:
			"const refs = useRef(new Map());\nreturn h('div', null,\n  ids.map((id) => h('input', {\n    key: id,\n    id,\n    ref: (node) => {\n      if (node) refs.current.set(id, node);\n      else refs.current.delete(id);\n    }\n  })),\n  h('button', { id: 'focus', onClick: () => refs.current.get(ids[ids.length - 1])?.focus() }, 'last'));",
		hints: [
			{
				fr: 'Un `useRef` par élément est impossible dans une boucle : une seule boîte, qui contient une `Map` identifiant → nœud.',
				en: 'One `useRef` per item is impossible in a loop: one box holding a `Map` from identifier to node.'
			},
			{
				fr: 'Une ref de rappel par input qui `set` le nœud (et `delete` au détachement), puis `refs.current.get(id)?.focus()`.',
				en: 'A callback ref per input that `set`s the node (and `delete`s it on detach), then `refs.current.get(id)?.focus()`.'
			}
		],
		why: {
			fr: 'La `Map` suit les identifiants, pas les positions : un réordonnancement ou une suppression ne décale pas les refs, contrairement à un tableau indexé.',
			en: 'The `Map` follows identifiers, not positions: a reorder or a removal does not shift refs, unlike an indexed array.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Attache et nettoie', en: 'Attach and clean' },
		signature: 'export function Watched({ onEvent }) {',
		prompt: {
			fr: 'Rends un `<i>` dont la ref de rappel signale `attach` au montage, et `cleanup` au détachement via une fonction de nettoyage.',
			en: 'Render an `<i>` whose callback ref reports `attach` on mount, and `cleanup` on detach through a cleanup function.'
		},
		examples: [
			[
				`const log = [];
const v = await mount(h(Watched, { onEvent: (event) => log.push(event) }));
await v.unmount();
return log;`,
				'["attach","cleanup"]'
			],
			[
				`const log = [];
const v = await mount(h(Watched, { onEvent: (event) => log.push(event) }));
await v.rerender(h(Watched, { onEvent: (event) => log.push(event) }));
await v.unmount();
return log;`,
				'["attach","cleanup","attach","cleanup"]'
			]
		],
		solution:
			"return h('i', {\n  ref: (node) => {\n    onEvent('attach');\n    return () => onEvent('cleanup');\n  }\n}, 'x');",
		hints: [
			{
				fr: 'React 19 accepte qu’une ref de rappel renvoie une fonction : elle est appelée au détachement et remplace le `null` historique.',
				en: 'React 19 lets a callback ref return a function: it is called on detach and replaces the historical `null`.'
			},
			{
				fr: '`ref: (node) => { onEvent("attach"); return () => onEvent("cleanup"); }`.',
				en: '`ref: (node) => { onEvent("attach"); return () => onEvent("cleanup"); }`.'
			}
		],
		why: {
			fr: 'La ref inline est une nouvelle fonction à chaque rendu : React détache l’ancienne (nettoyage) et attache la nouvelle, ce qui rend le cycle visible dans le journal.',
			en: 'The inline ref is a new function on every render: React detaches the old one (cleanup) and attaches the new one, which makes the cycle visible in the log.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Ref stable', en: 'Stable ref' },
		signature: 'export function Stable({ onEvent }) {',
		prompt: {
			fr: 'Rends un `<input>` et un `<i>` qui signalent chacun leur `tagName` via `onEvent` à l’attachement. Un rendu avec le même `onEvent` ne doit rien signaler de plus.',
			en: 'Render an `<input>` and an `<i>`, each reporting its `tagName` through `onEvent` on attach. A render with the same `onEvent` must report nothing more.'
		},
		examples: [
			[
				`const log = [];
const report = (tag) => log.push(tag);
const v = await mount(h(Stable, { onEvent: report }));
await v.rerender(h(Stable, { onEvent: report }));
await v.rerender(h(Stable, { onEvent: report }));
return log;`,
				'["INPUT","I"]'
			],
			[
				`const log = [];
const v = await mount(h(Stable, { onEvent: (tag) => log.push(tag) }));
await v.rerender(h(Stable, { onEvent: (tag) => log.push(tag) }));
return log;`,
				'["INPUT","I","INPUT","I"]'
			]
		],
		solution:
			"const attach = useCallback((node) => {\n  if (!node) return;\n  onEvent(node.tagName);\n}, [onEvent]);\nreturn h('div', null, h('input', { ref: attach }), h('i', { ref: attach }));",
		hints: [
			{
				fr: 'Une ref de rappel est comparée par identité : une fonction neuve à chaque rendu détache puis rattache chaque nœud.',
				en: 'A callback ref is compared by identity: a fresh function on every render detaches then reattaches each node.'
			},
			{
				fr: '`useCallback((node) => …, [onEvent])` garde la même fonction tant que `onEvent` ne change pas.',
				en: '`useCallback((node) => …, [onEvent])` keeps the same function as long as `onEvent` does not change.'
			}
		],
		why: {
			fr: 'La stabilité se prépare en amont : une ref stable n’est pas rejouée au rendu, alors qu’une lambda inline fait repartir l’initialisation à chaque frappe ou rendu.',
			en: 'Stability is prepared upstream: a stable ref is not replayed on render, whereas an inline lambda restarts the setup on every keystroke or render.'
		}
	})
];
