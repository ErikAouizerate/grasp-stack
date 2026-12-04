import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Quand la valeur par défaut de `createContext("light")` est-elle lue ?',
			en: 'When is `createContext("light")`’s default value read?'
		},
		[
			{ fr: 'Quand le consommateur n’a aucun fournisseur au-dessus de lui', en: 'When the consumer has no provider above it' },
			{ fr: 'À chaque rendu, avant la valeur du fournisseur', en: 'On every render, before the provider’s value' },
			{ fr: 'Quand le fournisseur passe `undefined`', en: 'When the provider passes `undefined`' },
			{ fr: 'Jamais : elle sert de documentation', en: 'Never: it documents the shape' }
		],
		0,
		{
			fr: 'La valeur par défaut est un filet pour l’arbre sans fournisseur : dès qu’un `Provider` existe, sa valeur gagne, `undefined` compris.',
			en: 'The default is a net for a tree with no provider: as soon as a `Provider` exists its value wins, `undefined` included.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un consommateur de contexte re-rend-il quand la valeur du fournisseur change ?',
			en: 'Does a context consumer re-render when the provider’s value changes?'
		},
		[
			{ fr: 'Oui, même s’il est mémoïsé', en: 'Yes, even when memoised' },
			{ fr: 'Non, sauf si ses props changent', en: 'No, unless its props change' },
			{ fr: 'Seulement en `StrictMode`', en: 'Only under `StrictMode`' },
			{ fr: 'Seulement si la valeur est un objet', en: 'Only if the value is an object' }
		],
		0,
		{
			fr: 'Le contexte est une dépendance de rendu comme une prop : une nouvelle valeur re-rend les consommateurs, et `memo` ne les protège pas.',
			en: 'Context is a render dependency like a prop: a new value re-renders consumers, and `memo` does not shield them.'
		}
	),
	q(
		'facile',
		{
			fr: 'Deux `Provider` du même contexte sont imbriqués. Quelle valeur voit le consommateur le plus profond ?',
			en: 'Two `Provider`s of the same context are nested. What value does the deepest consumer see?'
		},
		[
			{ fr: 'Celle du fournisseur le plus proche', en: 'The nearest provider’s' },
			{ fr: 'Celle du fournisseur racine', en: 'The root provider’s' },
			{ fr: 'Les deux fusionnées', en: 'Both, merged' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un fournisseur remplace la valeur pour son sous-arbre : les plus profonds écrasent, et l’extérieur garde la sienne.',
			en: 'A provider replaces the value for its subtree: deeper ones overwrite, and the outside keeps its own.'
		}
	),
	q(
		'facile',
		{
			fr: 'Peut-on écrire `<Ctx value={…}>` en React 19, sans `.Provider` ?',
			en: 'Can you write `<Ctx value={…}>` in React 19, without `.Provider`?'
		},
		[
			{ fr: 'Oui : le contexte lui-même est un fournisseur', en: 'Yes: the context itself is a provider' },
			{ fr: 'Non : `.Provider` reste obligatoire', en: 'No: `.Provider` stays mandatory' },
			{ fr: 'Oui, mais seulement côté serveur', en: 'Yes, but server-side only' },
			{ fr: 'Non : il faut un `use` explicite', en: 'No: an explicit `use` is required' }
		],
		0,
		{
			fr: 'React 19 accepte le contexte comme type d’élément ; `.Provider` reste valide, mais la forme courte est désormais celle des exemples.',
			en: 'React 19 accepts the context as an element type; `.Provider` still works, but the short form is now the documented one.'
		}
	),
	q(
		'moyen',
		{
			fr: '`<Ctx.Provider value={undefined}>` autour d’un consommateur : que lit-il ?',
			en: '`<Ctx.Provider value={undefined}>` around a consumer: what does it read?'
		},
		[
			{ fr: '`undefined`, pas la valeur par défaut', en: '`undefined`, not the default value' },
			{ fr: 'La valeur par défaut', en: 'The default value' },
			{ fr: '`null`', en: '`null`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La valeur par défaut ne sert qu’en l’absence de fournisseur : un fournisseur qui passe `undefined` fournit `undefined`.',
			en: 'The default only serves when no provider exists: a provider passing `undefined` provides `undefined`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`<Ctx.Provider value={{ user }}>` recrée l’objet à chaque rendu du parent. Quel est l’effet ?',
			en: '`<Ctx.Provider value={{ user }}>` recreates the object on every parent render. What is the effect?'
		},
		[
			{ fr: 'Tous les consommateurs re-rendent à chaque rendu du parent', en: 'Every consumer re-renders on every parent render' },
			{ fr: 'Aucun consommateur ne re-rend', en: 'No consumer re-renders' },
			{ fr: 'Seuls les consommateurs de `user` re-rendent', en: 'Only `user` consumers re-render' },
			{ fr: 'React mémoïse l’objet lui-même', en: 'React memoises the object itself' }
		],
		0,
		{
			fr: 'Un objet littéral est une nouvelle valeur à chaque rendu : le contexte n’a pas de sélecteur, donc tout consommateur est réveillé.',
			en: 'An object literal is a new value on every render: context has no selector, so every consumer is woken up.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `memo(Consumer)` lit un contexte. Le fournisseur change de valeur. Le consommateur re-rend-il ?',
			en: 'A `memo(Consumer)` reads a context. The provider’s value changes. Does the consumer re-render?'
		},
		[
			{ fr: 'Oui : le contexte contourne la comparaison de props', en: 'Yes: context bypasses the props comparison' },
			{ fr: 'Non : `memo` bloque aussi le contexte', en: 'No: `memo` blocks context too' },
			{ fr: 'Seulement si ses props changent aussi', en: 'Only if its props change too' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`memo` compare les props, pas les dépendances de rendu : un consommateur mémoïsé est quand même re-rendu quand le contexte qu’il lit change.',
			en: '`memo` compares props, not render dependencies: a memoised consumer still re-renders when the context it reads changes.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant crée `createContext()` dans son corps. Quel est le problème ?',
			en: 'A component calls `createContext()` in its body. What is the problem?'
		},
		[
			{ fr: 'Chaque rendu crée un contexte neuf : les consommateurs perdent leur fournisseur', en: 'Every render creates a fresh context: consumers lose their provider' },
			{ fr: 'Aucun : React déduplique les contextes', en: 'None: React deduplicates contexts' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'Le contexte n’est pas accessible aux enfants', en: 'The context is not reachable from children' }
		],
		0,
		{
			fr: 'Un contexte est une identité : créé dans le rendu, il change à chaque fois, et le consommateur lit le contexte par défaut au lieu de celui du fournisseur du rendu précédent.',
			en: 'A context is an identity: created during render it changes every time, and the consumer reads the default instead of the previous render’s provider.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux contextes séparés, l’un pour `user`, l’autre pour `theme`. Le thème change. Qui re-rend ?',
			en: 'Two separate contexts, one for `user`, one for `theme`. The theme changes. Who re-renders?'
		},
		[
			{ fr: 'Les consommateurs du thème seulement', en: 'Theme consumers only' },
			{ fr: 'Tous les consommateurs des deux', en: 'Every consumer of both' },
			{ fr: 'Personne', en: 'Nobody' },
			{ fr: 'Tout le sous-arbre sous les deux fournisseurs', en: 'The whole subtree under both providers' }
		],
		0,
		{
			fr: 'Chaque contexte est une dépendance distincte : séparer les valeurs limite les réveils aux composants qui lisent celle qui a bougé.',
			en: 'Each context is a distinct dependency: splitting values limits wake-ups to the components reading the one that moved.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un consommateur peut-il lire deux contextes dans le même composant ?',
			en: 'Can a consumer read two contexts in the same component?'
		},
		[
			{ fr: 'Oui, deux `useContext`, et il re-rend si l’un des deux change', en: 'Yes, two `useContext` calls, and it re-renders if either changes' },
			{ fr: 'Non, un seul par composant', en: 'No, one per component' },
			{ fr: 'Oui, mais le second est ignoré', en: 'Yes, but the second is ignored' },
			{ fr: 'Seulement avec `use`', en: 'Only with `use`' }
		],
		0,
		{
			fr: 'Chaque `useContext` ajoute une dépendance de rendu : le composant est réveillé par n’importe laquelle des valeurs qu’il lit.',
			en: 'Each `useContext` adds a render dependency: the component is woken by any of the values it reads.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un fournisseur re-rend sans que sa valeur change. Ses consommateurs re-rendent-ils ?',
			en: 'A provider re-renders without its value changing. Do its consumers re-render?'
		},
		[
			{ fr: 'Non par le contexte ; oui si le parent re-rend leurs éléments', en: 'Not through context; yes if the parent re-renders their elements' },
			{ fr: 'Oui, toujours', en: 'Yes, always' },
			{ fr: 'Non, jamais', en: 'No, never' },
			{ fr: 'Cela dépend de `memo` sur le fournisseur', en: 'It depends on `memo` on the provider' }
		],
		0,
		{
			fr: 'Le contexte compare les valeurs : une valeur identique ne réveille personne, mais un enfant réécrit dans le rendu du parent suit le rendu normal de l’arbre.',
			en: 'Context compares values: an identical value wakes nobody, but a child rewritten by the parent’s render follows the tree’s normal rendering.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Quel est le coût principal d’un contexte qui porte un objet `{ user, setUser }` recréé à chaque rendu ?',
			en: 'What is the main cost of a context carrying a `{ user, setUser }` object recreated on every render?'
		},
		[
			{ fr: 'Chaque consommateur re-rend, même ceux qui ne lisent que `setUser`', en: 'Every consumer re-renders, even those reading only `setUser`' },
			{ fr: 'Le setter est perdu', en: 'The setter is lost' },
			{ fr: 'La valeur est gelée par React', en: 'React freezes the value' },
			{ fr: 'Le contexte devient global au module', en: 'The context becomes global to the module' }
		],
		0,
		{
			fr: 'Un consommateur est réveillé par la valeur entière : un setter stable enveloppé dans un objet neuf ne protège rien, d’où `useMemo` sur la valeur.',
			en: 'A consumer is woken by the whole value: a stable setter wrapped in a fresh object protects nothing, hence `useMemo` on the value.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un contexte porte une valeur par défaut `null`. Comment un consommateur doit-il traiter l’absence de fournisseur ?',
			en: 'A context defaults to `null`. How should a consumer handle a missing provider?'
		},
		[
			{ fr: 'Vérifier `null` et lever ou rendre un état explicite', en: 'Check `null` and throw or render an explicit state' },
			{ fr: 'Rien : React lève tout seul', en: 'Nothing: React throws by itself' },
			{ fr: 'Retomber sur la valeur du premier fournisseur trouvé', en: 'Fall back to the first provider found' },
			{ fr: 'Créer un fournisseur local', en: 'Create a local provider' }
		],
		0,
		{
			fr: '`useContext` rend `null` sans avertir : l’absence est une erreur de montage, et le composant doit la rendre visible plutôt que planter plus loin.',
			en: '`useContext` returns `null` without warning: absence is a mounting error, and the component must surface it instead of failing later.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Où vivent les valeurs de contexte pour un composant rendu dans un portail ?',
			en: 'Where do context values come from for a component rendered in a portal?'
		},
		[
			{ fr: 'Du fournisseur React au-dessus du portail', en: 'From the React provider above the portal' },
			{ fr: 'Du DOM où le portail est attaché', en: 'From the DOM the portal is attached to' },
			{ fr: 'De nulle part : les portails coupent le contexte', en: 'From nowhere: portals cut context' },
			{ fr: 'Du fournisseur le plus haut dans le document', en: 'From the topmost provider in the document' }
		],
		0,
		{
			fr: 'Un portail change le parent DOM, pas le parent React : les contextes, les refs et les événements suivent l’arbre React.',
			en: 'A portal changes the DOM parent, not the React parent: contexts, refs and events follow the React tree.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un contexte peut-il servir de store à sélecteurs pour des mises à jour très fréquentes ?',
			en: 'Can context serve as a selector store for very frequent updates?'
		},
		[
			{ fr: 'Non : pas de sélecteur, chaque consommateur lit la valeur entière', en: 'No: no selector, each consumer reads the whole value' },
			{ fr: 'Oui, avec `useMemo` sur chaque consommateur', en: 'Yes, with `useMemo` on each consumer' },
			{ fr: 'Oui, depuis React 19', en: 'Yes, since React 19' },
			{ fr: 'Oui, si la valeur est un `Map`', en: 'Yes, if the value is a `Map`' }
		],
		0,
		{
			fr: 'Le contexte diffuse une valeur, pas des champs : pour des mises à jour fines, un store externe avec `useSyncExternalStore` ou plusieurs contextes sont les outils.',
			en: 'Context broadcasts one value, not fields: for fine-grained updates, an external store with `useSyncExternalStore` or several contexts are the tools.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un fournisseur passe `value={useMemo(() => ({ user, setUser }), [user])}`. Quand les consommateurs re-rendent-ils ?',
			en: 'A provider passes `value={useMemo(() => ({ user, setUser }), [user])}`. When do consumers re-render?'
		},
		[
			{ fr: 'Quand `user` change, pas à chaque rendu du parent', en: 'When `user` changes, not on every parent render' },
			{ fr: 'À chaque rendu du parent, comme avant', en: 'On every parent render, as before' },
			{ fr: 'Jamais', en: 'Never' },
			{ fr: 'Seulement quand le parent est démonté', en: 'Only when the parent unmounts' }
		],
		0,
		{
			fr: '`useMemo` stabilise l’objet : le contexte compare les références, donc une même référence ne diffuse rien, et une nouvelle `user` diffuse une fois.',
			en: '`useMemo` stabilises the object: context compares references, so the same reference broadcasts nothing, and a new `user` broadcasts once.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un consommateur est sous `memo` et lit un contexte. Le parent re-rend avec les mêmes props et la même valeur de contexte. Re-rend-il ?',
			en: 'A consumer is under `memo` and reads a context. The parent re-renders with the same props and the same context value. Does it re-render?'
		},
		[
			{ fr: 'Non : props égales et même valeur de contexte', en: 'No: equal props and the same context value' },
			{ fr: 'Oui : lire un contexte désactive `memo`', en: 'Yes: reading a context disables `memo`' },
			{ fr: 'Oui, une fois sur deux', en: 'Yes, every other time' },
			{ fr: 'Cela dépend de `StrictMode`', en: 'It depends on `StrictMode`' }
		],
		0,
		{
			fr: 'Le contexte est comparé comme une prop : valeur identique et props identiques, `memo` sort sans rendre — c’est ce qui rend la stabilité de la valeur utile.',
			en: 'Context is compared like a prop: identical value and identical props, `memo` bails out — which is what makes a stable value worth it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi les composants serveur ne peuvent-ils pas utiliser `useContext` ?',
			en: 'Why can server components not use `useContext`?'
		},
		[
			{ fr: 'Parce qu’ils n’ont pas de client qui re-rend : le contexte est une notion de rendu client', en: 'Because they have no client to re-render: context is a client render concern' },
			{ fr: 'Parce que le contexte est interdit en `StrictMode`', en: 'Because context is forbidden under `StrictMode`' },
			{ fr: 'Parce que `createContext` n’existe pas côté serveur', en: 'Because `createContext` does not exist server-side' },
			{ fr: 'Ils le peuvent, mais sans mise à jour', en: 'They can, but without updates' }
		],
		0,
		{
			fr: 'Un composant serveur s’exécute une fois, sans abonnement : les providers client vivent dans l’arbre hydraté, et un composant serveur lit ses données par props.',
			en: 'A server component runs once, with no subscription: client providers live in the hydrated tree, and a server component reads its data through props.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un état vit dans un `Provider` et change à chaque frappe. Quel est l’effet sur les consommateurs ?',
			en: 'State lives in a `Provider` and changes on every keystroke. What is the effect on consumers?'
		},
		[
			{ fr: 'Tous les consommateurs re-rendent à chaque frappe', en: 'Every consumer re-renders on every keystroke' },
			{ fr: 'Seuls ceux qui lisent le champ modifié', en: 'Only those reading the changed field' },
			{ fr: 'Aucun, tant que le provider est stable', en: 'None, as long as the provider is stable' },
			{ fr: 'React lève au-delà de dix consommateurs', en: 'React throws beyond ten consumers' }
		],
		0,
		{
			fr: 'Le contexte diffuse une valeur à chaque changement : sans sélecteur, une frappe réveille tout l’arbre consommateur, ce qui pousse à sortir l’état ou à découper les contextes.',
			en: 'Context broadcasts a value on every change: with no selector, one keystroke wakes the whole consumer tree, which pushes state out or splits contexts.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant rend `<Ctx.Provider value={value}>{children}</Ctx.Provider>` et re-rend souvent. Les enfants passés en prop re-rendent-ils ?',
			en: 'A component renders `<Ctx.Provider value={value}>{children}</Ctx.Provider>` and re-renders often. Do the children passed as a prop re-render?'
		},
		[
			{ fr: 'Non si l’élément `children` est le même objet ; oui s’il est recréé', en: 'No if the `children` element is the same object; yes if it is recreated' },
			{ fr: 'Toujours, un provider force le rendu', en: 'Always, a provider forces a render' },
			{ fr: 'Jamais, `children` est mémoïsé par React', en: 'Never, React memoises `children`' },
			{ fr: 'Seulement si `value` change', en: 'Only if `value` changes' }
		],
		0,
		{
			fr: '`children` est une prop comme une autre : un élément identique permet à React de sauter le sous-arbre, un élément recréé à chaque rendu le force.',
			en: '`children` is a prop like any other: an identical element lets React skip the subtree, an element recreated on every render forces it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux contextes, l’un avec la valeur, l’autre avec le setter. Quel bénéfice principal ?',
			en: 'Two contexts, one with the value, one with the setter. What is the main benefit?'
		},
		[
			{ fr: 'Un composant qui n’écrit que l’état ne re-rend pas quand la valeur change', en: 'A component that only writes state does not re-render when the value changes' },
			{ fr: 'Le setter devient plus rapide', en: 'The setter becomes faster' },
			{ fr: 'Le contexte devient typé', en: 'The context becomes typed' },
			{ fr: 'React fusionne les deux valeurs', en: 'React merges the two values' }
		],
		0,
		{
			fr: 'Chaque contexte est une dépendance : séparer la valeur et l’écriture évite de réveiller les boutons quand seul l’affichage change.',
			en: 'Each context is a dependency: separating the value from the write keeps buttons from waking when only the display changes.'
		}
	),
	q(
		'difficile',
		{
			fr: '`createContext` est appelé au niveau du module. Pourquoi est-ce la bonne place ?',
			en: '`createContext` is called at module level. Why is that the right place?'
		},
		[
			{ fr: 'Parce que l’identité du contexte doit être stable entre les rendus et les modules', en: 'Because the context identity must be stable across renders and modules' },
			{ fr: 'Parce que React l’interdit ailleurs', en: 'Because React forbids it elsewhere' },
			{ fr: 'Pour des raisons de performance uniquement', en: 'For performance reasons only' },
			{ fr: 'Parce qu’un contexte est un composant', en: 'Because a context is a component' }
		],
		0,
		{
			fr: 'Le consommateur retrouve son fournisseur par identité d’objet : un contexte recréé à chaque rendu n’est jamais celui du rendu précédent.',
			en: 'The consumer finds its provider by object identity: a context recreated on every render is never the previous render’s one.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un consommateur lit le contexte avec `use(Ctx)` dans un `if`. Est-ce légal ?',
			en: 'A consumer reads the context with `use(Ctx)` inside an `if`. Is that legal?'
		},
		[
			{ fr: 'Oui : `use` n’est pas un hook, il peut être conditionnel', en: 'Yes: `use` is not a hook, it may be conditional' },
			{ fr: 'Non : il suit les règles des hooks', en: 'No: it follows the rules of hooks' },
			{ fr: 'Oui, mais seulement côté serveur', en: 'Yes, but server-side only' },
			{ fr: 'Non : `use` ne lit pas les contextes', en: 'No: `use` does not read contexts' }
		],
		0,
		{
			fr: '`use` accepte une promesse ou un contexte et peut être appelé dans une condition, contrairement à `useContext` : c’est une fonction de lecture, pas un hook d’état.',
			en: '`use` takes a promise or a context and may be called inside a condition, unlike `useContext`: it is a read function, not a state hook.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un fournisseur place ses consommateurs dans un portail. Un changement de valeur les re-rend-il ?',
			en: 'A provider puts its consumers in a portal. Does a value change re-render them?'
		},
		[
			{ fr: 'Oui : le portail reste dans l’arbre React du fournisseur', en: 'Yes: the portal stays in the provider’s React tree' },
			{ fr: 'Non : le portail est hors de l’arbre', en: 'No: the portal is outside the tree' },
			{ fr: 'Seulement au montage', en: 'Only on mount' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le portail ne change que le parent DOM : la propagation React, contextes compris, continue de suivre le parent React.',
			en: 'The portal only changes the DOM parent: React propagation, contexts included, keeps following the React parent.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un contexte peut-il porter une fonction, par exemple `setUser` ?',
			en: 'Can a context carry a function, say `setUser`?'
		},
		[
			{ fr: 'Oui, et sa stabilité d’identité compte comme pour une prop', en: 'Yes, and its identity stability matters as for a prop' },
			{ fr: 'Non : le contexte n’accepte que des objets', en: 'No: context only accepts objects' },
			{ fr: 'Oui, mais elle est appelée au rendu', en: 'Yes, but it is called during render' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La valeur peut être n’importe quoi : une fonction recréée à chaque rendu réveille les consommateurs exactement comme un objet neuf.',
			en: 'The value can be anything: a function recreated on every render wakes consumers exactly like a fresh object.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un frère qui ne lit pas le contexte re-rend-il quand la valeur change ?',
			en: 'Does a sibling that does not read the context re-render when the value changes?'
		},
		[
			{ fr: 'Non, sauf si le parent qui le rend re-rend aussi', en: 'No, unless the parent rendering it re-renders too' },
			{ fr: 'Oui, tout le sous-arbre re-rend', en: 'Yes, the whole subtree re-renders' },
			{ fr: 'Oui, une fois', en: 'Yes, once' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le contexte ne réveille que ses lecteurs : un frère non consommateur ne bouge pas, mais si son parent re-rend pour une autre raison, il suit.',
			en: 'Context only wakes its readers: a non-consuming sibling does not move, but if its parent re-renders for another reason, it follows.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux copies d’une bibliothèque finissent dans le bundle, chacune avec son `createContext`. Que voit le consommateur ?',
			en: 'Two copies of a library end up in the bundle, each with its own `createContext`. What does the consumer see?'
		},
		[
			{ fr: 'La valeur par défaut : ce ne sont pas le même contexte', en: 'The default value: they are not the same context' },
			{ fr: 'La valeur du fournisseur', en: 'The provider’s value' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'Les deux valeurs fusionnées', en: 'Both values merged' }
		],
		0,
		{
			fr: 'Un contexte est un objet, pas un nom : deux instances du module font deux contextes, et c’est l’une des raisons de dédupliquer les dépendances.',
			en: 'A context is an object, not a name: two module instances make two contexts, one of the reasons to deduplicate dependencies.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un fournisseur mute la valeur du contexte en place (`value.user = user`) au lieu de la remplacer. Que se passe-t-il ?',
			en: 'A provider mutates the context value in place (`value.user = user`) instead of replacing it. What happens?'
		},
		[
			{ fr: 'Aucun consommateur ne re-rend : la référence n’a pas changé', en: 'No consumer re-renders: the reference did not change' },
			{ fr: 'Tous les consommateurs re-rendent', en: 'Every consumer re-renders' },
			{ fr: 'La valeur est gelée et l’écriture est ignorée', en: 'The value is frozen and the write ignored' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le contexte compare les références avec `Object.is` : muter la valeur ne produit aucune nouvelle identité, donc aucun réveil.',
			en: 'Context compares references with `Object.is`: mutating the value produces no new identity, hence no wake-up.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un fournisseur est placé au-dessus d’une frontière `Suspense`. Le contenu suspendu lit-il le contexte ?',
			en: 'A provider sits above a `Suspense` boundary. Does the suspended content read the context?'
		},
		[
			{ fr: 'Oui : la frontière ne coupe pas la propagation React', en: 'Yes: the boundary does not cut React propagation' },
			{ fr: 'Non : le contenu suspendu repart du contexte par défaut', en: 'No: suspended content starts from the default context' },
			{ fr: 'Seulement après un nouveau rendu du fournisseur', en: 'Only after a new render of the provider' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`Suspense` retarde l’affichage, pas l’appartenance à l’arbre : le contenu monté plus tard lit toujours les fournisseurs React au-dessus de lui.',
			en: '`Suspense` delays display, not tree membership: content mounted later still reads the React providers above it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une valeur change à chaque frame. Pourquoi éviter le contexte pour la lire ?',
			en: 'A value changes every frame. Why avoid context to read it?'
		},
		[
			{ fr: 'Chaque frame re-rend tous les consommateurs', en: 'Every frame re-renders every consumer' },
			{ fr: 'Le contexte perd les mises à jour fréquentes', en: 'Context drops frequent updates' },
			{ fr: 'React lève au-delà de 60 mises à jour par seconde', en: 'React throws beyond 60 updates per second' },
			{ fr: 'Le contexte n’accepte pas les nombres', en: 'Context does not accept numbers' }
		],
		0,
		{
			fr: 'Sans sélecteur, chaque diffusions réveille tous les lecteurs : un store externe avec `useSyncExternalStore` permet à chaque abonné de choisir la tranche qu’il suit.',
			en: 'With no selector, each broadcast wakes every reader: an external store with `useSyncExternalStore` lets each subscriber choose the slice it follows.'
		}
	)
];
