import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Deux par clic', en: 'Two per click' },
		signature: 'export function Counter() {',
		prompt: {
			fr: 'Un bouton qui ajoute deux au compteur à chaque clic, sans jamais lire `count` dans le gestionnaire.',
			en: 'A button that adds two to the counter on each click, without ever reading `count` in the handler.'
		},
		examples: [
			[
				`const v = await mount(h(Counter));
await v.click('button');
return v.text();`,
				'"2"'
			],
			[
				`const v = await mount(h(Counter));
await v.click('button');
await v.click('button');
return v.text();`,
				'"4"'
			]
		],
		solution:
			"const [count, setCount] = useState(0);\nreturn h('button', { onClick: () => {\n  setCount((n) => n + 1);\n  setCount((n) => n + 1);\n} }, count);",
		hints: [
			{
				fr: 'Deux `setCount(count + 1)` demanderaient la même valeur deux fois : le compteur n’avancerait que de un.',
				en: 'Two `setCount(count + 1)` calls would ask for the same value twice: the counter would only move by one.'
			},
			{
				fr: 'La forme fonctionnelle reçoit la valeur en file : `setCount((n) => n + 1)` deux fois donne bien `+2`.',
				en: 'The functional form receives the queued value: two `setCount((n) => n + 1)` calls do give `+2`.'
			}
		],
		why: {
			fr: 'Les mises à jour fonctionnelles s’empilent et s’appliquent dans l’ordre au rendu suivant : chacune part du résultat de la précédente.',
			en: 'Functional updates queue and apply in order on the next render: each starts from the previous one’s result.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Formulaire', en: 'Form' },
		signature: 'export function Profile() {',
		prompt: {
			fr: 'Deux champs contrôlés, `name` et `email`, dans un seul état objet. Affiche `name|email` dans un `<output>`.',
			en: 'Two controlled fields, `name` and `email`, in a single object state. Render `name|email` in an `<output>`.'
		},
		examples: [
			[
				`const v = await mount(h(Profile));
await v.type('#name', 'ada');
return v.find('output').textContent;`,
				'"ada|"'
			],
			[
				`const v = await mount(h(Profile));
await v.type('#name', 'ada');
await v.type('#email', 'a@b.c');
return v.find('output').textContent;`,
				'"ada|a@b.c"'
			]
		],
		solution:
			"const [form, setForm] = useState({ name: '', email: '' });\nconst change = (key) => (event) => {\n  setForm((current) => ({ ...current, [key]: event.target.value }));\n};\nreturn h('div', null,\n  h('input', { id: 'name', value: form.name, onChange: change('name') }),\n  h('input', { id: 'email', value: form.email, onChange: change('email') }),\n  h('output', null, form.name + '|' + form.email));",
		hints: [
			{
				fr: 'Un setter de hook remplace la valeur entière : écrire une seule clé demande de repartir de l’objet courant.',
				en: 'A hook setter replaces the whole value: writing one key means starting from the current object.'
			},
			{
				fr: 'La forme fonctionnelle `setForm((current) => ({ ...current, [key]: value }))` ne dépend d’aucune fermeture.',
				en: 'The functional form `setForm((current) => ({ ...current, [key]: value }))` depends on no closure.'
			}
		],
		why: {
			fr: 'Chaque frappe produit un objet neuf avec une seule clé changée : la référence bouge, donc React re-rend, et les autres champs sont conservés par le spread.',
			en: 'Each keystroke produces a new object with one key changed: the reference moves, so React re-renders, and the other fields are kept by the spread.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Liste immuable', en: 'Immutable list' },
		signature: 'export function Tags() {',
		prompt: {
			fr: 'Un état `["a"]`. Le bouton `add` ajoute `b` à la fin, le bouton `remove` retire le premier élément, et affiche la liste jointe par `,`.',
			en: 'State starts as `["a"]`. The `add` button appends `b`, the `remove` button drops the first item, and the list is rendered joined by `,`.'
		},
		examples: [
			[
				`const v = await mount(h(Tags));
await v.click('#add');
await v.click('#add');
return v.find('i').textContent;`,
				'"a,b,b"'
			],
			[
				`const v = await mount(h(Tags));
await v.click('#add');
await v.click('#remove');
return v.find('i').textContent;`,
				'"b"'
			]
		],
		solution:
			"const [tags, setTags] = useState(['a']);\nreturn h('div', null,\n  h('button', { id: 'add', onClick: () => setTags((list) => [...list, 'b']) }, '+'),\n  h('button', { id: 'remove', onClick: () => setTags((list) => list.slice(1)) }, '-'),\n  h('i', null, tags.join(',')));",
		hints: [
			{
				fr: '`push` et `shift` mutent le tableau et gardent la même référence : React ne verrait rien changer.',
				en: '`push` and `shift` mutate the array and keep the same reference: React would see no change.'
			},
			{
				fr: 'Le spread crée le nouveau tableau, `slice(1)` retire le premier sans toucher à l’ancien.',
				en: 'Spread creates the new array, `slice(1)` removes the first without touching the old one.'
			}
		],
		why: {
			fr: 'L’immuabilité est le contrat de la comparaison d’identité : un nouveau tableau à chaque geste est ce qui rend le changement visible à React.',
			en: 'Immutability is the contract of identity comparison: a new array on every gesture is what makes the change visible to React.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Filtre dérivé', en: 'Derived filter' },
		signature: 'export function Found({ items, query }) {',
		prompt: {
			fr: 'Rends les `name` des éléments dont le nom contient `query`, sans tenir compte de la casse, joints par `,`. Rien d’autre que le rendu ne doit calculer la liste.',
			en: 'Render the `name`s of the items whose name contains `query`, case-insensitively, joined by `,`. Nothing but the render should compute the list.'
		},
		examples: [
			[
				"const items = [{ name: 'react' }, { name: 'vue' }];\nconst v = await mount(h(Found, { items, query: 'V' }));\nreturn v.text();",
				'"vue"'
			],
			[
				"const items = [{ name: 'react' }, { name: 'vue' }];\nconst v = await mount(h(Found, { items, query: 'V' }));\nawait v.rerender(h(Found, { items, query: '' }));\nreturn v.text();",
				'"react,vue"'
			]
		],
		solution:
			"return h('i', null,\n  items\n    .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))\n    .map((item) => item.name)\n    .join(','));",
		hints: [
			{
				fr: 'Un état qui recopie `items` filtré serait en retard d’un rendu, et périmé dès que la prop change sans effet.',
				en: 'State copying the filtered `items` would be one render behind, and stale as soon as the prop changes without an effect.'
			},
			{
				fr: '`filter` puis `map` puis `join` directement dans le rendu : la liste est calculée à chaque rendu et reste juste.',
				en: '`filter`, `map`, `join` directly in the render: the list is computed on every render and stays correct.'
			}
		],
		why: {
			fr: 'Une valeur dérivable des props n’est pas un état : la calculer pendant le rendu supprime la synchronisation, donc les désynchronisations.',
			en: 'A value derivable from props is not state: computing it during render removes the synchronisation, hence the drift.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Panier réducteur', en: 'Reducer cart' },
		signature: 'export function Cart() {',
		prompt: {
			fr: 'Un `useReducer` gère une liste d’identifiants : `add` avec un `id` ajoute, `remove` avec un `id` retire, `clear` vide. Affiche les identifiants joints par `,`.',
			en: 'A `useReducer` manages a list of ids: `add` with an `id` appends, `remove` with an `id` drops, `clear` empties. Render the ids joined by `,`.'
		},
		examples: [
			[
				`const v = await mount(h(Cart));
await v.click('#add1');
await v.click('#add2');
await v.click('#add2');
return v.find('i').textContent;`,
				'"1,2,2"'
			],
			[
				`const v = await mount(h(Cart));
await v.click('#add1');
await v.click('#add2');
await v.click('#remove1');
return v.find('i').textContent;`,
				'"2"'
			]
		],
		solution:
			"const reduce = (state, action) => {\n  if (action.type === 'add') return [...state, action.id];\n  if (action.type === 'remove') return state.filter((id) => id !== action.id);\n  return [];\n};\nconst [ids, dispatch] = useReducer(reduce, []);\nreturn h('div', null,\n  h('button', { id: 'add1', onClick: () => dispatch({ type: 'add', id: 1 }) }, '+1'),\n  h('button', { id: 'add2', onClick: () => dispatch({ type: 'add', id: 2 }) }, '+2'),\n  h('button', { id: 'remove1', onClick: () => dispatch({ type: 'remove', id: 1 }) }, '-1'),\n  h('button', { id: 'clear', onClick: () => dispatch({ type: 'clear' }) }, 'clear'),\n  h('i', null, ids.join(',')));",
		hints: [
			{
				fr: 'Le réducteur reçoit l’état et l’action, et rend le suivant : chaque branche produit un nouveau tableau, aucune ne mute.',
				en: 'The reducer receives the state and the action and returns the next one: each branch produces a new array, none mutates.'
			},
			{
				fr: '`[...state, action.id]` pour ajouter, `state.filter((id) => id !== action.id)` pour retirer, `[]` pour vider.',
				en: '`[...state, action.id]` to append, `state.filter((id) => id !== action.id)` to drop, `[]` to empty.'
			}
		],
		why: {
			fr: 'Le réducteur est la seule porte de l’état : chaque action décrit une transition complète, et une action inconnue rend un état vide au lieu de laisser passer.',
			en: 'The reducer is the only door to state: each action describes a whole transition, and an unknown action returns an empty state instead of passing through.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Brouillon synchronisé', en: 'Synced draft' },
		signature: 'export function Draft({ text }) {',
		prompt: {
			fr: 'Un `<input>` démarre avec `text` et laisse saisir un brouillon. Une nouvelle valeur de `text` le réinitialise, mais un rendu avec le même `text` doit conserver la saisie. Sans effet.',
			en: 'An `<input>` starts with `text` and lets the user type a draft. A new `text` resets it, but a render with the same `text` must keep the input. No effect.'
		},
		examples: [
			[
				`const v = await mount(h(Draft, { text: 'start' }));
await v.type('input', 'typed');
await v.rerender(h(Draft, { text: 'start' }));
return v.find('input').value;`,
				'"typed"'
			],
			[
				`const v = await mount(h(Draft, { text: 'start' }));
await v.type('input', 'typed');
await v.rerender(h(Draft, { text: 'next' }));
return v.find('input').value;`,
				'"next"'
			]
		],
		solution:
			"const [draft, setDraft] = useState(text);\nconst [seen, setSeen] = useState(text);\nif (text !== seen) {\n  setSeen(text);\n  setDraft(text);\n}\nreturn h('input', { value: draft, onChange: (event) => setDraft(event.target.value) });",
		hints: [
			{
				fr: 'Un effet corrigerait après avoir peint l’ancienne valeur : ici, la correction doit précéder le commit.',
				en: 'An effect would correct after painting the old value: here the correction must come before the commit.'
			},
			{
				fr: 'Comparer `text` à une trace de la dernière valeur vue, et mettre à jour trace et brouillon pendant le rendu.',
				en: 'Compare `text` with a trace of the last value seen, and update both trace and draft during the render.'
			}
		],
		why: {
			fr: 'C’est l’ajustement d’état pendant le rendu : la condition reste stable, React re-rend immédiatement avant le commit, et une prop inchangée n’écrase pas la saisie.',
			en: 'This is adjusting state while rendering: the condition stays stable, React re-renders immediately before the commit, and an unchanged prop does not overwrite the input.'
		}
	})
];
