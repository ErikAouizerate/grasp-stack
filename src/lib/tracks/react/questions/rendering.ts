import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que produit `h("p", null, 0)` ?',
			en: 'What does `h("p", null, 0)` produce?'
		},
		['<p>0</p>', '<p></p>', '<p>false</p>', 'Une erreur de rendu'],
		0,
		{
			fr: '`0` est un enfant valide : React ne supprime que `null`, `undefined` et les booléens, donc `count && …` avec `count = 0` affiche `0`.',
			en: '`0` is a valid child: React only drops `null`, `undefined` and booleans, so `count && …` with `count = 0` prints `0`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un composant est rendu sans enfant : que vaut `props.children` ?',
			en: 'A component is rendered with no child: what is `props.children`?'
		},
		['undefined', 'null', '[]', "''"],
		0,
		{
			fr: 'Sans enfant, la clé existe et vaut `undefined` : tester `children == null` couvre l’absence, alors que `children.length` lève sur `undefined`.',
			en: 'With no child the key exists and is `undefined`: testing `children == null` covers absence, while `children.length` throws on `undefined`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que devient `<Item label="x" />` avec le runtime classique ?',
			en: 'What does `<Item label="x" />` become with the classic runtime?'
		},
		[
			"h(Item, { label: 'x' })",
			"h('Item', { label: 'x' })",
			"h(Item, { label: 'x', children: undefined })",
			"Item({ label: 'x' })"
		],
		0,
		{
			fr: 'JSX n’est qu’un appel à `createElement` : le type est la valeur de `Item`, pas une chaîne. Appeler `Item(...)` directement sortirait du rendu et casserait les hooks.',
			en: 'JSX is just a call to `createElement`: the type is the value of `Item`, not a string. Calling `Item(...)` directly would run outside the render and break hooks.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `h("i", null, ["a", ["b"]])` ?',
			en: 'What does `h("i", null, ["a", ["b"]])` render?'
		},
		['<i>ab</i>', '<i>a b</i>', '<i>a,b</i>', 'Une erreur : un tableau imbriqué'],
		0,
		{
			fr: 'Les tableaux d’enfants sont aplatis et concaténés sans séparateur : le `["a", ["b"]]` donne le texte `ab`.',
			en: 'Child arrays are flattened and concatenated with no separator: `["a", ["b"]]` becomes the text `ab`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `h("div", { children: "a" }, "b").props.children` ?',
			en: 'What is `h("div", { children: "a" }, "b").props.children`?'
		},
		["'b'", "'a'", "['a', 'b']", "'ab'"],
		0,
		{
			fr: 'Les enfants passés en arguments écrasent `children` du config : `createElement` les écrit après avoir copié les props.',
			en: 'Children passed as arguments overwrite `children` from the config: `createElement` writes them after copying the props.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `cloneElement(h("li", { className: "own" }), { className: "next" }).props.className` ?',
			en: 'What is `cloneElement(h("li", { className: "own" }), { className: "next" }).props.className`?'
		},
		["'next'", "'own'", "'own next'", 'undefined'],
		0,
		{
			fr: 'Le config de `cloneElement` est appliqué par-dessus les props de l’élément : il remplace les clés qu’il nomme, il ne les fusionne pas.',
			en: '`cloneElement`’s config is applied over the element’s props: it replaces the keys it names, it does not merge them.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `Children.toArray([null, "a", false, 0, "", ["b"]])` ?',
			en: 'What is `Children.toArray([null, "a", false, 0, "", ["b"]])`?'
		},
		["['a', 0, '', 'b']", "['a', 0, 'b']", "['a', 'b']", "[null, 'a', false, 0, '', 'b']"],
		0,
		{
			fr: '`toArray` aplatit les tableaux et retire `null`, `undefined` et les booléens — mais garde `0` et la chaîne vide, qui sont des enfants affichés.',
			en: '`toArray` flattens arrays and drops `null`, `undefined` and booleans — but keeps `0` and the empty string, which are rendered children.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `Children.count([null, "a", false, 0, "", ["b"]])` ?',
			en: 'What is `Children.count([null, "a", false, 0, "", ["b"]])`?'
		},
		['6', '3', '4', '2'],
		0,
		{
			fr: '`count` compte les emplacements, pas les enfants affichables : `null`, `false` et la chaîne vide occupent une place, et un tableau imbriqué ajoute ses éléments.',
			en: '`count` counts slots, not renderable children: `null`, `false` and the empty string take a slot, and a nested array adds its own items.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un composant reçoit `{ a: 1 }` comme enfant. Que fait React ?',
			en: 'A component receives `{ a: 1 }` as a child. What does React do?'
		},
		[
			{ fr: 'Il lève « Objects are not valid as a React child »', en: 'It throws “Objects are not valid as a React child”' },
			{ fr: 'Il affiche `[object Object]`', en: 'It prints `[object Object]`' },
			{ fr: 'Il affiche `{"a":1}`', en: 'It prints `{"a":1}`' },
			{ fr: 'Il ignore l’enfant', en: 'It ignores the child' }
		],
		0,
		{
			fr: 'Seuls les chaînes, nombres, éléments, fragments, tableaux et portails sont des enfants ; un objet nu lève, et c’est volontaire.',
			en: 'Only strings, numbers, elements, fragments, arrays and portals are children; a bare object throws, deliberately.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux écritures d’un fragment : `<>…</>` et `<Fragment>…</Fragment>`. Laquelle accepte une `key` ?',
			en: 'Two fragment spellings: `<>…</>` and `<Fragment>…</Fragment>`. Which one accepts a `key`?'
		},
		[
			{ fr: 'Seulement `Fragment`, importé', en: 'Only `Fragment`, imported' },
			{ fr: 'Les deux', en: 'Both' },
			{ fr: 'Aucune : une clé sur un fragment n’a pas de sens', en: 'Neither: a key on a fragment is meaningless' },
			{ fr: 'Seulement `<>…</>`', en: 'Only `<>…</>`' }
		],
		0,
		{
			fr: 'La syntaxe courte ne peut pas porter d’attribut : pour donner une clé à un fragment dans une liste, il faut importer `Fragment` et écrire `<Fragment key={…}>`.',
			en: 'The short syntax cannot carry an attribute: to give a fragment a key in a list, import `Fragment` and write `<Fragment key={…}>`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `h("div", { dangerouslySetInnerHTML: { __html: "<b>x</b>" } }, "kid")` ?',
			en: 'What does `h("div", { dangerouslySetInnerHTML: { __html: "<b>x</b>" } }, "kid")` do?'
		},
		[
			{ fr: 'Il lève : les deux enfants sont exclusifs', en: 'It throws: the two children are exclusive' },
			{ fr: 'Il affiche `<b>x</b>kid`', en: 'It renders `<b>x</b>kid`' },
			{ fr: 'Il affiche `kid`', en: 'It renders `kid`' },
			{ fr: 'Il affiche `<b>x</b>` et ignore `kid`', en: 'It renders `<b>x</b>` and ignores `kid`' }
		],
		0,
		{
			fr: 'React refuse deux sources de contenu pour un même nœud : `children` et `dangerouslySetInnerHTML` ne peuvent pas coexister.',
			en: 'React refuses two content sources for one node: `children` and `dangerouslySetInnerHTML` cannot coexist.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi `renderToString(<><i>a</i>b</>)` écrit-il `<!-- -->` entre le `<i>` et le texte ?',
			en: 'Why does `renderToString(<><i>a</i>b</>)` write `<!-- -->` between the `<i>` and the text?'
		},
		[
			{ fr: 'Pour délimiter deux nœuds texte adjacents', en: 'To delimit two adjacent text nodes' },
			{ fr: 'Pour marquer la frontière d’hydratation', en: 'To mark the hydration boundary' },
			{ fr: 'Pour garder une place à `Suspense`', en: 'To reserve a slot for `Suspense`' },
			{ fr: 'C’est un artefact de développement, absent en production', en: 'It is a development artefact, absent in production' }
		],
		0,
		{
			fr: 'Le HTML ne sait pas distinguer deux nœuds texte collés : le commentaire vide les sépare, et l’hydratation retombe sur les mêmes frontières.',
			en: 'HTML cannot tell two glued text nodes apart: the empty comment separates them, and hydration lands on the same boundaries.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Sur un tableau vide, que rend `{items.length && h("p", null, "x")}` ?',
			en: 'On an empty array, what does `{items.length && h("p", null, "x")}` render?'
		},
		['0', 'Rien', 'Une erreur', '`false`'],
		0,
		{
			fr: '`0 && …` vaut `0`, et `0` est affiché : le garde doit être `items.length > 0` ou une comparaison explicite.',
			en: '`0 && …` evaluates to `0`, and `0` is rendered: the guard has to be `items.length > 0` or an explicit comparison.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un composant reçoit une fonction comme enfant : `h("div", null, Child)`. Que se passe-t-il ?',
			en: 'A component receives a function as a child: `h("div", null, Child)`. What happens?'
		},
		[
			{ fr: 'Rien n’est rendu, et React avertit qu’une fonction n’est pas un enfant', en: 'Nothing is rendered, and React warns that a function is not a child' },
			{ fr: 'Le composant est monté', en: 'The component mounts' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La source de la fonction est affichée', en: 'The function source is printed' }
		],
		0,
		{
			fr: 'Un composant s’utilise comme élément (`h(Child)`), pas comme valeur : React ignore une fonction enfant et le signale en développement.',
			en: 'A component is used as an element (`h(Child)`), not as a value: React ignores a function child and reports it in development.'
		}
	),
	q(
		'moyen',
		{
			fr: '`isValidElement(createPortal(h("i"), document.body))` vaut quoi ?',
			en: 'What is `isValidElement(createPortal(h("i"), document.body))`?'
		},
		['false', 'true', 'Il lève', 'Cela dépend du conteneur'],
		0,
		{
			fr: 'Un portail est un objet `$$typeof` différent d’un élément : `isValidElement` ne le reconnaît pas, même s’il est rendu comme un enfant.',
			en: 'A portal carries a different `$$typeof` than an element: `isValidElement` does not recognise it, even though it renders as a child.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Le même objet élément est passé deux fois à `root.render`. Combien de rendus du composant ?',
			en: 'The same element object is passed to `root.render` twice. How many component renders?'
		},
		['Un seul', 'Deux', 'Aucun', 'React lève'],
		0,
		{
			fr: 'Un élément identique (même référence, même type, mêmes props) ne demande aucun travail : React sort sans re-rendre. Un nouvel élément, même égal en valeur, re-rend.',
			en: 'An identical element (same reference, same type, same props) asks for no work: React bails out. A fresh element, even equal by value, re-renders.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `h("span", null, 1, null, 2).props.children` ?',
			en: 'What is `h("span", null, 1, null, 2).props.children`?'
		},
		['[1, null, 2]', "[1, 2]", "'12'", '12'],
		0,
		{
			fr: 'Plusieurs arguments deviennent un tableau tel quel, `null` compris : `null` n’est retiré qu’au rendu, pas à la création de l’élément.',
			en: 'Several arguments become an array as given, `null` included: `null` is dropped at render time, not at element creation.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `h("li", { key: "a" }).props.key` ?',
			en: 'What is `h("li", { key: "a" }).props.key`?'
		},
		['undefined', "'a'", 'null', 'Une exception'],
		0,
		{
			fr: '`key` (comme `ref` en React 18) est extrait du config dans `element.key` : le composant ne le voit pas dans ses props.',
			en: '`key` (like `ref` in React 18) is extracted into `element.key`: the component never sees it in its props.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un `<input>` contrôlé est monté, puis le parent change le type de son conteneur de `div` à `section`, même position, même enfant. Que devient la valeur saisie ?',
			en: 'A controlled `<input>` is mounted, then the parent changes its container type from `div` to `section`, same position, same child. What happens to the typed value?'
		},
		[
			{ fr: 'Elle est perdue : le sous-arbre est remonté', en: 'It is lost: the subtree is remounted' },
			{ fr: 'Elle est conservée : le composant est le même', en: 'It is kept: the component is the same' },
			{ fr: 'React lève une erreur de type', en: 'React throws a type error' },
			{ fr: 'Seul le DOM change, l’état reste', en: 'Only the DOM changes, the state stays' }
		],
		0,
		{
			fr: 'La réconciliation compare le type et la position : un type différent au même endroit jette l’ancien sous-arbre, état compris, et monte le nouveau.',
			en: 'Reconciliation compares type and position: a different type at the same place drops the old subtree, state included, and mounts the new one.'
		}
	),
	q(
		'difficile',
		{
			fr: '`function App() { const Item = () => h("i", null, "x"); return h(Item); }` : que se passe-t-il à chaque rendu de `App` ?',
			en: '`function App() { const Item = () => h("i", null, "x"); return h(Item); }`: what happens on every render of `App`?'
		},
		[
			{ fr: '`Item` est un nouveau type : il est remonté, son état et ses effets sont perdus', en: '`Item` is a new type: it remounts, its state and effects are lost' },
			{ fr: 'Rien : React reconnaît la fonction à sa source', en: 'Nothing: React recognises the function by its source' },
			{ fr: 'React lève une erreur de composant récursif', en: 'React throws a recursive-component error' },
			{ fr: '`Item` est mémorisé automatiquement', en: '`Item` is memoised automatically' }
		],
		0,
		{
			fr: 'Un composant déclaré dans le corps d’un autre est recréé à chaque rendu : le type change, donc React démonte et remonte au lieu de mettre à jour.',
			en: 'A component declared inside another is recreated on every render: the type changes, so React unmounts and remounts instead of updating.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant `Item` utilise `useState`. `App` écrit `return Item({ id })` au lieu de `return h(Item, { id })`. Que se passe-t-il ?',
			en: 'A component `Item` uses `useState`. `App` writes `return Item({ id })` instead of `return h(Item, { id })`. What happens?'
		},
		[
			{ fr: 'Appel direct d’un hook hors rendu : « Invalid hook call »', en: 'A hook called outside a render: “Invalid hook call”' },
			{ fr: 'Les éléments sont rendus normalement', en: 'The elements render normally' },
			{ fr: 'React le rend mais sans effets', en: 'React renders it but without effects' },
			{ fr: 'Une erreur de syntaxe', en: 'A syntax error' }
		],
		0,
		{
			fr: 'Appeler `Item(...)` exécute ses hooks dans le rendu de `App` : le dispatcher courant est celui de `App`, et l’ordre des hooks casse. Un élément doit rester un élément.',
			en: 'Calling `Item(...)` runs its hooks inside `App`’s render: the current dispatcher is `App`’s, and the hook order breaks. An element has to stay an element.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant renvoie `[h("li", null, "a"), h("li", null, "b")]` sans `key`. Que fait React ?',
			en: 'A component returns `[h("li", null, "a"), h("li", null, "b")]` with no `key`. What does React do?'
		},
		[
			{ fr: 'Il rend les deux et avertit que chaque enfant d’une liste a besoin d’une clé', en: 'It renders both and warns that every child in a list needs a key' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il en rend un seul', en: 'It renders only one' },
			{ fr: 'Il ajoute des clés automatiquement', en: 'It adds keys automatically' }
		],
		0,
		{
			fr: 'Sans clé, React utilise l’index : le rendu passe, mais l’avertissement signale que l’identité dépendra de l’ordre.',
			en: 'Without a key React uses the index: the render succeeds, but the warning says identity will depend on order.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Le HTML du serveur contient `<p>7</p>` et le premier rendu client vaut `8`. Que fait React 19 à l’hydratation ?',
			en: 'The server HTML says `<p>7</p>` and the first client render says `8`. What does React 19 do while hydrating?'
		},
		[
			{ fr: 'Il signale la différence et re-rend la racine côté client', en: 'It reports the mismatch and re-renders the root on the client' },
			{ fr: 'Il conserve le `7` du serveur', en: 'It keeps the server’s `7`' },
			{ fr: 'Il panique et laisse la page morte', en: 'It panics and leaves a dead page' },
			{ fr: 'Il lève une erreur pendant le rendu client', en: 'It throws during the client render' }
		],
		0,
		{
			fr: 'React 19 abandonne l’hydratation de la racine et la re-rend entièrement : la page est correcte, mais tout ce qui était interactif est reconstruit.',
			en: 'React 19 gives up hydrating the root and re-renders it entirely: the page ends up correct, but everything interactive is rebuilt.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant appelle `useLayoutEffect` et il est rendu par `renderToString`. Que se passe-t-il ?',
			en: 'A component calls `useLayoutEffect` and is rendered by `renderToString`. What happens?'
		},
		[
			{ fr: 'L’effet ne s’exécute pas et React avertit', en: 'The effect does not run and React warns' },
			{ fr: 'L’effet s’exécute avant la sérialisation', en: 'The effect runs before serialisation' },
			{ fr: 'L’effet s’exécute après la sérialisation', en: 'The effect runs after serialisation' },
			{ fr: 'Le rendu lève', en: 'The render throws' }
		],
		0,
		{
			fr: 'Il n’y a ni DOM ni peinture sur le serveur : `useLayoutEffect` y est sans objet, React le signale, et la logique de mesure doit descendre dans `useEffect` ou un effet client.',
			en: 'There is no DOM and no paint on the server: `useLayoutEffect` has nothing to do there, React says so, and measurement logic belongs in `useEffect` or a client effect.'
		}
	),
	q(
		'difficile',
		{
			fr: '`renderToString` exécute-t-il les `useEffect` du composant ?',
			en: 'Does `renderToString` run the component’s `useEffect`?'
		},
		[
			{ fr: 'Non : les effets ne s’exécutent jamais sur le serveur', en: 'No: effects never run on the server' },
			{ fr: 'Oui, avant la sérialisation', en: 'Yes, before serialisation' },
			{ fr: 'Oui, après la sérialisation', en: 'Yes, after serialisation' },
			{ fr: 'Oui, mais seulement ceux avec `[]`', en: 'Yes, but only those with `[]`' }
		],
		0,
		{
			fr: 'Le rendu serveur produit du HTML, il ne « monte » rien : aucun effet ne s’exécute, ni `useEffect` ni `useLayoutEffect`, et l’abonnement doit être refait côté client.',
			en: 'Server rendering produces HTML, it mounts nothing: no effect runs, neither `useEffect` nor `useLayoutEffect`, and subscriptions must be set up again on the client.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un enfant reçoit déjà `children: "old"`. `cloneElement(child, { children: "new" })` rend quoi ?',
			en: 'A child already has `children: "old"`. What does `cloneElement(child, { children: "new" })` render?'
		},
		['`new`', '`old` puis `new`', '`old`', 'Il lève : `children` est réservé'],
		0,
		{
			fr: 'Le config de `cloneElement` remplace `children` comme n’importe quelle prop : c’est le mécanisme des composants qui injectent du contenu dans leurs enfants.',
			en: '`cloneElement`’s config replaces `children` like any other prop: that is how components inject content into their children.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que renvoie `Object.isFrozen(h("div", { a: 1 }).props)` en développement ?',
			en: 'What does `Object.isFrozen(h("div", { a: 1 }).props)` return in development?'
		},
		['true', 'false', 'true seulement en production', 'Il lève'],
		0,
		{
			fr: 'React gèle les props en développement pour rendre une mutation visible : `props.a = 2` ne change rien, et le code qui s’en servait pour « faire passer » une valeur est cassé en production.',
			en: 'React freezes props in development so a mutation shows up: `props.a = 2` changes nothing, and code that relied on it to “pass a value along” is broken in production.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste rend `[<>, "a"</>, <>, "b"</>]` avec `<>…</>`. Que se passe-t-il ?',
			en: 'A list renders `[<>, "a"</>, <>, "b"</>]` with `<>…</>`. What happens?'
		},
		[
			{ fr: 'React ne peut pas leur donner de clé et avertit', en: 'React cannot give them a key and warns' },
			{ fr: 'La syntaxe courte accepte une clé implicite par index', en: 'The short syntax accepts an implicit key by index' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Les fragments sont fusionnés', en: 'The fragments are merged' }
		],
		0,
		{
			fr: 'La syntaxe courte ne prend aucun attribut : dans un tableau, le fragment doit être importé et écrit `<Fragment key={…}>`, sinon l’identité retombe sur l’index.',
			en: 'The short syntax takes no attribute: in an array the fragment has to be imported and written `<Fragment key={…}>`, or identity falls back to the index.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que fait `Children.map([["a"], ["b", ["c"]]], (child) => child)` ?',
			en: 'What does `Children.map([["a"], ["b", ["c"]]], (child) => child)` do?'
		},
		[
			{ fr: 'Il aplatit les tableaux et renvoie `["a", "b", "c"]`', en: 'It flattens arrays and returns `["a", "b", "c"]`' },
			{ fr: 'Il garde la structure imbriquée', en: 'It keeps the nested structure' },
			{ fr: 'Il lève sur un tableau imbriqué', en: 'It throws on a nested array' },
			{ fr: 'Il renvoie uniquement le premier niveau', en: 'It returns only the first level' }
		],
		0,
		{
			fr: 'Comme `toArray`, `Children.map` traverse les tableaux en profondeur et applique la fonction à chaque feuille : la structure d’origine n’est pas conservée.',
			en: 'Like `toArray`, `Children.map` walks arrays in depth and applies the function to each leaf: the original structure is not preserved.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une frontière d’erreur entoure un bouton dont le `onClick` lève. Que fait la frontière ?',
			en: 'An error boundary wraps a button whose `onClick` throws. What does the boundary do?'
		},
		[
			{ fr: 'Rien : elle n’attrape pas les erreurs des gestionnaires d’événements', en: 'Nothing: it does not catch event-handler errors' },
			{ fr: 'Elle affiche son contenu de secours', en: 'It shows its fallback' },
			{ fr: 'Elle rejoue le clic', en: 'It replays the click' },
			{ fr: 'Elle démonte l’application', en: 'It unmounts the application' }
		],
		0,
		{
			fr: 'Une frontière attrape ce qui lève pendant le rendu, le cycle de vie et les constructeurs : pas les événements, pas le code asynchrone, qui demandent un `try/catch` ou un état d’erreur.',
			en: 'A boundary catches what throws during rendering, lifecycle and constructors: not events, not asynchronous code, which need a `try/catch` or an error state.'
		}
	)
];
