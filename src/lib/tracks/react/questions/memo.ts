import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Quand `memo(Component)` évite-t-il un rendu ?',
			en: 'When does `memo(Component)` avoid a render?'
		},
		[
			{ fr: 'Quand les props sont égales une à une, en surface', en: 'When the props are equal one by one, shallowly' },
			{ fr: 'Quand le parent re-rend', en: 'When the parent re-renders' },
			{ fr: 'Quand les props sont des objets égaux en profondeur', en: 'When the props are deeply equal objects' },
			{ fr: 'Quand le composant n’a pas d’état', en: 'When the component has no state' }
		],
		0,
		{
			fr: '`memo` compare chaque prop avec `Object.is` : deux objets distincts mais égaux en valeur sont vus comme différents.',
			en: '`memo` compares each prop with `Object.is`: two distinct but value-equal objects count as different.'
		}
	),
	q(
		'facile',
		{
			fr: '`useMemo` contre `useCallback` : lequel garde une valeur ?',
			en: '`useMemo` versus `useCallback`: which one keeps a value?'
		},
		['`useMemo`', '`useCallback`', 'Les deux', 'Aucun'],
		0,
		{
			fr: '`useCallback(fn, deps)` est `useMemo(() => fn, deps)` : l’un mémorise le résultat d’un calcul, l’autre la fonction elle-même.',
			en: '`useCallback(fn, deps)` is `useMemo(() => fn, deps)`: one memoises a computation’s result, the other the function itself.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un `memo(Consumer)` lit un contexte. Le contexte change : re-rend-il ?',
			en: 'A `memo(Consumer)` reads a context. The context changes: does it re-render?'
		},
		[
			{ fr: 'Oui : le contexte est une dépendance de rendu, pas une prop', en: 'Yes: context is a render dependency, not a prop' },
			{ fr: 'Non : `memo` protège aussi du contexte', en: 'No: `memo` shields from context too' },
			{ fr: 'Seulement si la valeur est un objet', en: 'Only if the value is an object' },
			{ fr: 'Seulement en `StrictMode`', en: 'Only under `StrictMode`' }
		],
		0,
		{
			fr: '`memo` ne compare que les props : une valeur de contexte différente re-rend le consommateur malgré la mémoïsation.',
			en: '`memo` only compares props: a different context value re-renders the consumer despite memoisation.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un composant est `memo` et met à jour son propre état. Re-rend-il ?',
			en: 'A component is `memo` and updates its own state. Does it re-render?'
		},
		[
			{ fr: 'Oui : `memo` ne concerne que les rendus venus du parent', en: 'Yes: `memo` only concerns renders coming from the parent' },
			{ fr: 'Non : `memo` bloque tous les rendus', en: 'No: `memo` blocks every render' },
			{ fr: 'Seulement si ses props changent en même temps', en: 'Only if its props change at the same time' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`memo` compare les props à l’entrée : une mise à jour d’état interne planifie un rendu qui ne passe par aucune comparaison de props.',
			en: '`memo` compares props on entry: an internal state update schedules a render that goes through no props comparison.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un parent passe `style={{ color: "red" }}` à un enfant `memo`. Que fait l’enfant ?',
			en: 'A parent passes `style={{ color: "red" }}` to a `memo` child. What does the child do?'
		},
		[
			{ fr: 'Il re-rend à chaque rendu du parent : l’objet est neuf', en: 'It re-renders on every parent render: the object is fresh' },
			{ fr: 'Il ne re-rend jamais', en: 'It never re-renders' },
			{ fr: 'Il re-rend une fois', en: 'It re-renders once' },
			{ fr: 'React lève sur un objet inline', en: 'React throws on an inline object' }
		],
		0,
		{
			fr: '`Object.is` voit deux objets différents : la prop a changé pour `memo`, donc la comparaison échoue et le rendu a lieu.',
			en: '`Object.is` sees two different objects: the prop changed for `memo`, so the comparison fails and the render happens.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un parent définit `onClick={() => …}` dans son rendu et le passe à un enfant `memo`. Quel est le symptôme ?',
			en: 'A parent defines `onClick={() => …}` in its render and passes it to a `memo` child. What is the symptom?'
		},
		[
			{ fr: 'L’enfant re-rend à chaque rendu du parent', en: 'The child re-renders on every parent render' },
			{ fr: 'L’enfant ne re-rend jamais', en: 'The child never re-renders' },
			{ fr: 'Le clic ne fonctionne plus', en: 'The click stops working' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: 'Une lambda est un nouvel objet à chaque rendu : `memo` la voit changer, et `useCallback` est ce qui la stabilise.',
			en: 'A lambda is a new object on every render: `memo` sees it change, and `useCallback` is what stabilises it.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un parent `memo` re-rend à cause de son propre état. Ses enfants passés en `children` re-rendent-ils ?',
			en: 'A `memo` parent re-renders because of its own state. Do its children passed as `children` re-render?'
		},
		[
			{ fr: 'Oui : l’état du parent re-rend le sous-arbre qu’il possède', en: 'Yes: the parent’s state re-renders the subtree it owns' },
			{ fr: 'Non : `memo` protège les enfants', en: 'No: `memo` protects the children' },
			{ fr: 'Seulement si l’élément `children` est recréé', en: 'Only if the `children` element is recreated' }
		,
			{ fr: 'Cela dépend du contexte', en: 'It depends on the context' }
		],
		0,
		{
			fr: 'Le rendu du parent produit de nouveaux éléments pour ses enfants : `memo` sur le parent ne protège pas ses descendants, seulement son entrée.',
			en: 'The parent’s render produces new elements for its children: `memo` on the parent does not protect its descendants, only its entry.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait un comparateur `memo((prev, next) => prev.user.id === next.user.id)` ?',
			en: 'What does a `memo((prev, next) => prev.user.id === next.user.id)` comparator do?'
		},
		[
			{ fr: 'Il saute le rendu quand l’id est le même, même si d’autres props ont changé', en: 'It skips the render when the id is the same, even if other props changed' },
			{ fr: 'Il remplace la comparaison des props par une comparaison profonde', en: 'It replaces the props comparison with a deep one' },
			{ fr: 'Il lève si les props ne sont pas des objets', en: 'It throws when props are not objects' },
			{ fr: 'Il ne s’applique qu’aux classes', en: 'It only applies to classes' }
		],
		0,
		{
			fr: 'Le comparateur décide seul : il doit renvoyer `true` quand le rendu peut être sauté, ce qui est un piège dès qu’il ignore une prop affichée.',
			en: 'The comparator decides alone: it must return `true` when the render can be skipped, which is a trap as soon as it ignores a displayed prop.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useCallback(fn, [])` alors que `fn` lit une prop : quel est le risque ?',
			en: '`useCallback(fn, [])` while `fn` reads a prop: what is the risk?'
		},
		[
			{ fr: 'La fonction garde la valeur du premier rendu : comportement faux, pas seulement lent', en: 'The function keeps the first render’s value: wrong behaviour, not just slow' },
			{ fr: 'La fonction est recréée à chaque rendu', en: 'The function is recreated on every render' },
			{ fr: 'React lève sur une dépendance manquante', en: 'React throws on a missing dependency' },
			{ fr: 'Rien : `useCallback` lit toujours les props à jour', en: 'Nothing: `useCallback` always reads current props' }
		],
		0,
		{
			fr: 'Une mémoïsation fige la fermeture : `[]` promet que rien ne change, donc la fonction ment dès que la prop bouge, et le bug est fonctionnel.',
			en: 'Memoisation freezes the closure: `[]` promises nothing changes, so the function lies as soon as the prop moves, and the bug is functional.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useMemo` sans tableau de dépendances, que fait-il ?',
			en: 'A `useMemo` with no dependency array, what does it do?'
		},
		[
			{ fr: 'Il recalcule à chaque rendu : aucune mémoïsation', en: 'It recomputes on every render: no memoisation' },
			{ fr: 'Il calcule une fois', en: 'It computes once' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il garde la valeur tant que le composant vit', en: 'It keeps the value as long as the component lives' }
		],
		0,
		{
			fr: 'Sans tableau, il n’y a rien à comparer : le cache n’est jamais valide, donc `useMemo(fn)` équivaut à `fn()` avec un coût en plus.',
			en: 'With no array there is nothing to compare: the cache is never valid, so `useMemo(fn)` is `fn()` with extra cost.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant `memo` reçoit un tableau recréé à chaque rendu du parent. Que faut-il faire ?',
			en: 'A `memo` component receives an array recreated on every parent render. What is to be done?'
		},
		[
			{ fr: 'Mémoïser le tableau dans le parent ou passer une dépendance stable', en: 'Memoise the array in the parent or pass a stable dependency' },
			{ fr: 'Mettre un comparateur qui ignore le tableau', en: 'Add a comparator that ignores the array' },
			{ fr: 'Envelopper l’enfant dans un second `memo`', en: 'Wrap the child in a second `memo`' },
			{ fr: 'Rien : `memo` compare le contenu', en: 'Nothing: `memo` compares the content' }
		],
		0,
		{
			fr: 'La stabilité se prépare à la source : `useMemo` dans le parent, ou une structure dont la référence ne change pas quand le contenu ne change pas.',
			en: 'Stability is prepared at the source: `useMemo` in the parent, or a structure whose reference does not change when the content does not.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un enfant `memo` est rendu avec une nouvelle `key` à chaque rendu du parent. Le `memo` sert-il ?',
			en: 'A `memo` child is rendered with a new `key` on every parent render. Is `memo` useful?'
		},
		[
			{ fr: 'Non : une nouvelle clé force un remount avant toute comparaison', en: 'No: a new key forces a remount before any comparison' },
			{ fr: 'Oui : `memo` compare les props malgré la clé', en: 'Yes: `memo` compares props despite the key' },
			{ fr: 'Oui, mais seulement en production', en: 'Yes, but only in production' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La clé décide de l’identité : une clé neuve demande un nouveau montage, et `memo` n’entre en jeu que pour une mise à jour.',
			en: 'The key decides identity: a fresh key asks for a fresh mount, and `memo` only intervenes for an update.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Mémoïser un composant coûte-t-il quelque chose ?',
			en: 'Does memoising a component cost anything?'
		},
		[
			{ fr: 'Oui : une comparaison de props à chaque rendu, et de la mémoire', en: 'Yes: a props comparison on every render, and memory' },
			{ fr: 'Non : `memo` est gratuit', en: 'No: `memo` is free' },
			{ fr: 'Oui, un rendu supplémentaire', en: 'Yes, one extra render' },
			{ fr: 'Cela dépend du contexte', en: 'It depends on the context' }
		],
		0,
		{
			fr: 'La mémoïsation échange du calcul contre une comparaison et un cache : sur un composant trivial, elle peut coûter plus qu’elle ne rapporte, d’où la mesure.',
			en: 'Memoisation trades computation for a comparison and a cache: on a trivial component it can cost more than it saves, hence the measurement.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Vous voulez éviter qu’une liste lourde re-rende quand un champ de saisie change. Quelle est la solution la plus simple ?',
			en: 'You want a heavy list to stop re-rendering when an input changes. What is the simplest solution?'
		},
		[
			{ fr: 'Descendre l’état du champ dans un composant plus bas', en: 'Move the input’s state down into a lower component' },
			{ fr: 'Envelopper la liste dans `memo` sans rien changer d’autre', en: 'Wrap the list in `memo` without changing anything else' },
			{ fr: 'Ajouter un `useMemo` autour du JSX de la liste', en: 'Add a `useMemo` around the list’s JSX' },
			{ fr: 'Mettre la liste dans un portail', en: 'Put the list in a portal' }
		],
		0,
		{
			fr: 'Déplacer l’état vers le bas réduit le sous-arbre qui re-rend : c’est plus simple et plus robuste que de mémoïser un arbre entier.',
			en: 'Moving state down shrinks the subtree that re-renders: simpler and more robust than memoising a whole tree.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useMemo` peut-il garantir qu’un calcul n’aura lieu qu’une fois ?',
			en: 'Can `useMemo` guarantee a computation happens only once?'
		},
		[
			{ fr: 'Non : React peut jeter le cache et recalculer', en: 'No: React may drop the cache and recompute' },
			{ fr: 'Oui, avec `[]`', en: 'Yes, with `[]`' },
			{ fr: 'Oui, sauf en `StrictMode`', en: 'Yes, except under `StrictMode`' },
			{ fr: 'Oui, tant que le composant est monté', en: 'Yes, as long as the component is mounted' }
		],
		0,
		{
			fr: 'La documentation le dit : `useMemo` est une optimisation, pas une garantie sémantique — un calcul à effet de bord n’a rien à y faire.',
			en: 'The documentation says it: `useMemo` is an optimisation, not a semantic guarantee — a computation with side effects has no business there.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useCallback` est utilisé dans les dépendances d’un effet. Quel est l’effet d’un `useCallback` instable ?',
			en: 'A `useCallback` is used in an effect’s dependencies. What does an unstable `useCallback` do?'
		},
		[
			{ fr: 'L’effet se rejoue à chaque rendu', en: 'The effect replays on every render' },
			{ fr: 'L’effet ne se rejoue jamais', en: 'The effect never replays' },
			{ fr: 'L’effet voit une fonction périmée', en: 'The effect sees a stale function' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La stabilité d’une fonction se propage à tout ce qui la liste en dépendance : un callback instable transforme un effet borné en effet à chaque rendu.',
			en: 'A function’s stability propagates to everything listing it as a dependency: an unstable callback turns a bounded effect into an every-render effect.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un comparateur de `memo` renvoie toujours `true`. Que se passe-t-il quand une prop affichée change ?',
			en: 'A `memo` comparator always returns `true`. What happens when a displayed prop changes?'
		},
		[
			{ fr: 'L’affichage reste périmé : React ne re-rend pas', en: 'The display stays stale: React does not re-render' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'React ignore le comparateur', en: 'React ignores the comparator' },
			{ fr: 'L’enfant re-rend une fois puis se fige', en: 'The child renders once then freezes' }
		],
		0,
		{
			fr: 'Le comparateur remplace la règle d’égalité : un `true` inconditionnel promet que rien ne change, et React prend la promesse au mot.',
			en: 'The comparator replaces the equality rule: an unconditional `true` promises nothing changes, and React takes the promise at its word.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `useMemo` autour du JSX d’un composant enfant est-il souvent inutile ?',
			en: 'Why is `useMemo` around a child component’s JSX often useless?'
		},
		[
			{ fr: 'Parce que le rendu du parent recrée l’élément et le réconcilie quand même', en: 'Because the parent’s render recreates the element and reconciles it anyway' },
			{ fr: 'Parce que `useMemo` ne peut pas contenir de JSX', en: 'Because `useMemo` cannot hold JSX' },
			{ fr: 'Parce que React interdit les éléments mémoïsés', en: 'Because React forbids memoised elements' },
			{ fr: 'Parce que `useMemo` ne s’applique qu’aux nombres', en: 'Because `useMemo` only applies to numbers' }
		],
		0,
		{
			fr: 'Le JSX est déjà un objet : `useMemo` garde la même référence d’élément, mais le parent doit encore réconcilier son arbre, et c’est `memo` sur l’enfant qui évite le rendu.',
			en: 'JSX is already an object: `useMemo` keeps the same element reference, but the parent still reconciles its tree, and `memo` on the child is what avoids the render.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux props sont des objets distincts mais égaux en valeur, et l’enfant est `memo`. Que faut-il pour qu’il ne re-rende pas ?',
			en: 'Two props are distinct objects but equal in value, and the child is `memo`. What is needed for it not to re-render?'
		},
		[
			{ fr: 'Stabiliser les références, ou fournir un comparateur explicite', en: 'Stabilise the references, or provide an explicit comparator' },
			{ fr: 'Rien : `memo` compare en profondeur', en: 'Nothing: `memo` compares deeply' },
			{ fr: 'Passer les objets en `key`', en: 'Pass the objects as `key`' },
			{ fr: 'Envelopper l’enfant dans `useMemo`', en: 'Wrap the child in `useMemo`' }
		],
		0,
		{
			fr: 'La comparaison par défaut est référentielle : soit le parent mémoïse ses objets, soit le comparateur décide sur les champs qui comptent.',
			en: 'The default comparison is referential: either the parent memoises its objects, or the comparator decides on the fields that matter.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `memo` est appliqué à un composant qui reçoit `children` recréés à chaque rendu du parent. Le `memo` aide-t-il ?',
			en: '`memo` is applied to a component receiving `children` recreated on every parent render. Does `memo` help?'
		},
		[
			{ fr: 'Non : `children` est une prop comme une autre, recréée à chaque fois', en: 'No: `children` is a prop like any other, recreated every time' },
			{ fr: 'Oui : `children` n’est jamais comparé', en: 'Yes: `children` is never compared' },
			{ fr: 'Oui, si l’enfant n’a pas d’état', en: 'Yes, if the child has no state' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Les éléments enfants sont des objets de props : s’ils sont recréés, `memo` les voit changer, et la composition ne protège rien.',
			en: 'Child elements are prop objects: when recreated, `memo` sees them change, and the composition protects nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Quel est le rapport entre `React.memo` et le React Compiler ?',
			en: 'What is the relationship between `React.memo` and the React Compiler?'
		},
		[
			{ fr: 'Le compilateur mémoïse automatiquement une partie du code, mais `memo` reste explicite pour le reste', en: 'The compiler memoises part of the code automatically, but `memo` stays explicit for the rest' },
			{ fr: 'Le compilateur supprime tous les `memo`', en: 'The compiler removes every `memo`' },
			{ fr: 'Les deux sont incompatibles', en: 'The two are incompatible' },
			{ fr: 'Le compilateur remplace `useState`', en: 'The compiler replaces `useState`' }
		],
		0,
		{
			fr: 'Un compilateur compris dans la chaîne de build peut insérer la mémoïsation à la place du développeur, mais ce n’est pas une garantie du runtime et `memo` garde son rôle à la frontière d’un composant.',
			en: 'A compiler wired into the build chain can insert memoisation for the developer, but that is no runtime guarantee and `memo` keeps its role at a component boundary.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant est `memo`, mais son parent lui passe `onSelect` via une fonction inline et `items` via un tableau filtré à chaque rendu. Le `memo` sert-il ?',
			en: 'A component is `memo`, but its parent passes `onSelect` as an inline function and `items` as a filtered array on every render. Is `memo` useful?'
		},
		[
			{ fr: 'Non : les deux props changent de référence à chaque rendu', en: 'No: both props change reference on every render' },
			{ fr: 'Oui : `memo` compare le contenu des tableaux', en: 'Yes: `memo` compares array contents' },
			{ fr: 'Oui, mais seulement pour `onSelect`', en: 'Yes, but only for `onSelect`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un `memo` dont aucune prop n’est stable ne saute jamais : c’est la stabilité en amont qui décide, pas l’enveloppe.',
			en: 'A `memo` with no stable prop never bails out: stability upstream decides, not the wrapper.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi mesurer avant d’ajouter `memo` et `useMemo` ?',
			en: 'Why measure before adding `memo` and `useMemo`?'
		},
		[
			{ fr: 'Parce qu’ils ajoutent comparaisons et caches, parfois plus coûteux que le rendu évité', en: 'Because they add comparisons and caches, sometimes costlier than the render avoided' },
			{ fr: 'Parce qu’ils sont interdits en production', en: 'Because they are forbidden in production' },
			{ fr: 'Parce qu’ils changent la sémantique des props', en: 'Because they change prop semantics' },
			{ fr: 'Parce que React les désactive au-delà de dix composants', en: 'Because React disables them beyond ten components' }
		],
		0,
		{
			fr: 'Une mémoïsation est un pari sur les coûts : sans mesure, elle peut déplacer le temps de calcul vers des comparaisons inutiles et rendre le code plus difficile à suivre.',
			en: 'Memoisation is a bet on costs: without measurement it can move time into useless comparisons and make the code harder to follow.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un enfant `memo` reçoit une prop `config` dont seule `config.theme` est affichée, et un comparateur compare `config.theme`. Quel est le piège ?',
			en: 'A `memo` child receives a `config` prop of which only `config.theme` is displayed, and a comparator compares `config.theme`. What is the trap?'
		},
		[
			{ fr: 'Une autre clé affichée plus tard ne déclenchera aucun rendu', en: 'Another key displayed later will trigger no render' },
			{ fr: 'Le comparateur est appelé deux fois par rendu', en: 'The comparator is called twice per render' },
			{ fr: '`memo` lève sur un comparateur partiel', en: '`memo` throws on a partial comparator' },
			{ fr: 'La config est gelée', en: 'The config is frozen' }
		],
		0,
		{
			fr: 'Un comparateur partiel est un contrat : il promet que ce qu’il ignore ne change rien à l’affichage, et cette promesse devient fausse au premier ajout de champ.',
			en: 'A partial comparator is a contract: it promises what it ignores does not affect display, and that promise breaks at the first added field.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `useMemo` calcule une valeur utilisée dans un effet. Pourquoi l’effet peut-il se rejouer si la valeur est un objet neuf à chaque calcul ?',
			en: 'A `useMemo` computes a value used in an effect. Why can the effect replay when the value is a fresh object on each computation?'
		},
		[
			{ fr: 'Parce que la dépendance est comparée par référence, pas par contenu', en: 'Because the dependency is compared by reference, not by content' },
			{ fr: 'Parce que `useMemo` recrée l’objet à chaque rendu', en: 'Because `useMemo` recreates the object on every render' },
			{ fr: 'Parce que les effets ignorent `useMemo`', en: 'Because effects ignore `useMemo`' },
			{ fr: 'Parce que React clone les objets des dépendances', en: 'Because React clones dependency objects' }
		],
		0,
		{
			fr: '`useMemo` garde la valeur tant que les dépendances sont égales, mais dès qu’il recalcule il produit une nouvelle référence : l’effet compare cette référence, pas sa forme.',
			en: '`useMemo` keeps the value while dependencies are equal, but as soon as it recomputes it produces a new reference: the effect compares that reference, not its shape.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant est `memo` et reçoit un élément React en prop. L’élément est-il comparé en profondeur par `memo` ?',
			en: 'A component is `memo` and receives a React element as a prop. Is the element compared deeply by `memo`?'
		},
		[
			{ fr: 'Non : l’élément est un objet, comparé par référence', en: 'No: the element is an object, compared by reference' },
			{ fr: 'Oui : `memo` compare le type et les props', en: 'Yes: `memo` compares type and props' },
			{ fr: 'Oui, si l’élément n’a pas de clé', en: 'Yes, if the element has no key' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un élément est un objet ordinaire pour `Object.is` : le créer dans le rendu du parent le rend neuf à chaque fois, quel que soit son contenu.',
			en: 'An element is an ordinary object to `Object.is`: creating it in the parent’s render makes it fresh every time, whatever it contains.'
		}
	),
	q(
		'difficile',
		{
			fr: '`memo` empêche-t-il le consommateur d’un contexte de re-rendre quand la valeur change ?',
			en: 'Does `memo` keep a context consumer from re-rendering when the value changes?'
		},
		[
			{ fr: 'Non : le contexte est une dépendance séparée des props', en: 'No: context is a dependency separate from props' },
			{ fr: 'Oui, si la valeur est un objet', en: 'Yes, if the value is an object' },
			{ fr: 'Oui, si le consommateur n’a pas d’état', en: 'Yes, if the consumer has no state' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`memo` ne compare que les props : un changement de contexte réveille le consommateur même si aucune prop n’a bougé.',
			en: '`memo` only compares props: a context change wakes the consumer even when no prop moved.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant `memo` ne reçoit aucune prop. Re-rend-il quand son parent re-rend ?',
			en: 'A `memo` component receives no prop. Does it re-render when its parent re-renders?'
		},
		[
			{ fr: 'Non : la comparaison de props vides est toujours égale', en: 'No: the comparison of empty props is always equal' },
			{ fr: 'Oui, à chaque rendu du parent', en: 'Yes, on every parent render' },
			{ fr: 'Oui, une fois sur deux', en: 'Yes, every other time' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Sans prop, il n’y a rien à comparer qui diffère : `memo` saute le rendu, et le composant ne re-rend que par son propre état ou un contexte.',
			en: 'With no prop there is nothing that differs to compare: `memo` skips the render, and the component only re-renders through its own state or a context.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un parent passe `children={null}` puis `children={undefined}` à un enfant `memo`. Re-rend-il ?',
			en: 'A parent passes `children={null}` then `children={undefined}` to a `memo` child. Does it re-render?'
		},
		[
			{ fr: 'Oui : `Object.is(null, undefined)` est faux', en: 'Yes: `Object.is(null, undefined)` is false' },
			{ fr: 'Non : les deux valent « rien »', en: 'No: both mean “nothing”' },
			{ fr: 'Seulement en `StrictMode`', en: 'Only under `StrictMode`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`memo` compare les props avec `Object.is` : `null` et `undefined` sont deux valeurs différentes, donc la comparaison échoue même si l’affichage est identique.',
			en: '`memo` compares props with `Object.is`: `null` and `undefined` are two different values, so the comparison fails even though the display is identical.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un comparateur de `memo` ignore une prop qui est un gestionnaire d’événement. Quel est le risque ?',
			en: 'A `memo` comparator ignores a prop that is an event handler. What is the risk?'
		},
		[
			{ fr: 'Le composant garde l’ancien gestionnaire, qui écrit une valeur périmée', en: 'The component keeps the old handler, which writes a stale value' },
			{ fr: 'Le gestionnaire est appelé deux fois', en: 'The handler is called twice' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Le composant re-rend quand même', en: 'The component re-renders anyway' }
		],
		0,
		{
			fr: 'Ignorer une prop dans le comparateur, c’est affirmer qu’elle n’a pas d’effet : un gestionnaire qui ferme sur une valeur change le comportement, pas seulement l’affichage.',
			en: 'Ignoring a prop in the comparator asserts it has no effect: a handler closing over a value changes behaviour, not only display.'
		}
	)
];
