import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`const [value] = useState(compute())` contre `const [value] = useState(compute)`. Que fait la première forme à chaque rendu ?',
			en: '`const [value] = useState(compute())` versus `const [value] = useState(compute)`. What does the first form do on every render?'
		},
		[
			{ fr: 'Elle appelle `compute` et jette le résultat après le premier rendu', en: 'It calls `compute` and discards the result after the first render' },
			{ fr: 'Elle appelle `compute` une seule fois', en: 'It calls `compute` once' },
			{ fr: 'Elle ne l’appelle jamais', en: 'It never calls it' },
			{ fr: 'Elle lève au deuxième rendu', en: 'It throws on the second render' }
		],
		0,
		{
			fr: 'L’appel est évalué avant `useState` à chaque rendu, alors qu’une fonction passée telle quelle n’est appelée qu’au montage.',
			en: 'The call is evaluated before `useState` on every render, while a function passed as-is is only called on mount.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un composant écrit `ref.current = value` dans son corps, sans `setState`. Que se passe-t-il ?',
			en: 'A component writes `ref.current = value` in its body, with no `setState`. What happens?'
		},
		[
			{ fr: 'Rien ne re-rend : la valeur est écrite, l’écran ne change pas', en: 'Nothing re-renders: the value is written, the screen does not change' },
			{ fr: 'Le composant re-rend une fois', en: 'The component re-renders once' },
			{ fr: 'React lève en développement', en: 'React throws in development' },
			{ fr: 'Le rendu est planifié au prochain tick', en: 'A render is scheduled for the next tick' }
		],
		0,
		{
			fr: 'Une ref est une boîte mutable : l’écrire ne planifie rien, c’est ce qui la distingue de l’état quand la valeur ne sert pas à l’affichage.'
		,
			en: 'A ref is a mutable box: writing it schedules nothing, which is what tells it apart from state when the value is not rendered.'
		}
	),
	q(
		'facile',
		{
			fr: 'Pourquoi l’ordre des appels de hooks doit-il rester le même entre deux rendus ?',
			en: 'Why must hook calls stay in the same order between two renders?'
		},
		[
			{ fr: 'React associe chaque hook à un emplacement dans une liste, pas à son nom', en: 'React maps each hook to a slot in a list, not to its name' },
			{ fr: 'Pour que React puisse paralléliser les hooks', en: 'So React can parallelise hooks' },
			{ fr: 'Pour la lisibilité du code seulement', en: 'Only for code readability' },
			{ fr: 'Parce que les hooks sont globaux au module', en: 'Because hooks are global to the module' }
		],
		0,
		{
			fr: 'Le dispatcher avance dans une liste liée : un hook sauté ou ajouté décale tous les suivants et React lève « Rendered more hooks… ».',
			en: 'The dispatcher walks a linked list: a skipped or added hook shifts every following one and React throws “Rendered more hooks…”.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle est la différence de retour entre `useMemo` et `useCallback` ?',
			en: 'What is the return difference between `useMemo` and `useCallback`?'
		},
		[
			{ fr: '`useMemo` rend une valeur, `useCallback` rend la fonction elle-même', en: '`useMemo` returns a value, `useCallback` returns the function itself' },
			{ fr: '`useMemo` rend une fonction, `useCallback` une valeur', en: '`useMemo` returns a function, `useCallback` a value' },
			{ fr: 'Aucune, `useCallback` est un alias', en: 'None, `useCallback` is an alias' },
			{ fr: '`useCallback` mémorise aussi les dépendances', en: '`useCallback` also memoises the dependencies' }
		],
		0,
		{
			fr: '`useCallback(fn, deps)` est `useMemo(() => fn, deps)` : l’un garde le résultat de l’appel, l’autre garde la fonction.',
			en: '`useCallback(fn, deps)` is `useMemo(() => fn, deps)`: one keeps the call’s result, the other keeps the function.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Le setter rendu par `useState` change-t-il d’identité entre les rendus ?',
			en: 'Does the setter returned by `useState` change identity between renders?'
		},
		[
			{ fr: 'Non, il est stable : il peut être omis des dépendances', en: 'No, it is stable: it can be left out of dependencies' },
			{ fr: 'Oui, à chaque rendu', en: 'Yes, on every render' },
			{ fr: 'Oui, seulement si la valeur change', en: 'Yes, only when the value changes' },
			{ fr: 'Cela dépend du rendu concurrent', en: 'It depends on the concurrent render' }
		],
		0,
		{
			fr: 'React renvoie toujours le même `set` pour un emplacement d’état : le lister en dépendance est inutile mais sans danger.',
			en: 'React always returns the same `set` for a state slot: listing it as a dependency is useless but harmless.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux composants appellent le même hook personnalisé `useToggle()`. Que partagent-ils ?',
			en: 'Two components call the same custom hook `useToggle()`. What do they share?'
		},
		[
			{ fr: 'La définition seulement : chacun a son propre état', en: 'Only the definition: each has its own state' },
			{ fr: 'Le même état', en: 'The same state' },
			{ fr: 'Le même setter, mais pas la même valeur', en: 'The same setter, but not the same value' },
			{ fr: 'Rien, pas même la définition', en: 'Nothing, not even the definition' }
		],
		0,
		{
			fr: 'Un hook personnalisé est une fonction : ses `useState` créent un emplacement dans le composant appelant, donc un état par appel.',
			en: 'A custom hook is a function: its `useState` creates a slot in the calling component, so one state per call.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `useCallback(() => count, [])` au bout de trois rendus où `count` a changé ?',
			en: 'What does `useCallback(() => count, [])` return after three renders where `count` changed?'
		},
		[
			{ fr: 'La fonction du premier rendu, qui lit l’ancien `count`', en: 'The first render’s function, reading the old `count`' },
			{ fr: 'La fonction du dernier rendu', en: 'The last render’s function' },
			{ fr: 'Une fonction qui lève', en: 'A function that throws' },
			{ fr: 'La même fonction, mais `count` à jour', en: 'The same function, but with an up-to-date `count`' }
		],
		0,
		{
			fr: '`useCallback` garde la fonction telle qu’elle a été créée, avec la fermeture du rendu où elle est née : c’est la stale closure classique.',
			en: '`useCallback` keeps the function as it was created, with the closure of the render that produced it: the classic stale closure.'
		}
	),
	q(
		'moyen',
		{
			fr: '`setFn(() => 1)` quand `fn` est déjà une valeur de type fonction : que stocke React ?',
			en: '`setFn(() => 1)` when `fn` already holds a function value: what does React store?'
		},
		[
			{ fr: 'Le résultat de l’appel, donc `1`', en: 'The result of the call, so `1`' },
			{ fr: 'La fonction `() => 1` elle-même', en: 'The function `() => 1` itself' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'Rien : React ignore une fonction', en: 'Nothing: React ignores a function' }
		],
		0,
		{
			fr: 'Un argument fonction est toujours lu comme une mise à jour ; pour stocker une fonction, il faut la renvoyer : `setFn(() => fn)`.',
			en: 'A function argument is always read as an update; to store a function, return it: `setFn(() => fn)`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`useRef(expensive())` appelle-t-il `expensive` à chaque rendu ?',
			en: 'Does `useRef(expensive())` call `expensive` on every render?'
		},
		[
			{ fr: 'Oui, l’argument est évalué à chaque rendu, puis ignoré', en: 'Yes, the argument is evaluated on every render, then ignored' },
			{ fr: 'Non, seulement au montage', en: 'No, only on mount' },
			{ fr: 'Une fois sur deux', en: 'Every other render' },
			{ fr: 'Jamais', en: 'Never' }
		],
		0,
		{
			fr: '`useRef` ne lit son argument qu’au montage, mais l’expression est évaluée avant l’appel : une valeur coûteuse se calcule à chaque rendu.',
			en: '`useRef` reads its argument only on mount, but the expression is evaluated before the call: a costly value is computed on every render.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useMemo(compute, [])` garde-t-il toujours le résultat ?',
			en: 'Does `useMemo(compute, [])` always keep the result?'
		},
		[
			{ fr: 'Non : c’est une optimisation, React peut jeter le cache', en: 'No: it is an optimisation, React may drop the cache' },
			{ fr: 'Oui, pour la vie du composant', en: 'Yes, for the component’s lifetime' },
			{ fr: 'Oui, sauf en `StrictMode`', en: 'Yes, except under `StrictMode`' },
			{ fr: 'Oui, sauf si le composant est démonté', en: 'Yes, unless the component unmounts' }
		],
		0,
		{
			fr: 'La documentation le dit explicitement : `useMemo` est une optimisation, pas une garantie sémantique — un effet ne doit pas dépendre de sa mémorisation.',
			en: 'The documentation says it plainly: `useMemo` is an optimisation, not a semantic guarantee — an effect must not depend on it being memoised.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Quel est l’effet d’un `useState` appelé dans une boucle `for` ?',
			en: 'What is the effect of calling `useState` inside a `for` loop?'
		},
		[
			{ fr: 'Un emplacement par tour : l’ordre change avec le nombre de tours et casse', en: 'One slot per iteration: the order changes with the iteration count and breaks' },
			{ fr: 'Un emplacement partagé, mis à jour en boucle', en: 'One shared slot, updated in the loop' },
			{ fr: 'Une erreur de syntaxe', en: 'A syntax error' },
			{ fr: 'Rien : React fusionne les appels', en: 'Nothing: React merges the calls' }
		],
		0,
		{
			fr: 'Le nombre de hooks doit être fixe : une boucle dont la longueur varie décale les emplacements des hooks suivants, ce que React détecte au rendu d’après.',
			en: 'The number of hooks must be fixed: a loop whose length varies shifts the following hooks’ slots, which React detects on the next render.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `useMemo(() => x, [])` si `x` change ensuite sans que le tableau change ?',
			en: 'What is `useMemo(() => x, [])` worth if `x` changes later without the array changing?'
		},
		[
			{ fr: 'La valeur du premier rendu : la dépendance ne bouge pas', en: 'The first render’s value: the dependency did not move' },
			{ fr: 'La nouvelle valeur de `x`', en: 'The new `x`' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: 'Une exception', en: 'An exception' }
		],
		0,
		{
			fr: 'Le cache ne se réveille que sur une dépendance déclarée : ce que la fonction lit n’est pas ce qui décide du recalcul.',
			en: 'The cache only wakes on a declared dependency: what the function reads is not what decides the recomputation.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux composants frères, chacun avec son propre `useMemo` sur le même calcul. Combien de caches ?',
			en: 'Two sibling components, each with its own `useMemo` over the same computation. How many caches?'
		},
		[
			{ fr: 'Deux : le cache appartient à l’emplacement dans le composant', en: 'Two: the cache belongs to the slot in the component' },
			{ fr: 'Un, partagé par la fonction de calcul', en: 'One, shared by the computation function' },
			{ fr: 'Un par module', en: 'One per module' },
			{ fr: 'Aucun, `useMemo` ne cache rien entre composants', en: 'None, `useMemo` caches nothing across components' }
		],
		0,
		{
			fr: 'Chaque appel de hook crée un emplacement dans la fibre du composant : deux composants ont deux caches indépendants.',
			en: 'Each hook call creates a slot in the component’s fiber: two components have two independent caches.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useMemo` reçoit un tableau de deux dépendances, puis un tableau de trois au rendu suivant. Que fait React ?',
			en: 'A `useMemo` gets a two-item dependency array, then a three-item one on the next render. What does React do?'
		},
		[
			{ fr: 'Il avertit : la taille du tableau ne doit pas changer', en: 'It warns: the array size must not change' },
			{ fr: 'Il recalcule sans rien dire', en: 'It recomputes silently' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore les dépendances ajoutées', en: 'It ignores the added dependencies' }
		],
		0,
		{
			fr: 'La comparaison porte sur les positions : une taille différente est un avertissement en développement, et les dépendances en trop ne sont pas comparées comme on l’imagine.',
			en: 'The comparison is positional: a different size is a development warning, and the extra dependencies are not compared the way one expects.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useReducer` : que renvoie `dispatch` entre les rendus ?',
			en: '`useReducer`: what does `dispatch` return between renders?'
		},
		[
			{ fr: 'La même fonction, stable', en: 'The same function, stable' },
			{ fr: 'Une nouvelle fonction à chaque rendu', en: 'A new function on every render' },
			{ fr: 'Une promesse de l’action', en: 'A promise of the action' },
			{ fr: 'Le nouvel état', en: 'The new state' }
		],
		0,
		{
			fr: '`dispatch` est stable comme un setter de `useState` : il peut être une dépendance sans relancer un effet.',
			en: '`dispatch` is stable like a `useState` setter: it can be a dependency without re-running an effect.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un réducteur renvoie l’objet d’état reçu, non modifié. Que fait React ?',
			en: 'A reducer returns the state object it received, unmodified. What does React do?'
		},
		[
			{ fr: 'Il sort sans re-rendre : `Object.is` reconnaît la même référence', en: 'It bails out without re-rendering: `Object.is` recognises the same reference' },
			{ fr: 'Il re-rend quand même une fois', en: 'It re-renders once anyway' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il clone l’objet pour forcer un rendu', en: 'It clones the object to force a render' }
		],
		0,
		{
			fr: 'Le bail-out se fait sur l’identité : muter l’objet puis le renvoyer ne re-rend pas, c’est pourquoi un réducteur produit toujours un nouvel objet.',
			en: 'The bailout is identity-based: mutating the object and returning it does not re-render, which is why a reducer always produces a new object.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi `props.onSave` peut-il relancer un `useEffect` à chaque rendu du parent ?',
			en: 'Why can `props.onSave` re-run a `useEffect` on every parent render?'
		},
		[
			{ fr: 'Parce que la fonction est recréée à chaque rendu, donc différente par référence', en: 'Because the function is recreated on every render, so different by reference' },
			{ fr: 'Parce que React compare les fonctions par leur source', en: 'Because React compares functions by their source' },
			{ fr: 'Parce que `useEffect` ignore les fonctions', en: 'Because `useEffect` ignores functions' },
			{ fr: 'Parce que le parent force un remount', en: 'Because the parent forces a remount' }
		],
		0,
		{
			fr: '`Object.is` compare les références : une lambda déclarée dans le rendu est un nouvel objet à chaque fois, sauf `useCallback`.',
			en: '`Object.is` compares references: a lambda declared in the render is a new object every time, unless `useCallback` keeps it.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant stocke une valeur dans `useRef` puis l’affiche. Pourquoi l’écran ne change-t-il pas ?',
			en: 'A component stores a value in `useRef` then renders it. Why does the screen not change?'
		},
		[
			{ fr: 'Parce que l’écriture d’une ref ne planifie aucun rendu', en: 'Because writing a ref schedules no render' },
			{ fr: 'Parce que refs are read-only', en: 'Because refs are read-only' },
			{ fr: 'Parce que React ne lit pas `ref.current` pendant le rendu', en: 'Because React does not read `ref.current` during render' },
			{ fr: 'Parce que `useRef` revient à `undefined`', en: 'Because `useRef` resets to `undefined`' }
		],
		0,
		{
			fr: 'React lit bien `ref.current` au rendu, mais rien ne déclenche ce rendu : une ref sert au non-affiché, sinon c’est un état.',
			en: 'React does read `ref.current` during render, but nothing triggers that render: a ref is for what is not displayed, otherwise it is state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `setState` est appelé conditionnellement dans le corps du rendu (`if (prev !== next) setPrev(next)`). Est-ce légal ?',
			en: '`setState` is called conditionally in the render body (`if (prev !== next) setPrev(next)`). Is that legal?'
		},
		[
			{ fr: 'Oui : React re-rend immédiatement, sans repasser par le DOM', en: 'Yes: React re-renders immediately without touching the DOM again' },
			{ fr: 'Non : cela casse toujours l’ordre des hooks', en: 'No: it always breaks the hook order' },
			{ fr: 'Non : cela provoque toujours une boucle infinie', en: 'No: it always causes an infinite loop' },
			{ fr: 'Oui, mais seulement avec `useReducer`', en: 'Yes, but only with `useReducer`' }
		],
		0,
		{
			fr: 'C’est le « adjusting state while rendering » : la condition doit rester stable, sinon « Too many re-renders », et React détecte la boucle.',
			en: 'That is “adjusting state while rendering”: the condition has to stay stable, otherwise “Too many re-renders”, and React detects the loop.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `setState` est appelé après le démontage du composant. Que fait React 19 ?',
			en: '`setState` is called after the component unmounted. What does React 19 do?'
		},
		[
			{ fr: 'Il ignore la mise à jour, sans avertir', en: 'It ignores the update, without warning' },
			{ fr: 'Il avertit « Can’t perform a React state update on an unmounted component »', en: 'It warns “Can’t perform a React state update on an unmounted component”' },
			{ fr: 'Il remonte le composant', en: 'It remounts the component' },
			{ fr: 'Il lève', en: 'It throws' }
		],
		0,
		{
			fr: 'L’avertissement de React 17 a disparu : la mise à jour n’a plus d’emplacement où aller, elle est ignorée, et c’est au code de gérer ses abandons (drapeau, `AbortController`).',
			en: 'The React 17 warning is gone: the update has nowhere to land, it is ignored, and the code must handle its own abandonment (a flag, an `AbortController`).'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet dépend de `value`, une valeur calculée par `useMemo(compute, [id])`. Quel risque ?',
			en: 'An effect depends on `value`, a value computed by `useMemo(compute, [id])`. What is the risk?'
		},
		[
			{ fr: 'L’effet court plus souvent que prévu si React jette le cache', en: 'The effect runs more often than expected if React drops the cache' },
			{ fr: 'L’effet ne court jamais', en: 'The effect never runs' },
			{ fr: '`useMemo` lève en dépendance', en: '`useMemo` throws when used as a dependency' },
			{ fr: 'L’effet voit toujours la valeur du premier rendu', en: 'The effect always sees the first render’s value' }
		],
		0,
		{
			fr: '`useMemo` n’est pas une garantie : une valeur recalculée à l’identique reste différente par référence si elle est un objet, et l’effet repart.',
			en: '`useMemo` is not a guarantee: a recomputed value stays different by reference when it is an object, and the effect runs again.'
		}
	),
	q(
		'difficile',
		{
			fr: '`function useThing() { return { value, set }; }` appelé dans un composant : quel effet sur ses dépendances ?',
			en: '`function useThing() { return { value, set }; }` called in a component: what effect on its dependencies?'
		},
		[
			{ fr: 'L’objet est neuf à chaque rendu : une dépendance dessus relance à chaque fois', en: 'The object is fresh on every render: a dependency on it re-runs every time' },
			{ fr: 'React le stabilise automatiquement', en: 'React stabilises it automatically' },
			{ fr: 'Aucun, les objets ne sont jamais comparés', en: 'None, objects are never compared' },
			{ fr: 'Il est gelé, donc stable', en: 'It is frozen, hence stable' }
		],
		0,
		{
			fr: 'Un hook personnalisé qui renvoie un objet littéral rend un objet neuf à chaque rendu : il faut `useMemo` à l’intérieur, ou dépendre des champs.',
			en: 'A custom hook returning an object literal hands back a fresh object on every render: it needs `useMemo` inside, or dependencies on the fields.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un compteur par intervalle est mis à jour avec `setCount(count + 1)` dans un `setInterval` créé une fois. Que vaut-il après plusieurs ticks ?',
			en: 'A counter ticks with `setCount(count + 1)` inside a `setInterval` created once. What is it after several ticks?'
		},
		[
			{ fr: '1 : le callback est la fermeture du premier rendu', en: '1: the callback is the first render’s closure' },
			{ fr: 'Le nombre de ticks', en: 'The number of ticks' },
			{ fr: '0 : l’intervalle est annulé', en: '0: the interval is cancelled' },
			{ fr: 'Il lève après le premier tick', en: 'It throws after the first tick' }
		],
		0,
		{
			fr: 'L’intervalle garde la fonction du rendu qui l’a créée : `count + 1` y vaut toujours `0 + 1`, et seule la forme `setCount((n) => n + 1)` voit la valeur à jour.',
			en: 'The interval keeps the function from the render that created it: `count + 1` is always `0 + 1`, and only `setCount((n) => n + 1)` sees the current value.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useState` appelé dans un `onClick` plutôt que dans le corps du composant : que se passe-t-il ?',
			en: '`useState` called inside an `onClick` rather than in the component body: what happens?'
		},
		[
			{ fr: '« Invalid hook call » : un hook ne s’appelle que pendant le rendu', en: '“Invalid hook call”: a hook only runs during rendering' },
			{ fr: 'Un état propre au clic, détruit ensuite', en: 'State local to the click, destroyed afterwards' },
			{ fr: 'Un état par clic, conservé', en: 'One state per click, kept' },
			{ fr: 'Un avertissement seulement', en: 'A warning only' }
		],
		0,
		{
			fr: 'Le dispatcher n’est armé que pendant le rendu : hors rendu, `useState` n’a pas d’emplacement et lève.',
			en: 'The dispatcher is only armed during rendering: outside it, `useState` has no slot and throws.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une `useCallback` dépend de `[items]` et le parent recrée le tableau à chaque rendu. Quel est le résultat ?',
			en: 'A `useCallback` depends on `[items]` and the parent recreates the array on every render. What is the result?'
		},
		[
			{ fr: 'Une nouvelle fonction à chaque rendu : la mémoïsation ne sert à rien', en: 'A new function on every render: the memoisation is useless' },
			{ fr: 'La fonction reste stable : React compare le contenu', en: 'The function stays stable: React compares the contents' },
			{ fr: 'React lève : un tableau recréé ne peut pas être une dépendance', en: 'React throws: a recreated array cannot be a dependency' },
			{ fr: 'La fonction est stable mais les éléments sont périmés', en: 'The function is stable but the items are stale' }
		],
		0,
		{
			fr: '`Object.is` sur un tableau recréé est faux : la mémoïsation suppose des références stables, ce qui se prépare dans le parent.',
			en: '`Object.is` on a recreated array is false: memoisation assumes stable references, which are prepared in the parent.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet ne dépend que d’une ref (`[ref]`) et lit `ref.current`. Pourquoi ne se relance-t-il pas quand `ref.current` change ?',
			en: 'An effect depends only on a ref (`[ref]`) and reads `ref.current`. Why does it not re-run when `ref.current` changes?'
		},
		[
			{ fr: 'Parce que l’objet ref ne change pas : seule sa propriété a changé', en: 'Because the ref object does not change: only its property changed' },
			{ fr: 'Parce que React ignore les refs en dépendance', en: 'Because React ignores refs as dependencies' },
			{ fr: 'Parce que l’effet est annulé au premier changement', en: 'Because the effect is cancelled on the first change' },
			{ fr: 'Parce que `ref.current` est gelé', en: 'Because `ref.current` is frozen' }
		],
		0,
		{
			fr: 'La dépendance est l’identité de la boîte, pas le contenu : muter `current` ne change pas l’objet, donc la comparaison de dépendance reste vraie.',
			en: 'The dependency is the box’s identity, not its content: mutating `current` does not change the object, so the dependency comparison stays equal.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `useState` est-il un tableau `[value, setValue]` plutôt qu’un objet `{ value, setValue }` ?',
			en: 'Why is `useState` an array `[value, setValue]` rather than an object `{ value, setValue }`?'
		},
		[
			{ fr: 'Pour que les noms soient libres au déstructurage, autant de fois qu’on veut', en: 'So the names are free when destructuring, as many times as needed' },
			{ fr: 'Parce qu’un tableau est plus rapide à comparer', en: 'Because an array is faster to compare' },
			{ fr: 'Parce qu’un objet serait gelé par React', en: 'Because an object would be frozen by React' },
			{ fr: 'Parce que les hooks ne peuvent pas renvoyer d’objet', en: 'Because hooks cannot return objects' }
		],
		0,
		{
			fr: 'Le contrat est positionnel : un hook personnalisé retourne le tuple et l’appelant renomme `[count, setCount]` ou `[open, setOpen]` sans clé à réécrire.',
			en: 'The contract is positional: a custom hook returns the tuple and the caller renames it `[count, setCount]` or `[open, setOpen]` with no key to rewrite.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant rend `useId()` dans une liste de trois éléments. Que garantit la valeur ?',
			en: 'A component renders `useId()` in a list of three items. What does the value guarantee?'
		},
		[
			{ fr: 'Un identifiant stable par emplacement, identique au rendu serveur et client', en: 'A stable identifier per slot, identical on the server and client renders' },
			{ fr: 'Un identifiant unique dans le document', en: 'An identifier unique in the document' },
			{ fr: 'Un identifiant aléatoire à chaque rendu', en: 'A random identifier on every render' },
			{ fr: 'Un identifiant qui suit la clé de la liste', en: 'An identifier that follows the list key' }
		],
		0,
		{
			fr: '`useId` dérive de la position dans l’arbre, pas d’un compteur global : il sert à `htmlFor`/`aria-describedby`, il n’est ni une clé de liste ni un id de base de données.',
			en: '`useId` derives from the position in the tree, not a global counter: it serves `htmlFor`/`aria-describedby`, it is neither a list key nor a database id.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useLayoutEffect` s’exécute à quel moment par rapport à la peinture du navigateur ?',
			en: 'When does `useLayoutEffect` run relative to the browser’s paint?'
		},
		[
			{ fr: 'Avant la peinture, après les mutations du DOM', en: 'Before the paint, after the DOM mutations' },
			{ fr: 'Après la peinture', en: 'After the paint' },
			{ fr: 'Pendant la construction du DOM', en: 'During DOM construction' },
			{ fr: 'Au prochain tick, avec `useEffect`', en: 'On the next tick, together with `useEffect`' }
		],
		0,
		{
			fr: 'Un `useLayoutEffect` s’exécute de façon synchrone après le commit et avant le repaint : c’est là qu’on mesure ou qu’on repositionne sans faire clignoter.',
			en: 'A `useLayoutEffect` runs synchronously after commit and before repaint: that is where measurement or repositioning avoids a flash.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un hook personnalisé appelle `useState` puis renvoie une fonction stockée dans un objet, recréé à chaque rendu. Quel est le piège principal ?',
			en: 'A custom hook calls `useState` then returns a function stored in an object, recreated on every render. What is the main trap?'
		},
		[
			{ fr: 'Les consommateurs voient une nouvelle identité et relancent leurs effets', en: 'Consumers see a new identity and re-run their effects' },
			{ fr: 'L’état est partagé entre les consommateurs', en: 'State is shared between consumers' },
			{ fr: 'Les hooks de l’objet ne peuvent plus être appelés', en: 'The object’s hooks can no longer be called' },
			{ fr: 'React gèle l’objet et lève', en: 'React freezes the object and throws' }
		],
		0,
		{
			fr: 'Un hook est une API : sa stabilité compte autant que sa valeur, et une identité neuve à chaque rendu se propage à tous les `useEffect` qui la lisent.',
			en: 'A hook is an API: its stability matters as much as its value, and a fresh identity on every render propagates to every `useEffect` reading it.'
		}
	)
];
