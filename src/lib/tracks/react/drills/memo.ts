import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Filtre mémoïsé', en: 'Memoised filter' },
		signature: 'export function Filtered({ items, log }) {',
		prompt: {
			fr: 'Affiche les `name` des éléments `active` joints par `,`. Le filtrage doit être recalculé seulement quand `items` change, et incrémente `log.n` à chaque calcul.',
			en: 'Render the `name`s of `active` items joined by `,`. The filter must recompute only when `items` changes, and increment `log.n` on each computation.'
		},
		examples: [
			[
				`const log = { n: 0 };
const items = [{ name: 'a', active: true }, { name: 'b', active: false }];
const v = await mount(h(Filtered, { items, log }));
await v.rerender(h(Filtered, { items, log }));
return [log.n, v.text()];`,
				'[1,"a"]'
			],
			[
				`const log = { n: 0 };
const items = [{ name: 'a', active: true }, { name: 'b', active: false }];
const v = await mount(h(Filtered, { items, log }));
await v.rerender(h(Filtered, { items: [...items], log }));
return [log.n, v.text()];`,
				'[2,"a"]'
			]
		],
		solution:
			"const visible = useMemo(() => {\n  log.n++;\n  return items.filter((item) => item.active);\n}, [items]);\nreturn h('i', null, visible.map((item) => item.name).join(','));",
		hints: [
			{
				fr: 'Le calcul doit dépendre de `items`, pas du rendu : c’est la référence du tableau qui décide du recalcul.',
				en: 'The computation must depend on `items`, not on the render: the array’s reference decides the recomputation.'
			},
			{
				fr: '`useMemo(() => …, [items])` : l’incrément de `log` va à l’intérieur, avec le `filter`.',
				en: '`useMemo(() => …, [items])`: the `log` increment goes inside, with the `filter`.'
			}
		],
		why: {
			fr: '`useMemo` garde le résultat tant que `items` est la même référence : un tableau recréé à l’identique force pourtant un nouveau calcul, parce que la comparaison est référentielle.',
			en: '`useMemo` keeps the result while `items` is the same reference: a recreated array, even with identical content, forces a recomputation, because the comparison is referential.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Callback stable', en: 'Stable callback' },
		signature: 'export function Toolbar({ Cmp, onPick, log }) {',
		prompt: {
			fr: 'Rends `Cmp` en lui passant une fonction `pick` qui appelle `onPick` avec l’identifiant reçu, et `log`. Un rendu du parent avec le même `onPick` ne doit pas réveiller `Cmp`.',
			en: 'Render `Cmp` with a `pick` function calling `onPick` with the received identifier, plus `log`. A parent render with the same `onPick` must not wake `Cmp`.'
		},
		examples: [
			[
				`const log = { n: 0, picked: null };
const onPick = (id) => { log.picked = id; };
const Cmp = memo(function Cmp({ pick, log }) {
  log.n++;
  return h('button', { onClick: () => pick(7) }, 'pick');
});
const v = await mount(h(Toolbar, { Cmp, onPick, log }));
await v.rerender(h(Toolbar, { Cmp, onPick, log }));
return [log.n, v.text()];`,
				'[1,"pick"]'
			],
			[
				`const log = { n: 0, picked: null };
const onPick = (id) => { log.picked = id; };
const other = (id) => { log.picked = id * 2; };
const Cmp = memo(function Cmp({ pick, log }) {
  log.n++;
  return h('button', { onClick: () => pick(7) }, 'pick');
});
const v = await mount(h(Toolbar, { Cmp, onPick, log }));
await v.click('button');
await v.rerender(h(Toolbar, { Cmp, onPick: other, log }));
return [log.n, log.picked];`,
				'[2,7]'
			]
		],
		solution:
			'const pick = useCallback((id) => onPick(id), [onPick]);\nreturn h(Cmp, { pick, log });',
		hints: [
			{
				fr: 'Une lambda déclarée dans le rendu est une nouvelle prop à chaque fois : `Cmp` est mémoïsé et perd sa mémoïsation.',
				en: 'A lambda declared in the render is a new prop every time: the memoised `Cmp` loses its memoisation.'
			},
			{
				fr: '`useCallback((id) => onPick(id), [onPick])` garde la même fonction tant que `onPick` ne change pas.',
				en: '`useCallback((id) => onPick(id), [onPick])` keeps the same function as long as `onPick` does not change.'
			}
		],
		why: {
			fr: 'La stabilité du callback se transmet à la prop, donc à la comparaison de `memo` : un nouveau `onPick` change la fonction et rend le rendu de `Cmp` légitime.',
			en: 'The callback’s stability propagates to the prop, hence to `memo`’s comparison: a new `onPick` changes the function and makes `Cmp`’s render legitimate.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Objet stable', en: 'Stable object' },
		signature: 'export function Chart({ Cmp, data, log }) {',
		prompt: {
			fr: 'Rends `Cmp` avec une prop `series` valant `{ points: data }` et `log`. Un rendu avec le même tableau `data` ne doit pas réveiller `Cmp`.',
			en: 'Render `Cmp` with a `series` prop equal to `{ points: data }` and `log`. A render with the same `data` array must not wake `Cmp`.'
		},
		examples: [
			[
				`const log = { n: 0 };
const data = [1, 2, 3];
const Cmp = memo(function Cmp({ series, log }) {
  log.n++;
  return h('i', null, series.points.length);
});
const v = await mount(h(Chart, { Cmp, data, log }));
await v.rerender(h(Chart, { Cmp, data, log }));
return [log.n, v.text()];`,
				'[1,"3"]'
			],
			[
				`const log = { n: 0 };
const data = [1, 2, 3];
const Cmp = memo(function Cmp({ series, log }) {
  log.n++;
  return h('i', null, series.points.length);
});
const v = await mount(h(Chart, { Cmp, data, log }));
await v.rerender(h(Chart, { Cmp, data: [1, 2, 3, 4], log }));
return [log.n, v.text()];`,
				'[2,"4"]'
			]
		],
		solution:
			'const series = useMemo(() => ({ points: data }), [data]);\nreturn h(Cmp, { series, log });',
		hints: [
			{
				fr: 'L’objet `{ points: data }` est neuf à chaque rendu : `memo` ne peut pas le distinguer d’un vrai changement.',
				en: 'The `{ points: data }` object is fresh on every render: `memo` cannot tell it from a real change.'
			},
			{
				fr: '`useMemo(() => ({ points: data }), [data])` fait de `data` la seule dépendance.',
				en: '`useMemo(() => ({ points: data }), [data])` makes `data` the only dependency.'
			}
		],
		why: {
			fr: 'Stabiliser la forme au niveau du parent vaut mieux qu’un comparateur côté enfant : l’objet ne change que quand la donnée change, et `memo` fonctionne tel quel.',
			en: 'Stabilising the shape in the parent beats a comparator on the child: the object changes only when the data changes, and `memo` works as-is.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Élément enfant', en: 'Child element' },
		signature: 'export function Shell({ child }) {',
		prompt: {
			fr: 'Rends un `<input>` contrôlé par un état local, puis `child`. Les frappes ne doivent pas re-rendre `child` quand l’élément reçu est le même objet.',
			en: 'Render an `<input>` controlled by local state, then `child`. Keystrokes must not re-render `child` when the received element is the same object.'
		},
		examples: [
			[
				`const log = { n: 0 };
function Child() {
  useEffect(() => { log.n++; });
  return h('i', null, 'static');
}
const child = h(Child);
const v = await mount(h(Shell, { child }));
await v.type('input', 'abc');
return [log.n, v.text()];`,
				'[1,"static"]'
			],
			[
				`const log = { n: 0 };
function Child() {
  useEffect(() => { log.n++; });
  return h('i', null, 'static');
}
const v = await mount(h(Shell, { child: h(Child) }));
await v.rerender(h(Shell, { child: h(Child) }));
return [log.n, v.text()];`,
				'[2,"static"]'
			]
		],
		solution:
			"const [text, setText] = useState('');\nreturn h('div', null,\n  h('input', { value: text, onChange: (event) => setText(event.target.value) }),\n  child);",
		hints: [
			{
				fr: '`child` est une prop : tant que l’objet élément est le même, React peut sauter son sous-arbre, même sans `memo`.',
				en: '`child` is a prop: as long as the element object is the same, React can skip its subtree, even without `memo`.'
			},
			{
				fr: 'Un état local dans `Shell` et `child` rendu tel quel : ne le recréez pas dans le rendu.',
				en: 'Local state in `Shell` and `child` rendered as-is: do not recreate it in the render.'
			}
		],
		why: {
			fr: 'Garder l’état bas et passer l’enfant en prop borne les rendus : l’élément identique laisse React sortir, alors qu’un enfant écrit dans le rendu suivrait chaque frappe.',
			en: 'Keeping state low and passing the child as a prop bounds renders: the identical element lets React bail out, while a child written in the render would follow every keystroke.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Comparateur maison', en: 'Custom comparator' },
		signature: 'export function createRow(areEqual) {',
		prompt: {
			fr: 'Rends un composant `Row` mémoïsé qui affiche `item.label`, avec `areEqual` comme comparateur. Deux `item` de même `id` ne doivent pas provoquer de rendu.',
			en: 'Return a memoised `Row` component rendering `item.label`, with `areEqual` as the comparator. Two `item`s with the same `id` must not trigger a render.'
		},
		examples: [
			[
				`const Row = createRow((prev, next) => prev.item.id === next.item.id);
const v = await mount(h(Row, { item: { id: 1, label: 'x' } }));
await v.rerender(h(Row, { item: { id: 1, label: 'y' } }));
return v.text();`,
				'"x"'
			],
			[
				`const Row = createRow(undefined);
const v = await mount(h(Row, { item: { id: 1, label: 'x' } }));
await v.rerender(h(Row, { item: { id: 1, label: 'y' } }));
return v.text();`,
				'"y"'
			]
		],
		solution:
			"return memo(function Row({ item }) {\n  return h('i', null, item.label);\n}, areEqual);",
		hints: [
			{
				fr: '`memo` accepte un second argument : une fonction qui reçoit les props précédentes et suivantes et renvoie `true` pour sauter le rendu.',
				en: '`memo` takes a second argument: a function receiving the previous and next props and returning `true` to skip the render.'
			},
			{
				fr: '`return memo(function Row({ item }) { … }, areEqual)` : le comparateur décide sur `item.id`.',
				en: '`return memo(function Row({ item }) { … }, areEqual)`: the comparator decides on `item.id`.'
			}
		],
		why: {
			fr: 'Le comparateur remplace `Object.is` sur chaque prop : il peut ignorer un objet neuf dès que le champ qui compte est identique, au prix d’un contrat à tenir.',
			en: 'The comparator replaces `Object.is` per prop: it can ignore a fresh object as soon as the field that matters is equal, at the price of a contract to keep.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Deux étages de cache', en: 'Two cache stages' },
		signature: 'export function Report({ rows, log }) {',
		prompt: {
			fr: 'Calcule `total` par `useMemo` sur `rows` en incrémentant `log.total`, puis le label `total:<n>` par `useMemo` sur `total` en incrémentant `log.label`. Affiche le label.',
			en: 'Compute `total` with `useMemo` over `rows`, incrementing `log.total`, then the label `total:<n>` with `useMemo` over `total`, incrementing `log.label`. Render the label.'
		},
		examples: [
			[
				`const log = { total: 0, label: 0 };
const rows = [{ amount: 1 }, { amount: 2 }];
const v = await mount(h(Report, { rows, log }));
await v.rerender(h(Report, { rows, log }));
return [log.total, log.label, v.text()];`,
				'[1,1,"total:3"]'
			],
			[
				`const log = { total: 0, label: 0 };
const rows = [{ amount: 1 }, { amount: 2 }];
const v = await mount(h(Report, { rows, log }));
await v.rerender(h(Report, { rows: [{ amount: 1 }, { amount: 2 }], log }));
return [log.total, log.label, v.text()];`,
				'[2,1,"total:3"]'
			]
		],
		solution:
			"const total = useMemo(() => {\n  log.total++;\n  return rows.reduce((sum, row) => sum + row.amount, 0);\n}, [rows]);\nconst label = useMemo(() => {\n  log.label++;\n  return 'total:' + total;\n}, [total]);\nreturn h('i', null, label);",
		hints: [
			{
				fr: 'Chaque cache a sa propre condition : `total` dépend de `rows`, le label dépend de `total`, pas de `rows`.',
				en: 'Each cache has its own condition: `total` depends on `rows`, the label depends on `total`, not on `rows`.'
			},
			{
				fr: 'Deux `useMemo` enchaînés : le second ne recalcule que si le premier a produit une nouvelle primitive.',
				en: 'Two chained `useMemo`s: the second recomputes only when the first produced a new primitive.'
			}
		],
		why: {
			fr: 'Un nombre est comparé par valeur : un total recalculé à l’identique ne réveille pas le second cache, alors qu’un tableau recréé fait recalculer le premier et, par ricochet, le second.',
			en: 'A number is compared by value: an identically recomputed total does not wake the second cache, whereas a recreated array recomputes the first and, in turn, the second.'
		}
	})
];
