import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Chargement différé', en: 'Deferred loading' },
		signature: 'export function App({ loader, fallback }) {',
		prompt: {
			fr: 'Charge `loader` avec `lazy`, une seule fois par `loader`, et rends le composant sous `<Suspense>` avec `fallback` pendant l’attente.',
			en: 'Load `loader` with `lazy`, once per `loader`, and render the component under `<Suspense>` with `fallback` while waiting.'
		},
		examples: [
			[
				`const loader = () => new Promise((resolve) => setTimeout(() => resolve({
  default: () => h('b', null, 'ready')
}), 10));
const v = await mount(h(App, { loader, fallback: h('i', null, 'wait') }));
const before = v.text();
await v.flush(20);
return [before, v.text()];`,
				'["wait","ready"]'
			],
			[
				`let calls = 0;
const loader = () => { calls++; return Promise.resolve({ default: () => h('b', null, 'ok') }); };
const v = await mount(h(App, { loader, fallback: h('i', null, 'wait') }));
await v.flush(5);
await v.rerender(h(App, { loader, fallback: h('i', null, 'wait') }));
return [calls, v.text()];`,
				'[1,"ok"]'
			]
		],
		solution:
			'const Lazy = useMemo(() => lazy(loader), [loader]);\nreturn h(Suspense, { fallback }, h(Lazy));',
		hints: [
			{
				fr: '`lazy` crée un composant qui porte l’état de chargement : déclaré dans le rendu, il repartirait de zéro à chaque fois.',
				en: '`lazy` creates a component carrying the load state: declared in the render, it would start over every time.'
			},
			{
				fr: '`useMemo(() => lazy(loader), [loader])`, puis `<Suspense fallback={fallback}><Lazy /></Suspense>`.',
				en: '`useMemo(() => lazy(loader), [loader])`, then `<Suspense fallback={fallback}><Lazy /></Suspense>`.'
			}
		],
		why: {
			fr: 'La frontière attrape la suspension du composant différé, et la mémoïsation du `lazy` évite de relancer un chargement à chaque rendu du parent.',
			en: 'The boundary catches the lazy component’s suspension, and memoising `lazy` avoids restarting a load on every parent render.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Frontière d’erreur', en: 'Error boundary' },
		signature: 'export class Boundary extends Component {',
		prompt: {
			fr: 'Une frontière d’erreur qui affiche `<p>boom</p>` quand un enfant lève pendant son rendu, et ses enfants sinon.',
			en: 'An error boundary showing `<p>boom</p>` when a child throws during render, and its children otherwise.'
		},
		examples: [
			[
				`const v = await mount(h(Boundary, null, h('b', null, 'ok')));
return v.text();`,
				'"ok"'
			],
			[
				`function Bomb() { throw new Error('nope'); }
const v = await mount(h(Boundary, null, h(Bomb)));
return v.text();`,
				'"boom"'
			]
		],
		solution:
			"state = { failed: false };\nstatic getDerivedStateFromError() {\n  return { failed: true };\n}\nrender() {\n  return this.state.failed ? h('p', null, 'boom') : this.props.children;\n}",
		hints: [
			{
				fr: 'Une frontière est une classe : `getDerivedStateFromError` reçoit l’erreur et renvoie l’état qui fera afficher le fallback.',
				en: 'A boundary is a class: `getDerivedStateFromError` receives the error and returns the state that will show the fallback.'
			},
			{
				fr: 'Un état `failed`, la méthode statique qui le passe à `true`, et un `render` qui choisit entre le fallback et `this.props.children`.',
				en: 'A `failed` state, the static method setting it to `true`, and a `render` choosing between the fallback and `this.props.children`.'
			}
		],
		why: {
			fr: 'L’erreur de rendu remonte à la frontière la plus proche, qui re-rend avec son état d’échec : le sous-arbre fautif est remplacé, pas toute l’application.',
			en: 'The render error travels to the nearest boundary, which re-renders with its failure state: the faulty subtree is replaced, not the whole application.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Portail actif', en: 'Active portal' },
		signature: 'export function Modal({ target, onClose, child }) {',
		prompt: {
			fr: 'Rends `child` dans un portail attaché à `target`, enveloppé dans un `<div id="overlay">` dont le clic appelle `onClose`.',
			en: 'Render `child` in a portal attached to `target`, wrapped in a `<div id="overlay">` whose click calls `onClose`.'
		},
		examples: [
			[
				`const target = document.createElement('div');
document.body.append(target);
let closed = 0;
const v = await mount(h(Modal, {
  target,
  onClose: () => { closed++; },
  child: h('button', { id: 'inside' }, 'inside')
}));
await act(async () => {
  target.querySelector('#inside').dispatchEvent(new MouseEvent('click', { bubbles: true }));
});
return [closed, target.textContent];`,
				'[1,"inside"]'
			],
			[
				`const target = document.createElement('div');
document.body.append(target);
const v = await mount(h(Modal, { target, onClose: () => {}, child: h('b', null, 'moved') }));
return [v.container.textContent, target.textContent];`,
				'["","moved"]'
			]
		],
		solution:
			"return createPortal(\n  h('div', { id: 'overlay', onClick: onClose }, child),\n  target\n);",
		hints: [
			{
				fr: '`createPortal(child, target)` monte le contenu dans `target` tout en le laissant dans l’arbre React.',
				en: '`createPortal(child, target)` mounts the content in `target` while keeping it in the React tree.'
			},
			{
				fr: 'Le `<div id="overlay">` porte le `onClick`, et `child` est rendu dedans : le clic de l’enfant remonte au parent React.',
				en: 'The `<div id="overlay">` carries `onClick`, and `child` is rendered inside: the child’s click bubbles to the React parent.'
			}
		],
		why: {
			fr: 'Le portail ne change que le parent DOM : le clic de l’enfant remonte dans l’arbre React jusqu’à l’overlay, ce qui rend une fermeture au clic extérieur naturelle.',
			en: 'The portal only changes the DOM parent: the child’s click bubbles up the React tree to the overlay, which makes click-outside closing natural.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Label lié', en: 'Linked label' },
		signature: 'export function Field({ label }) {',
		prompt: {
			fr: 'Associe un `<label>` à son `<input>` avec un identifiant généré par `useId`, sans écrire d’identifiant en dur.',
			en: 'Link a `<label>` to its `<input>` with an identifier generated by `useId`, with no hard-coded identifier.'
		},
		examples: [
			[
				`const v = await mount(h(Field, { label: 'Email' }));
const label = v.find('label');
const input = v.find('input');
return [label.htmlFor === input.id, label.htmlFor.length > 0];`,
				'[true,true]'
			],
			[
				`function Pair() {
  return h('div', null, h(Field, { label: 'A' }), h(Field, { label: 'B' }));
}
const v = await mount(h(Pair));
const inputs = v.findAll('input');
return [inputs[0].id !== inputs[1].id, v.findAll('label').every((label, i) => label.htmlFor === inputs[i].id)];`,
				'[true,true]'
			]
		],
		solution:
			"const id = useId();\nreturn h('div', null,\n  h('label', { htmlFor: id }, label),\n  h('input', { id }));",
		hints: [
			{
				fr: 'L’identifiant doit être le même sur le `<label>` et sur l’`<input>`, et unique entre les deux champs.',
				en: 'The identifier must be the same on the `<label>` and the `<input>`, and unique between the two fields.'
			},
			{
				fr: '`const id = useId()`, puis `htmlFor: id` sur le label et `id` sur l’input.',
				en: '`const id = useId()`, then `htmlFor: id` on the label and `id` on the input.'
			}
		],
		why: {
			fr: '`useId` dérive de la position dans l’arbre : deux champs ont deux identifiants, et le rendu serveur produit exactement ceux que l’hydratation retrouve.',
			en: '`useId` derives from the position in the tree: two fields get two identifiers, and the server render produces exactly the ones hydration finds.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Réessayer', en: 'Retry' },
		signature: 'export class Retry extends Component {',
		prompt: {
			fr: 'Une frontière qui affiche un bouton `retry` en cas d’erreur ; un clic sur le bouton retente le rendu des enfants.',
			en: 'A boundary showing a `retry` button on error; clicking it renders the children again.'
		},
		examples: [
			[
				`let broken = true;
function Bomb() {
  if (broken) throw new Error('nope');
  return h('b', null, 'ok');
}
const v = await mount(h(Retry, null, h(Bomb)));
const first = v.text();
broken = false;
await v.click('#retry');
return [first, v.text()];`,
				'["retry","ok"]'
			],
			[
				`function Bomb() { throw new Error('nope'); }
const v = await mount(h(Retry, null, h(Bomb)));
await v.click('#retry');
return v.text();`,
				'"retry"'
			]
		],
		solution:
			"state = { failed: false };\nstatic getDerivedStateFromError() {\n  return { failed: true };\n}\nreset = () => {\n  this.setState({ failed: false });\n};\nrender() {\n  if (this.state.failed) {\n    return h('button', { id: 'retry', onClick: this.reset }, 'retry');\n  }\n  return this.props.children;\n}",
		hints: [
			{
				fr: 'Réessayer, c’est remettre l’état d’échec à `false` : React re-rend alors les enfants, qui peuvent enfin réussir.',
				en: 'Retrying means setting the failure state back to `false`: React then re-renders the children, which may finally succeed.'
			},
			{
				fr: 'Une méthode `reset` qui `setState({ failed: false })`, et le bouton du fallback qui l’appelle.',
				en: 'A `reset` method calling `setState({ failed: false })`, and the fallback’s button calling it.'
			}
		],
		why: {
			fr: 'Une frontière ne rejoue pas le rendu fautif toute seule : c’est le retour à l’état normal qui relance les enfants, d’où le bouton explicite.',
			en: 'A boundary does not replay the faulty render by itself: returning to the normal state restarts the children, hence the explicit button.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Résultats différés', en: 'Deferred results' },
		signature: 'export function Results({ query, log }) {',
		setup: ["const ITEMS = ['react', 'vue', 'svelte', 'solid'];"],
		prompt: {
			fr: 'Filtre `ITEMS` sur `query` (inclusion), avec la valeur différée de `query`, et mémoïse le filtre en incrémentant `log.n` à chaque calcul. Affiche les résultats joints par `,`.',
			en: 'Filter `ITEMS` on `query` (inclusion), using the deferred `query`, and memoise the filter incrementing `log.n` on every computation. Render the results joined by `,`.'
		},
		examples: [
			[
				`const log = { n: 0 };
const v = await mount(h(Results, { query: 'r', log }));
await v.rerender(h(Results, { query: 'r', log }));
return [log.n, v.text()];`,
				'[1,"react"]'
			],
			[
				`const log = { n: 0 };
const v = await mount(h(Results, { query: 'r', log }));
await v.rerender(h(Results, { query: 'u', log }));
return [log.n, v.text()];`,
				'[2,"vue"]'
			]
		],
		solution:
			"const deferred = useDeferredValue(query);\nconst rows = useMemo(() => {\n  log.n++;\n  return ITEMS.filter((item) => item.includes(deferred));\n}, [deferred]);\nreturn h('i', null, rows.join(','));",
		hints: [
			{
				fr: 'La frappe reste urgente, le filtre est différé : `useDeferredValue` donne une version retardée de `query` pour le calcul lourd.',
				en: 'The keystroke stays urgent, the filter is deferred: `useDeferredValue` gives a delayed version of `query` for the heavy computation.'
			},
			{
				fr: '`useMemo` doit dépendre de la valeur différée, pas de `query`, sinon le calcul repart à chaque frappe.',
				en: '`useMemo` must depend on the deferred value, not `query`, or the computation restarts on every keystroke.'
			}
		],
		why: {
			fr: 'Le calcul suit la valeur différée : une frappe identique ne change pas la référence, le cache tient, et une frappe différente ne recalcule qu’une fois que React traite le rendu non urgent.',
			en: 'The computation follows the deferred value: an identical keystroke does not change the reference, the cache holds, and a different one recomputes only once React handles the non-urgent render.'
		}
	})
];
