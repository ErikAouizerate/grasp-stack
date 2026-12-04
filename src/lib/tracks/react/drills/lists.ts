import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Liste clée', en: 'Keyed list' },
		signature: 'export function Names({ names }) {',
		prompt: {
			fr: 'Rends une liste `<ul>` avec un `<li>` par nom, chacun identifié par le nom lui-même.',
			en: 'Render a `<ul>` with one `<li>` per name, each identified by the name itself.'
		},
		examples: [
			[
				"const v = await mount(h(Names, { names: ['a', 'b'] })); return v.find('ul').textContent;",
				'"ab"'
			],
			['const v = await mount(h(Names, { names: [] })); return v.find("ul").textContent;', '""']
		],
		solution: "return h('ul', null, names.map((name) => h('li', { key: name }, name)));",
		hints: [
			{
				fr: 'Le tableau rendu par `map` est ce que React réconcilie : la clé va sur chaque élément retourné.',
				en: 'The array returned by `map` is what React reconciles: the key goes on each returned element.'
			},
			{
				fr: '`h("li", { key: name }, name)` : la clé n’apparaît pas dans le texte.',
				en: '`h("li", { key: name }, name)`: the key does not show up in the text.'
			}
		],
		why: {
			fr: 'Une clé stable par nom permet à React de savoir quelle ligne est la même quand la liste change, au lieu de tout rapparier par position.',
			en: 'A stable key per name lets React know which row is the same when the list changes, instead of pairing everything by position.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Réordonner', en: 'Reorder' },
		signature: 'export function Rows({ rows, Row }) {',
		prompt: {
			fr: 'Rends un `Row` par entrée, identifié par `row.id`, en lui passant `id` et `label`. L’ordre de `rows` décide de l’ordre affiché, et une saisie doit suivre son entrée.',
			en: 'Render one `Row` per entry, identified by `row.id`, passing `id` and `label`. The order of `rows` decides the display order, and an input must follow its entry.'
		},
		examples: [
			[
				`function Field({ id, label }) {
  const [value, setValue] = useState('');
  return h('div', null,
    h('span', null, label),
    h('input', { id, value, onChange: (event) => setValue(event.target.value) }));
}
const Row = Field;
const first = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const v = await mount(h(Rows, { rows: first, Row }));
await v.type('#a', 'kept');
await v.rerender(h(Rows, { rows: [first[1], first[0]], Row }));
return v.find('#a').value;`,
				'"kept"'
			],
			[
				`function Field({ id, label }) {
  const [value, setValue] = useState('');
  return h('div', null,
    h('span', null, label),
    h('input', { id, value, onChange: (event) => setValue(event.target.value) }));
}
const Row = Field;
const first = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const v = await mount(h(Rows, { rows: first, Row }));
await v.type('#a', 'kept');
await v.rerender(h(Rows, { rows: [first[1], first[0]], Row }));
return [v.find('#a').value, v.find('#b').value];`,
				'["kept",""]'
			]
		],
		solution:
			"return h('div', null, rows.map((row) => h(Row, { key: row.id, id: row.id, label: row.label })));",
		hints: [
			{
				fr: 'Le composant reçu en prop est stable : ce qui bouge, c’est l’ordre du tableau, et c’est la clé qui dit quelle instance est laquelle.',
				en: 'The component received as a prop is stable: what moves is the array order, and the key says which instance is which.'
			},
			{
				fr: '`key: row.id` sur l’élément `h(Row, …)`, pas à l’intérieur de `Row`.',
				en: '`key: row.id` on the `h(Row, …)` element, not inside `Row`.'
			}
		],
		why: {
			fr: 'Avec une clé stable, React déplace les instances existantes : l’état de saisie de `a` voyage avec `a`, alors qu’avec l’index il resterait à la première position.',
			en: 'With a stable key React moves the existing instances: `a`’s input state travels with `a`, whereas with the index it would stay in the first position.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sans doublon', en: 'Deduplicated' },
		signature: 'export function Deduped({ items }) {',
		prompt: {
			fr: 'Affiche chaque `id` une seule fois, dans l’ordre de première apparition, avec le dernier `label` reçu pour cet `id`.',
			en: 'Render each `id` once, in first-appearance order, with the last `label` received for that `id`.'
		},
		examples: [
			[
				`const items = [
  { id: 'a', label: '1' },
  { id: 'b', label: '2' },
  { id: 'a', label: '3' }
];
const v = await mount(h(Deduped, { items }));
return v.find('ul').textContent;`,
				'"32"'
			],
			[
				`const items = [{ id: 'a', label: '1' }, { id: 'b', label: '2' }];
const v = await mount(h(Deduped, { items }));
await v.rerender(h(Deduped, { items: [items[1], items[0]] }));
return v.find('ul').textContent;`,
				'"21"'
			]
		],
		solution:
			"const unique = new Map();\nfor (const item of items) unique.set(item.id, item.label);\nreturn h('ul', null, [...unique].map(([id, label]) => h('li', { key: id }, label)));",
		hints: [
			{
				fr: 'Une clé ne peut apparaître qu’une fois entre frères : le doublon doit être réglé dans les données, pas dans la clé.',
				en: 'A key can only appear once among siblings: the duplicate must be settled in the data, not in the key.'
			},
			{
				fr: 'Une `Map` garde l’ordre d’insertion et écrase la valeur d’une clé existante : `set` deux fois le même `id` suffit.',
				en: 'A `Map` keeps insertion order and overwrites an existing key: calling `set` twice with the same `id` is enough.'
			}
		],
		why: {
			fr: 'La `Map` normalise les données en même temps qu’elle garde l’ordre : chaque `id` devient une ligne unique, et la clé de rendu est enfin fiable.',
			en: 'The `Map` normalises the data while keeping order: each `id` becomes a single row, and the render key is finally reliable.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Groupes', en: 'Groups' },
		signature: 'export function Board({ groups }) {',
		prompt: {
			fr: 'Rends toutes les entrées de tous les groupes à plat, dans l’ordre, sous forme d’un `<b>` par entrée, avec le texte `groupe:label`. Les identifiants se répètent d’un groupe à l’autre.',
			en: 'Render every entry of every group, flattened, in order, as one `<b>` per entry with the text `group:label`. Identifiers repeat across groups.'
		},
		examples: [
			[
				`const groups = [
  { name: 'x', items: [{ id: '1', label: 'a' }] },
  { name: 'y', items: [{ id: '1', label: 'b' }] }
];
const v = await mount(h(Board, { groups }));
return v.find('i').textContent;`,
				'"x:ay:b"'
			],
			[
				`const groups = [
  { name: 'x', items: [{ id: '1', label: 'a' }] },
  { name: 'y', items: [{ id: '1', label: 'b' }] }
];
const v = await mount(h(Board, { groups }));
await v.rerender(h(Board, { groups: [groups[1], groups[0]] }));
return v.find('i').textContent;`,
				'"y:bx:a"'
			]
		],
		solution:
			"return h('i', null, groups.flatMap((group) => group.items.map((item) => h('b', { key: group.name + ':' + item.id }, group.name + ':' + item.label))));",
		hints: [
			{
				fr: 'Les éléments de tous les groupes finissent dans le même tableau aplati : leurs clés doivent être uniques à ce niveau.',
				en: 'Every group’s elements end up in the same flattened array: their keys must be unique at that level.'
			},
			{
				fr: '`groups.flatMap((group) => group.items.map(…))` avec `key: group.name + ":" + item.id`.',
				en: '`groups.flatMap((group) => group.items.map(…))` with `key: group.name + ":" + item.id`.'
			}
		],
		why: {
			fr: 'Aplatir change le parent de réconciliation : deux groupes qui réutilisent le même identifiant produisent des frères, donc la clé doit porter le groupe aussi.',
			en: 'Flattening changes the reconciliation parent: two groups reusing an identifier produce siblings, so the key must carry the group too.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Sélection qui suit', en: 'Selection that follows' },
		signature: 'export function Picker({ items }) {',
		prompt: {
			fr: 'Chaque entrée est un bouton qui la sélectionne ; la sélection est marquée d’un `*` devant son label. Un réordonnancement doit garder le `*` sur le même `id`, pas sur la même position.',
			en: 'Each entry is a button selecting it; the selection is marked with a `*` before its label. A reorder must keep the `*` on the same `id`, not on the same position.'
		},
		examples: [
			[
				`const items = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }];
const v = await mount(h(Picker, { items }));
await v.click('#c');
await v.rerender(h(Picker, { items: [items[2], items[0], items[1]] }));
return v.text();`,
				'"*CAB"'
			],
			[
				`const items = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const v = await mount(h(Picker, { items }));
await v.click('#b');
await v.rerender(h(Picker, { items: [items[1], items[0]] }));
return v.find('#b').textContent;`,
				'"*B"'
			]
		],
		solution:
			"const [selected, setSelected] = useState(null);\nreturn h('div', null, items.map((item) => h('button', {\n  key: item.id,\n  id: item.id,\n  onClick: () => setSelected(item.id)\n}, (selected === item.id ? '*' : '') + item.label)));",
		hints: [
			{
				fr: 'Si l’état retient l’index, un réordonnancement déplace la sélection avec la position : l’identité doit être l’`id`.',
				en: 'If state keeps the index, a reorder moves the selection with the position: identity must be the `id`.'
			},
			{
				fr: '`const [selected, setSelected] = useState(null)`, comparaison sur `item.id`, et `key: item.id` sur le bouton.',
				en: '`const [selected, setSelected] = useState(null)`, comparison on `item.id`, and `key: item.id` on the button.'
			}
		],
		why: {
			fr: 'L’état retient ce qui identifie l’entrée, pas sa place : la clé garde les boutons en place et la comparaison par `id` suit l’entrée quand l’ordre change.',
			en: 'State keeps what identifies the entry, not its place: the key keeps the buttons in place and the `id` comparison follows the item when the order changes.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Remise à zéro', en: 'Reset by key' },
		signature: 'export function Reset({ initial }) {',
		prompt: {
			fr: 'Un `<input>` non contrôlé démarre à `initial`. Un bouton `reset` le remet à `initial` en le remontant, sans toucher à l’état de l’input à la main.',
			en: 'An uncontrolled `<input>` starts at `initial`. A `reset` button puts it back to `initial` by remounting it, without touching the input’s state by hand.'
		},
		examples: [
			[
				`const v = await mount(h(Reset, { initial: 'seed' }));
await v.type('input', 'typed');
const before = v.find('input').value;
await v.click('#reset');
return [before, v.find('input').value];`,
				'["typed","seed"]'
			],
			[
				`const v = await mount(h(Reset, { initial: 'seed' }));
await v.type('input', 'typed');
return v.find('input').value;`,
				'"typed"'
			]
		],
		solution:
			"const [version, setVersion] = useState(0);\nreturn h('div', null,\n  h('input', { key: version, defaultValue: initial }),\n  h('button', { id: 'reset', onClick: () => setVersion((v) => v + 1) }, 'reset'));",
		hints: [
			{
				fr: 'Un input non contrôlé garde sa valeur dans le DOM : remettre la valeur demande un nouveau nœud, pas un setter.',
				en: 'An uncontrolled input keeps its value in the DOM: resetting it needs a new node, not a setter.'
			},
			{
				fr: 'Une clé `version` sur l’input, incrémentée par le bouton : une clé neuve est un remount.',
				en: 'A `version` key on the input, incremented by the button: a fresh key is a remount.'
			}
		],
		why: {
			fr: 'La clé est un outil de remise à zéro : elle force un nouveau nœud DOM, ce qui rend `defaultValue` à nouveau effectif sans écrire d’effet de synchronisation.',
			en: 'The key is a reset tool: it forces a new DOM node, which makes `defaultValue` effective again with no synchronisation effect.'
		}
	})
];
