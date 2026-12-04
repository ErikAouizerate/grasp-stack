import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Zéro affiché', en: 'Zero on screen' },
		signature: 'export function Count({ items }) {',
		prompt: {
			fr: 'Affiche `n articles` quand `items` en contient au moins un, et rien du tout quand il est vide. Le zéro ne doit pas apparaître.',
			en: 'Render `n articles` when `items` holds at least one, and nothing at all when it is empty. The zero must not show up.'
		},
		examples: [
			['const v = await mount(h(Count, { items: 3 })); return v.text();', '"3 articles"'],
			['const v = await mount(h(Count, { items: 0 })); return v.text();', '""']
		],
		solution: "return h('p', null, items > 0 ? items + ' articles' : null);",
		hints: [
			{
				fr: 'Un `&&` renvoie la valeur de gauche quand elle est falsy : ici `0`, que React affiche.',
				en: 'A `&&` returns its left operand when it is falsy: here `0`, which React renders.'
			},
			{
				fr: 'Une condition explicite (`items > 0 ? … : null`) sépare le calcul de l’affichage.',
				en: 'An explicit condition (`items > 0 ? … : null`) separates the computation from the rendering.'
			}
		],
		why: {
			fr: 'React n’affiche pas `null`, `undefined` ni les booléens, mais `0` oui : le garde doit produire `null`, pas une valeur falsy.',
			en: 'React renders neither `null`, `undefined` nor booleans, but it does render `0`: the guard has to produce `null`, not a falsy value.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Enfants utiles', en: 'Useful children' },
		signature: 'export function Labels({ children }) {',
		prompt: {
			fr: 'Rends les enfants affichables, séparés par `|`, dans l’ordre, en aplatissant les tableaux. Un `0` et une chaîne vide comptent, `null` et `false` non.',
			en: 'Render the renderable children, separated by `|`, in order, flattening arrays. A `0` and an empty string count, `null` and `false` do not.'
		},
		examples: [
			[
				"const v = await mount(h(Labels, null, 'a', null, 0, false, ['b', ''])); return v.text();",
				'"a|0|b|"'
			],
			['const v = await mount(h(Labels, null, "solo")); return v.text();', '"solo"']
		],
		solution: "return h('span', null, Children.toArray(children).join('|'));",
		hints: [
			{
				fr: 'Le tableau `children` n’est pas plat, et tous ses éléments ne s’affichent pas : il faut une normalisation avant de joindre.',
				en: 'The `children` array is not flat, and not every item renders: normalise before joining.'
			},
			{
				fr: '`Children.toArray(children)` aplatit, retire `null`, `undefined` et les booléens, et laisse `0` et `""`.',
				en: '`Children.toArray(children)` flattens, drops `null`, `undefined` and booleans, and keeps `0` and `""`.'
			}
		],
		why: {
			fr: '`Children.toArray` applique exactement la règle d’affichage de React : le résultat contient ce qui aurait été peint, et rien d’autre.',
			en: '`Children.toArray` applies React’s own display rule: the result holds what would have been painted, and nothing else.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Prop injectée', en: 'Injected prop' },
		signature: 'export function highlight(element) {',
		prompt: {
			fr: 'Renvoie une copie de l’élément dont `className` vaut `hl`, même si l’original en avait déjà un.',
			en: 'Return a copy of the element whose `className` is `hl`, even when the original already had one.'
		},
		examples: [
			["return highlight(h('b', { className: 'own' }, 'x')).props.className;", '"hl"'],
			["return highlight(h('b', null, 'x')).props.className;", '"hl"']
		],
		solution: "return cloneElement(element, { className: 'hl' });",
		hints: [
			{
				fr: 'On ne modifie pas un élément : on en fabrique un autre à partir du premier, sans changer son type ni ses enfants.',
				en: 'An element is not mutated: another one is built from the first, without changing its type or its children.'
			},
			{
				fr: '`cloneElement(element, config)` écrit les clés du config par-dessus les props existantes.',
				en: '`cloneElement(element, config)` writes the config’s keys over the existing props.'
			}
		],
		why: {
			fr: 'Le config de `cloneElement` remplace les props qu’il nomme : c’est ainsi qu’un parent impose un style à l’enfant qu’on lui a passé.',
			en: '`cloneElement`’s config replaces the props it names: that is how a parent imposes a style on the child it was handed.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Un seul enfant', en: 'Exactly one child' },
		signature: 'export function Single({ children }) {',
		prompt: {
			fr: 'Accepte exactement un enfant et rend `ok`. Zéro enfant, deux enfants ou un texte seul doivent lever.',
			en: 'Accept exactly one child and render `ok`. Zero children, two children or a lone string must throw.'
		},
		examples: [
			["const v = await mount(h(Single, null, h('i', null, 'x'))); return v.text();", '"ok"'],
			[
				"const v = await mount(h(Single, null, h('i', null, 'a'), h('i', null, 'b'))); return v.text();",
				'Error'
			],
			['const v = await mount(h(Single, null, "text")); return v.text();', 'Error']
		],
		solution: "Children.only(children);\nreturn h('b', null, 'ok');",
		hints: [
			{
				fr: 'Vérifier « un seul » veut dire un élément, pas un tableau de longueur 1 : un texte seul n’est pas un enfant valide ici.',
				en: '“Exactly one” means one element, not an array of length one: a lone string is not a valid child here.'
			},
			{
				fr: '`Children.only` fait ce contrôle et lève lui-même quand la forme ne convient pas.',
				en: '`Children.only` performs that check and throws by itself when the shape does not fit.'
			}
		],
		why: {
			fr: '`Children.only` exige un unique élément React : il rejette zéro enfant, plusieurs enfants et les textes, ce qu’un `children.length === 1` laisserait passer.',
			en: '`Children.only` requires a single React element: it rejects zero children, several children and strings, which `children.length === 1` would let through.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Type stable', en: 'Stable type' },
		signature: 'export function Shell({ as: Tag, child }) {',
		prompt: {
			fr: 'Rends `child` à l’intérieur de l’élément dont le nom est dans `as`. Changer de nom ne doit rien perdre de ce que `child` a saisi.',
			en: 'Render `child` inside the element named by `as`. Changing the name must not lose what `child` typed.'
		},
		examples: [
			[
				`function Field() {
  const [value, setValue] = useState('');
  return h('input', { value, onChange: (event) => setValue(event.target.value) });
}
const child = h(Field);
const v = await mount(h(Shell, { as: 'div', child }));
await v.type('input', 'ok');
await v.rerender(h(Shell, { as: 'div', child }));
return v.find('input').value;`,
				'"ok"'
			],
			[
				`function Field() {
  const [value, setValue] = useState('');
  return h('input', { value, onChange: (event) => setValue(event.target.value) });
}
const child = h(Field);
const v = await mount(h(Shell, { as: 'div', child }));
await v.type('input', 'ok');
await v.rerender(h(Shell, { as: 'section', child }));
return v.find('input').value;`,
				'""'
			]
		],
		solution: 'return h(Tag, null, child);',
		hints: [
			{
				fr: 'Le composant enfant ne change pas ; c’est le type de son parent qui change. La réconciliation regarde le type, pas seulement la position.',
				en: 'The child component does not change; its parent’s type does. Reconciliation looks at the type, not only the position.'
			},
			{
				fr: '`h(Tag, null, child)` suffit : la question est de savoir ce que React fait d’un type qui change au même endroit.',
				en: '`h(Tag, null, child)` is enough: the question is what React does with a type that changes in the same place.'
			}
		],
		why: {
			fr: 'Un type différent au même endroit jette le sous-arbre précédent : `Field` est remonté, son état repart de zéro, et la valeur saisie disparaît comme dans un vrai changement de conteneur.',
			en: 'A different type in the same place drops the previous subtree: `Field` remounts, its state starts over, and the typed value disappears as with a real container change.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Marqueur serveur', en: 'Server marker' },
		signature: 'export function html({ parts }) {',
		setup: ["import { renderToString } from 'react-dom/server';"],
		prompt: {
			fr: 'Sérialise un `<p>` dont le contenu est le tableau `parts`, dans l’ordre, exactement comme `renderToString` l’écrit.',
			en: 'Serialise a `<p>` whose content is the `parts` array, in order, exactly as `renderToString` writes it.'
		},
		examples: [
			["return html({ parts: ['a', 'b'] });", '"<p>a<!-- -->b</p>"'],
			["return html({ parts: ['solo'] });", '"<p>solo</p>"']
		],
		solution: "return renderToString(h('p', null, ...parts));",
		hints: [
			{
				fr: 'Le rendu serveur ne produit pas le même HTML que `renderToStaticMarkup` pour deux textes voisins.',
				en: 'Server rendering does not produce the same HTML as `renderToStaticMarkup` for two neighbouring texts.'
			},
			{
				fr: '`renderToString` insère un commentaire vide entre deux nœuds texte, pour que l’hydratation retrouve ses frontières.',
				en: '`renderToString` inserts an empty comment between two text nodes, so hydration finds its boundaries again.'
			}
		],
		why: {
			fr: '`renderToString` écrit `<!-- -->` entre deux textes adjacents : sans cette marque, le navigateur n’aurait qu’un seul nœud texte et l’hydratation ne saurait pas où couper.',
			en: '`renderToString` writes `<!-- -->` between adjacent texts: without that mark the browser would have one text node and hydration would not know where to split.'
		}
	})
];
