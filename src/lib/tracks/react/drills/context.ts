import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Fournisseur', en: 'Provider' },
		signature: 'export function App({ Ctx, value, child }) {',
		prompt: {
			fr: 'Fournis `value` au contexte `Ctx` pour tout son sous-arbre, et rends `child` à l’intérieur.',
			en: 'Provide `value` to the `Ctx` context for its whole subtree, and render `child` inside it.'
		},
		examples: [
			[
				`const Ctx = createContext('none');
function Reader() { return h('i', null, useContext(Ctx)); }
const v = await mount(h(App, { Ctx, value: 'dark', child: h(Reader) }));
return v.text();`,
				'"dark"'
			],
			[
				`const Ctx = createContext('none');
function Reader() { return h('i', null, useContext(Ctx)); }
const v = await mount(h(App, { Ctx, value: 'light', child: h(Reader) }));
await v.rerender(h(App, { Ctx, value: 'contrast', child: h(Reader) }));
return v.text();`,
				'"contrast"'
			]
		],
		solution: 'return h(Ctx.Provider, { value }, child);',
		hints: [
			{
				fr: 'Le fournisseur est un composant : il rend ses enfants sous la valeur qu’il porte.',
				en: 'The provider is a component: it renders its children under the value it carries.'
			},
			{
				fr: '`h(Ctx.Provider, { value }, child)` en React 18, `h(Ctx, { value }, child)` en React 19 : les deux marchent ici.',
				en: '`h(Ctx.Provider, { value }, child)` in React 18, `h(Ctx, { value }, child)` in React 19: both work here.'
			}
		],
		why: {
			fr: 'La valeur est portée par l’élément fournisseur : elle ne circule que vers le bas, et un nouveau rendu avec une nouvelle `value` la diffuse aux lecteurs.',
			en: 'The value is carried by the provider element: it only flows down, and a new render with a new `value` broadcasts it to readers.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sans fournisseur', en: 'No provider' },
		signature: 'export function Phrase({ Ctx }) {',
		prompt: {
			fr: 'Rends la valeur du contexte `Ctx`, et `none` quand il n’y a aucun fournisseur ou que la valeur est `null`/`undefined`.',
			en: 'Render the value of the `Ctx` context, and `none` when there is no provider or the value is `null`/`undefined`.'
		},
		examples: [
			[
				`const Ctx = createContext(null);
const v = await mount(h(Phrase, { Ctx }));
return v.text();`,
				'"none"'
			],
			[
				`const Ctx = createContext(null);
const v = await mount(h(Ctx.Provider, { value: 'hello' }, h(Phrase, { Ctx })));
return v.text();`,
				'"hello"'
			]
		],
		solution: "return h('i', null, useContext(Ctx) ?? 'none');",
		hints: [
			{
				fr: '`useContext` rend la valeur par défaut du contexte quand aucun fournisseur ne l’entoure, et `undefined` si le fournisseur passe `undefined`.',
				en: '`useContext` returns the context default when no provider surrounds it, and `undefined` when the provider passes `undefined`.'
			},
			{
				fr: '`??` couvre `null` et `undefined` sans écraser une chaîne vide, contrairement à `||`.',
				en: '`??` covers `null` and `undefined` without overwriting an empty string, unlike `||`.'
			}
		],
		why: {
			fr: 'Le repli est explicite : sans fournisseur la valeur manque, et un composant qui affiche une phrase doit décider ce qu’il montre plutôt que rendre `null` au hasard.',
			en: 'The fallback is explicit: without a provider the value is missing, and a component that shows a phrase must decide what it renders instead of rendering `null` by chance.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur stable', en: 'Stable value' },
		signature: 'export function App({ Ctx, user, child }) {',
		prompt: {
			fr: 'Fournis un objet `{ name: user }` au contexte, et rends `child`. Un rendu avec le même `user` ne doit pas réveiller un consommateur mémoïsé.',
			en: 'Provide a `{ name: user }` object to the context, and render `child`. A render with the same `user` must not wake a memoised consumer.'
		},
		examples: [
			[
				`const Ctx = createContext(null);
const renders = { n: 0 };
const Reader = memo(function Reader() {
  renders.n++;
  return h('i', null, useContext(Ctx)?.name ?? 'none');
});
const child = h(Reader);
const v = await mount(h(App, { Ctx, user: 'ada', child }));
await v.rerender(h(App, { Ctx, user: 'ada', child }));
return [renders.n, v.text()];`,
				'[1,"ada"]'
			],
			[
				`const Ctx = createContext(null);
const renders = { n: 0 };
const Reader = memo(function Reader() {
  renders.n++;
  return h('i', null, useContext(Ctx)?.name ?? 'none');
});
const child = h(Reader);
const v = await mount(h(App, { Ctx, user: 'ada', child }));
await v.rerender(h(App, { Ctx, user: 'grace', child }));
return [renders.n, v.text()];`,
				'[2,"grace"]'
			]
		],
		solution:
			'const value = useMemo(() => ({ name: user }), [user]);\nreturn h(Ctx.Provider, { value }, child);',
		hints: [
			{
				fr: 'Un objet littéral neuf à chaque rendu est une nouvelle valeur de contexte : le consommateur mémoïsé ne peut pas sortir.',
				en: 'A fresh object literal on every render is a new context value: the memoised consumer cannot bail out.'
			},
			{
				fr: '`useMemo(() => ({ name: user }), [user])` garde la même référence tant que `user` ne change pas.',
				en: '`useMemo(() => ({ name: user }), [user])` keeps the same reference as long as `user` does not change.'
			}
		],
		why: {
			fr: 'Le contexte compare les références : une valeur stable rend `memo` efficace, une valeur recréée annule la mémoïsation du consommateur.',
			en: 'Context compares references: a stable value makes `memo` effective, a recreated value cancels the consumer’s memoisation.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Accordéon', en: 'Accordion' },
		signature: 'export function Accordion({ Ctx, children }) {',
		prompt: {
			fr: 'Porte dans le contexte `{ open, setOpen }` : `open` est l’identifiant du panneau ouvert ou `null`, `setOpen` le change. Rends `children` sous le fournisseur.',
			en: 'Carry `{ open, setOpen }` in the context: `open` is the open panel’s identifier or `null`, `setOpen` changes it. Render `children` under the provider.'
		},
		examples: [
			[
				`const Ctx = createContext(null);
function Panel({ id, label }) {
  const { open, setOpen } = useContext(Ctx);
  return h('button', { id, onClick: () => setOpen(open === id ? null : id) }, (open === id ? '*' : '') + label);
}
const children = [h(Panel, { key: 'a', id: 'a', label: 'A' }), h(Panel, { key: 'b', id: 'b', label: 'B' })];
const v = await mount(h(Accordion, { Ctx, children }));
await v.click('#a');
const first = v.text();
await v.click('#b');
return [first, v.text()];`,
				'["*AB","A*B"]'
			],
			[
				`const Ctx = createContext(null);
function Panel({ id, label }) {
  const { open, setOpen } = useContext(Ctx);
  return h('button', { id, onClick: () => setOpen(open === id ? null : id) }, (open === id ? '*' : '') + label);
}
const children = [h(Panel, { key: 'a', id: 'a', label: 'A' }), h(Panel, { key: 'b', id: 'b', label: 'B' })];
const v = await mount(h(Accordion, { Ctx, children }));
await v.click('#a');
await v.click('#a');
return v.text();`,
				'"AB"'
			]
		],
		solution:
			'const [open, setOpen] = useState(null);\nconst value = useMemo(() => ({ open, setOpen }), [open]);\nreturn h(Ctx.Provider, { value }, children);',
		hints: [
			{
				fr: 'Les panneaux ne peuvent pas partager un état local : il doit vivre au-dessus d’eux, donc dans le fournisseur.',
				en: 'Panels cannot share local state: it must live above them, so in the provider.'
			},
			{
				fr: 'Un `useState` dans `Accordion`, puis `{ open, setOpen }` mémoïsé dans le contexte : la valeur ne change que quand `open` change.',
				en: 'A `useState` in `Accordion`, then a memoised `{ open, setOpen }` in the context: the value changes only when `open` does.'
			}
		],
		why: {
			fr: 'Le fournisseur possède l’état, les panneaux ne font que le lire et demander un changement : la valeur mémoïsée évite de réveiller tous les panneaux à chaque rendu du parent.',
			en: 'The provider owns the state, panels only read it and ask for a change: the memoised value keeps every panel from waking on each parent render.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Portail contextuel', en: 'Contextual portal' },
		signature: 'export function Layer({ Ctx, value, target, child }) {',
		prompt: {
			fr: 'Fournis `value` au contexte `Ctx` et rends `child` dans un portail attaché à `target`. Le contenu du portail doit lire la valeur du fournisseur.',
			en: 'Provide `value` to the `Ctx` context and render `child` in a portal attached to `target`. The portal’s content must read the provider’s value.'
		},
		examples: [
			[
				`const Ctx = createContext('default');
function Reader() { return h('i', null, useContext(Ctx)); }
const target = document.createElement('div');
document.body.append(target);
const v = await mount(h(Layer, { Ctx, value: 'deep', target, child: h(Reader) }));
return target.textContent;`,
				'"deep"'
			],
			[
				`const Ctx = createContext('default');
function Reader() { return h('i', null, useContext(Ctx)); }
const target = document.createElement('div');
document.body.append(target);
const v = await mount(h(Layer, { Ctx, value: 'one', target, child: h(Reader) }));
await v.rerender(h(Layer, { Ctx, value: 'two', target, child: h(Reader) }));
return target.textContent;`,
				'"two"'
			]
		],
		solution: 'return h(Ctx.Provider, { value }, createPortal(child, target));',
		hints: [
			{
				fr: 'Un portail change le parent DOM, pas le parent React : le fournisseur doit être au-dessus du portail dans l’arbre React.',
				en: 'A portal changes the DOM parent, not the React parent: the provider must sit above the portal in the React tree.'
			},
			{
				fr: '`createPortal(child, target)` est en scope, et s’enveloppe dans `h(Ctx.Provider, { value }, …)`.',
				en: '`createPortal(child, target)` is in scope, and is wrapped in `h(Ctx.Provider, { value }, …)`.'
			}
		],
		why: {
			fr: 'La propagation React ignore le portail : le contenu monté ailleurs dans le DOM lit toujours les fournisseurs de son parent React.',
			en: 'React propagation ignores the portal: content mounted elsewhere in the DOM still reads its React parent’s providers.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Deux étages', en: 'Two floors' },
		signature: 'export function Floors({ Ctx, outer, inner, child, outside }) {',
		prompt: {
			fr: 'Rends `outside` sous la valeur `outer`, et `child` sous la valeur `inner` : deux fournisseurs du même contexte, imbriqués, avec la valeur intérieure pour `child`.',
			en: 'Render `outside` under `outer`, and `child` under `inner`: two providers of the same context, nested, with the inner value for `child`.'
		},
		examples: [
			[
				`const Ctx = createContext('default');
function Reader() { return h('i', null, useContext(Ctx)); }
const v = await mount(h(Floors, {
  Ctx, outer: 'o', inner: 'i', child: h(Reader), outside: h(Reader)
}));
return v.text();`,
				'"io"'
			],
			[
				`const Ctx = createContext('default');
function Reader() { return h('i', null, useContext(Ctx)); }
const v = await mount(h(Floors, { Ctx, outer: 'o', inner: 'i', child: h(Reader), outside: h(Reader) }));
await v.rerender(h(Floors, { Ctx, outer: 'x', inner: 'y', child: h(Reader), outside: h(Reader) }));
return v.text();`,
				'"yx"'
			]
		],
		solution:
			'return h(Ctx.Provider, { value: outer },\n  h(Ctx.Provider, { value: inner }, child),\n  outside);',
		hints: [
			{
				fr: 'Deux fournisseurs du même contexte s’imbriquent : chacun remplace la valeur pour son propre sous-arbre.',
				en: 'Two providers of the same context nest: each replaces the value for its own subtree.'
			},
			{
				fr: '`outside` doit rester frère du fournisseur intérieur, sous le fournisseur extérieur.',
				en: '`outside` must stay a sibling of the inner provider, under the outer one.'
			}
		],
		why: {
			fr: 'Le consommateur prend le fournisseur le plus proche : `child` sous le fournisseur intérieur lit `inner`, `outside` sous l’extérieur seulement lit `outer`.',
			en: 'A consumer takes the nearest provider: `child` under the inner provider reads `inner`, `outside` under only the outer one reads `outer`.'
		}
	})
];
