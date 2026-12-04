import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Dans un même gestionnaire, `count` vaut `0` et vous appelez `setCount(count + 1)` deux fois. Que vaut `count` au rendu suivant ?',
			en: 'In one handler, `count` is `0` and you call `setCount(count + 1)` twice. What is `count` on the next render?'
		},
		['1', '2', '0', '3'],
		0,
		{
			fr: 'Les deux appels portent la même valeur calculée depuis le même rendu : React remplace, il n’additionne pas — la forme `setCount((n) => n + 1)` le ferait.',
			en: 'Both calls carry the same value computed from the same render: React replaces, it does not add — `setCount((n) => n + 1)` would.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`setName("a")` puis `setName("a")` dans le même gestionnaire : combien de rendus ?',
			en: '`setName("a")` then `setName("a")` in the same handler: how many renders?'
		},
		['Aucun : la valeur est déjà celle de l’état', 'Deux', 'Un', 'Cela lève'],
		0,
		{
			fr: 'React compare la valeur demandée à la valeur courante avec `Object.is` : identique, la mise à jour ne produit aucun rendu.',
			en: 'React compares the requested value with the current one using `Object.is`: identical, the update produces no render.'
		}
	),
	q(
		'facile',
		{
			fr: 'Pourquoi `setCount(count + 1)` juste après `setCount(0)` dans le même gestionnaire ne vaut-il pas `1` ?',
			en: 'Why does `setCount(count + 1)` right after `setCount(0)` in the same handler not give `1`?'
		},
		[
			{ fr: 'Parce que `count` est la valeur du rendu en cours, pas celle qui vient d’être demandée', en: 'Because `count` is the current render’s value, not the one just requested' },
			{ fr: 'Parce que le second appel est ignoré', en: 'Because the second call is ignored' },
			{ fr: 'Parce que `setCount` est asynchrone et perd la première valeur', en: 'Because `setCount` is async and loses the first value' },
			{ fr: 'Parce que React lève sur deux appels', en: 'Because React throws on two calls' }
		],
		0,
		{
			fr: 'Un rendu capture un instantané de l’état : `count` ne bouge pas avant le rendu suivant, donc toutes les lectures du gestionnaire voient la même valeur.',
			en: 'A render captures a snapshot of state: `count` does not move before the next render, so every read in the handler sees the same value.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quel est l’intérêt de `setCount((n) => n + 1)` plutôt que `setCount(count + 1)` ?',
			en: 'What is the point of `setCount((n) => n + 1)` over `setCount(count + 1)`?'
		},
		[
			{ fr: 'La mise à jour reçoit la valeur courante, même après d’autres mises à jour', en: 'The update receives the current value, even after other updates' },
			{ fr: 'Elle est plus rapide', en: 'It is faster' },
			{ fr: 'Elle évite un rendu', en: 'It avoids one render' },
			{ fr: 'Elle permet de lire la nouvelle valeur immédiatement', en: 'It lets you read the new value immediately' }
		],
		0,
		{
			fr: 'La fonction est appliquée au moment du rendu, sur la valeur qui résulte des mises à jour déjà en file : c’est ce qui rend les rafales correctes.',
			en: 'The function is applied at render time, on the value produced by the already-queued updates: that is what makes bursts correct.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un état contient un objet. Vous le mutez (`state.a = 2`) puis appelez `setState(state)`. Que fait React ?',
			en: 'State holds an object. You mutate it (`state.a = 2`) then call `setState(state)`. What does React do?'
		},
		[
			{ fr: 'Aucun rendu : la référence est la même', en: 'No render: the reference is the same' },
			{ fr: 'Il re-rend une fois', en: 'It re-renders once' },
			{ fr: 'Il lève : un état est gelé', en: 'It throws: state is frozen' },
			{ fr: 'Il clone l’objet pour re-rendre', en: 'It clones the object to re-render' }
		],
		0,
		{
			fr: 'Le bail-out compare les références : muter puis renvoyer le même objet passe la comparaison, donc rien ne re-rend — il faut produire un nouvel objet.',
			en: 'The bailout compares references: mutating and returning the same object passes the comparison, so nothing re-renders — a new object is required.'
		}
	),
	q(
		'moyen',
		{
			fr: '`setState({ ...state, a: 2 })` : que fait cette écriture ?',
			en: '`setState({ ...state, a: 2 })`: what does this write do?'
		},
		[
			{ fr: 'Elle produit un nouvel objet, donc le rendu a lieu', en: 'It produces a new object, so the render happens' },
			{ fr: 'Elle mute l’objet existant', en: 'It mutates the existing object' },
			{ fr: 'Elle fusionne l’ancien et le nouveau côté React', en: 'It merges the old and new on React’s side' },
			{ fr: 'Elle lève sur un objet', en: 'It throws on an object' }
		],
		0,
		{
			fr: 'Le spread crée une nouvelle référence : c’est le geste qui rend l’immuabilité visible pour la comparaison d’identité.',
			en: 'The spread creates a new reference: that is the gesture that makes immutability visible to the identity comparison.'
		}
	),
	q(
		'moyen',
		{
			fr: '`array.push(x); setArray(array)` : que fait React ?',
			en: '`array.push(x); setArray(array)`: what does React do?'
		},
		[
			{ fr: 'Rien : même référence, pas de re-rendu', en: 'Nothing: same reference, no re-render' },
			{ fr: 'Il re-rend avec le nouvel élément', en: 'It re-renders with the new item' },
			{ fr: 'Il re-rend mais sans l’élément', en: 'It re-renders but without the item' },
			{ fr: 'Il lève sur un tableau muté', en: 'It throws on a mutated array' }
		],
		0,
		{
			fr: '`push` modifie le tableau existant : la référence ne change pas, donc React ne voit aucune différence et saute le rendu.',
			en: '`push` modifies the existing array: the reference does not change, so React sees no difference and skips the render.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux `setState` dans un `setTimeout` (React 18+) : combien de rendus ?',
			en: 'Two `setState` calls in a `setTimeout` (React 18+): how many renders?'
		},
		['Un : le lot automatique couvre aussi les timers', 'Deux', 'Aucun : il faut `flushSync`', 'Cela dépend de `StrictMode`'],
		0,
		{
			fr: 'Depuis React 18, le batching est automatique partout — timers, promesses, événements natifs — et les deux mises à jour arrivent dans le même commit.',
			en: 'Since React 18, batching is automatic everywhere — timers, promises, native events — and both updates land in the same commit.'
		}
	),
	q(
		'moyen',
		{
			fr: '`const [value, setValue] = useState(props.initial)` : que se passe-t-il quand `props.initial` change ?',
			en: '`const [value, setValue] = useState(props.initial)`: what happens when `props.initial` changes?'
		},
		[
			{ fr: 'Rien : l’état ne lit la valeur initiale qu’au montage', en: 'Nothing: state only reads the initial value on mount' },
			{ fr: 'L’état prend la nouvelle valeur', en: 'State takes the new value' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'L’état prend la valeur au rendu suivant seulement', en: 'State takes the value on the next render only' }
		],
		0,
		{
			fr: 'L’argument n’est lu qu’à la création de l’emplacement : pour suivre une prop, il faut dériver la valeur ou synchroniser explicitement.',
			en: 'The argument is only read when the slot is created: to follow a prop, derive the value or synchronise explicitly.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Vous copiez une liste filtrée dans un état via un effet dépendant de `items`. Quel est le défaut ?',
			en: 'You copy a filtered list into state with an effect depending on `items`. What is the flaw?'
		},
		[
			{ fr: 'L’affichage est en retard d’un rendu et peut se désynchroniser', en: 'The display is one render behind and can drift out of sync' },
			{ fr: 'L’effet ne s’exécute pas', en: 'The effect does not run' },
			{ fr: 'React lève sur un tableau', en: 'React throws on an array' },
			{ fr: 'Le filtre est recalculé deux fois', en: 'The filter runs twice' }
		],
		0,
		{
			fr: 'Une valeur calculable pendant le rendu n’a pas à vivre dans l’état : `items.filter(…)` en rendu est toujours à jour et supprime le rendu intermédiaire.',
			en: 'A value computable during render does not belong in state: `items.filter(…)` in render is always current and removes the intermediate render.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useState` fusionne-t-il partiellement comme le `setState` des classes ?',
			en: 'Does `useState` merge partially like the class `setState`?'
		},
		[
			{ fr: 'Non : il remplace la valeur entière', en: 'No: it replaces the whole value' },
			{ fr: 'Oui, à un niveau de profondeur', en: 'Yes, one level deep' },
			{ fr: 'Oui, en profondeur', en: 'Yes, deeply' },
			{ fr: 'Seulement pour les objets gelés', en: 'Only for frozen objects' }
		],
		0,
		{
			fr: 'Un setter de hook remplace, point : un objet partiel écrase les autres clés, et c’est au code de faire le spread.',
			en: 'A hook setter replaces, period: a partial object overwrites the other keys, and the code must spread.'
		}
	),
	q(
		'moyen',
		{
			fr: '`<input value={text} />` sans `onChange` : que fait React en développement ?',
			en: '`<input value={text} />` with no `onChange`: what does React do in development?'
		},
		[
			{ fr: 'Il avertit que le champ sera en lecture seule', en: 'It warns that the field will be read-only' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore `value`', en: 'It ignores `value`' },
			{ fr: 'Il rend le champ libre mais vide', en: 'It makes the field free but empty' }
		],
		0,
		{
			fr: 'Un champ contrôlé sans gestionnaire ne peut jamais changer : le DOM reçoit la valeur du state à chaque frappe, donc la frappe est annulée.',
			en: 'A controlled field without a handler can never change: the DOM receives the state value on every keystroke, so the keystroke is undone.'
		}
	),
	q(
		'moyen',
		{
			fr: '`setA(1); setB(2);` puis lecture de `a` et `b` dans le même gestionnaire. Que lit-on ?',
			en: '`setA(1); setB(2);` then reading `a` and `b` in the same handler. What is read?'
		},
		[
			{ fr: 'Les anciennes valeurs : le rendu n’a pas encore eu lieu', en: 'The old values: the render has not happened yet' },
			{ fr: '`1` et `2`', en: '`1` and `2`' },
			{ fr: '`1` et l’ancien `b`', en: '`1` and the old `b`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un setter ne modifie pas la variable du rendu : il planifie un rendu, et les lectures restent sur l’instantané courant.',
			en: 'A setter does not modify the render’s variable: it schedules a render, and reads stay on the current snapshot.'
		}
	),
	q(
		'moyen',
		{
			fr: '`setItems((list) => [...list, "b"]); setItems((list) => [...list, "c"]);` : quel est le résultat ?',
			en: '`setItems((list) => [...list, "b"]); setItems((list) => [...list, "c"]);`: what is the result?'
		},
		[
			{ fr: 'Les deux éléments, dans l’ordre `b` puis `c`', en: 'Both items, in the order `b` then `c`' },
			{ fr: 'Seulement `c`', en: 'Only `c`' },
			{ fr: 'Seulement `b`', en: 'Only `b`' },
			{ fr: '`b` deux fois', en: '`b` twice' }
		],
		0,
		{
			fr: 'Les mises à jour fonctionnelles sont appliquées dans l’ordre au rendu suivant : chacune reçoit le résultat de la précédente.',
			en: 'Functional updates are applied in order on the next render: each receives the previous one’s result.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un `useReducer` a une fonction `init` en troisième argument. Quand s’exécute-t-elle ?',
			en: 'A `useReducer` has an `init` function as third argument. When does it run?'
		},
		[
			{ fr: 'Au montage seulement, pour produire l’état initial', en: 'On mount only, to produce the initial state' },
			{ fr: 'À chaque rendu', en: 'On every render' },
			{ fr: 'À chaque dispatch', en: 'On every dispatch' },
			{ fr: 'Jamais, si le second argument est fourni', en: 'Never, when the second argument is given' }
		],
		0,
		{
			fr: '`useReducer(reduce, arg, init)` calcule `init(arg)` une fois : c’est la version paresseuse, utile quand l’état initial est coûteux.',
			en: '`useReducer(reduce, arg, init)` computes `init(arg)` once: that is the lazy version, useful when the initial state is expensive.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un enfant appelle un setter reçu du parent dans un `onClick`. Que se passe-t-il côté parent ?',
			en: 'A child calls a parent’s setter inside its `onClick`. What happens on the parent’s side?'
		},
		[
			{ fr: 'Le parent re-rend, l’enfant avec lui selon ses props', en: 'The parent re-renders, the child with it depending on its props' },
			{ fr: 'Seul l’enfant re-rend', en: 'Only the child re-renders' },
			{ fr: 'Rien : l’enfant ne peut pas écrire l’état du parent', en: 'Nothing: a child cannot write the parent’s state' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: 'L’état vit dans la fibre du parent : la mise à jour y est planifiée, et le sous-arbre re-rend parce que React re-rend l’arbre propriétaire de l’état.',
			en: 'The state lives in the parent’s fiber: the update is scheduled there, and the subtree re-renders because React re-renders the tree that owns the state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'En `StrictMode`, React appelle une fonction de mise à jour combien de fois par mise à jour ?',
			en: 'Under `StrictMode`, how many times does React call an updater function per update?'
		},
		[
			{ fr: 'Deux fois, pour révéler un effet de bord dans l’updater', en: 'Twice, to reveal a side effect inside the updater' },
			{ fr: 'Une fois', en: 'Once' },
			{ fr: 'Trois fois', en: 'Three times' },
			{ fr: 'Zéro : il diffère la mise à jour', en: 'Zero: it defers the update' }
		],
		0,
		{
			fr: 'L’updater doit être pur : le double appel en développement fait apparaître un compteur incrémenté ou un tableau muté à l’intérieur.',
			en: 'The updater must be pure: the double call in development exposes a counter incremented or an array mutated inside it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant appelle le setter d’un autre composant pendant son propre rendu. Que fait React ?',
			en: 'A component calls another component’s setter during its own render. What does React do?'
		},
		[
			{ fr: 'Il avertit « Cannot update a component while rendering a different component »', en: 'It warns “Cannot update a component while rendering a different component”' },
			{ fr: 'Il applique la mise à jour normalement', en: 'It applies the update normally' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il fusionne les deux rendus', en: 'It merges the two renders' }
		],
		0,
		{
			fr: 'Le rendu doit rester pur : écrire l’état d’un autre composant pendant qu’on rend est un effet de bord, et React le signale parce que l’ordre devient imprévisible.',
			en: 'Rendering must stay pure: writing another component’s state while rendering is a side effect, and React reports it because the order becomes unpredictable.'
		}
	),
	q(
		'difficile',
		{
			fr: 'À quoi sert `flushSync(() => setCount(1))` ?',
			en: 'What is `flushSync(() => setCount(1))` for?'
		},
		[
			{ fr: 'À forcer le commit avant la suite du code, en cassant le lot', en: 'To force the commit before the next line, breaking the batch' },
			{ fr: 'À annuler un rendu', en: 'To cancel a render' },
			{ fr: 'À rendre un setter synchrone partout', en: 'To make a setter synchronous everywhere' },
			{ fr: 'À vider les effets', en: 'To flush effects' }
		],
		0,
		{
			fr: '`flushSync` sort la mise à jour du lot automatique et force le DOM à jour avant le retour : utile pour mesurer tout de suite, coûteux s’il est généralisé.',
			en: '`flushSync` takes the update out of the automatic batch and forces the DOM to be current before returning: useful to measure immediately, costly when generalised.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un état imbriqué `{ user: { name } }` : quelle mise à jour est correcte ?',
			en: 'Nested state `{ user: { name } }`: which update is correct?'
		},
		['setState((s) => ({ ...s, user: { ...s.user, name } }))', 'setState((s) => { s.user.name = name; return s; })', 'setState({ user: { name } })', 'setState({ ...state.user, name })'],
		0,
		{
			fr: 'Chaque niveau touché doit produire un nouvel objet : le spread externe seul garderait le même objet `user`, et la comparaison d’identité échouerait.',
			en: 'Every touched level must produce a new object: the outer spread alone would keep the same `user` object, and the identity comparison would fail.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Pour synchroniser un état sur une prop, pourquoi préférer une mise à jour pendant le rendu à un `useEffect` ?',
			en: 'To sync state to a prop, why prefer a render-phase update over a `useEffect`?'
		},
		[
			{ fr: 'Parce que l’effet affiche un rendu intermédiaire avec l’ancien état', en: 'Because the effect shows an intermediate render with the old state' },
			{ fr: 'Parce que l’effet est plus lent à compiler', en: 'Because the effect is slower to compile' },
			{ fr: 'Parce que l’effet ne s’exécute pas en `StrictMode`', en: 'Because the effect does not run under `StrictMode`' },
			{ fr: 'Parce que l’effet lève sur une prop', en: 'Because the effect throws on a prop' }
		],
		0,
		{
			fr: 'Une mise à jour conditionnelle pendant le rendu relance le rendu avant le commit, sans peinture intermédiaire ; l’effet, lui, ne corrige qu’après avoir peint l’ancien état.',
			en: 'A conditional render-phase update re-renders before the commit, with no intermediate paint; the effect only corrects after painting the old state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un réducteur écrit dans une variable globale. Quel est le problème en `StrictMode` ?',
			en: 'A reducer writes to a global variable. What is the problem under `StrictMode`?'
		},
		[
			{ fr: 'Il est appelé deux fois : l’écriture compte double', en: 'It is called twice: the write counts double' },
			{ fr: 'Il n’est jamais appelé', en: 'It is never called' },
			{ fr: 'Il perd son état', en: 'It loses its state' },
			{ fr: 'React lève sur la première action', en: 'React throws on the first action' }
		],
		0,
		{
			fr: 'Un réducteur doit être pur : React le rejoue en développement, donc une écriture externe se produit deux fois et ne fait pas partie de l’état.',
			en: 'A reducer must be pure: React replays it in development, so an external write happens twice and is not part of the state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste filtrée est stockée dans l’état au montage, puis `items` change sans que le filtre soit relancé. Que voit l’utilisateur ?',
			en: 'A filtered list is stored in state on mount, then `items` changes without the filter running again. What does the user see?'
		},
		[
			{ fr: 'L’ancienne liste : l’état a gardé une copie périmée', en: 'The old list: state kept a stale copy' },
			{ fr: 'La nouvelle liste', en: 'The new list' },
			{ fr: 'Une erreur de rendu', en: 'A render error' },
			{ fr: 'Une liste vide', en: 'An empty list' }
		],
		0,
		{
			fr: 'Deux sources de vérité finissent par diverger : `items` est la source, la liste filtrée est un calcul, pas un état.',
			en: 'Two sources of truth eventually drift apart: `items` is the source, the filtered list is a computation, not state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un compteur est incrémenté depuis un écouteur ajouté une seule fois au montage (`setCount(count + 1)`). Que vaut-il après trois clics ?',
			en: 'A counter is incremented from a listener added once on mount (`setCount(count + 1)`). What is it after three clicks?'
		},
		['1', '3', '0', 'Il lève'],
		0,
		{
			fr: 'L’écouteur garde la fermeture du montage : `count` y vaut toujours `0`, donc chaque clic redemande `1`, et seule la forme fonctionnelle verrait la valeur courante.',
			en: 'The listener keeps the mount closure: `count` there is always `0`, so each click asks for `1` again, and only the functional form would see the current value.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useReducer(reduce, 0)` : où doit vivre la logique qui lit un autre état du composant ?',
			en: '`useReducer(reduce, 0)`: where must logic that reads another piece of component state live?'
		},
		[
			{ fr: 'Hors du réducteur : il ne voit que son état et l’action', en: 'Outside the reducer: it only sees its state and the action' },
			{ fr: 'Dans le réducteur, via une closure', en: 'Inside the reducer, through a closure' },
			{ fr: 'Dans `dispatch`', en: 'Inside `dispatch`' },
			{ fr: 'Dans l’action, mise à jour à chaque rendu', en: 'In the action, updated on every render' }
		],
		0,
		{
			fr: 'Un réducteur est une fonction pure de `(state, action)` : ce qu’il doit connaître doit être dans l’action, sinon le résultat dépend d’un rendu et devient imprévisible.',
			en: 'A reducer is a pure function of `(state, action)`: what it needs must be in the action, otherwise the result depends on a render and becomes unpredictable.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux mises à jour sont demandées, puis lues immédiatement après dans le même gestionnaire. Que lit-on ?',
			en: 'Two updates are requested, then read immediately afterwards in the same handler. What is read?'
		},
		[
			{ fr: 'Les valeurs du rendu en cours, pas les nouvelles', en: 'The current render’s values, not the new ones' },
			{ fr: 'Les nouvelles valeurs', en: 'The new values' },
			{ fr: 'La première nouvelle valeur seulement', en: 'Only the first new value' },
			{ fr: 'Cela lève : l’état est verrouillé pendant le gestionnaire', en: 'It throws: state is locked during the handler' }
		],
		0,
		{
			fr: 'Les setters ne mutent rien : ils mettent à jour une file, et le rendu suivant relit la file — ce qui rend toute lecture immédiate fausse.',
			en: 'Setters mutate nothing: they update a queue, and the next render reads the queue — which makes any immediate read wrong.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un état dérivé coûteux est calculé dans le rendu. Quand faut-il passer à `useMemo` ?',
			en: 'A costly derived value is computed in render. When should it move to `useMemo`?'
		},
		[
			{ fr: 'Quand le calcul est mesuré comme coûteux et que ses entrées sont stables', en: 'When the computation is measured as costly and its inputs are stable' },
			{ fr: 'Toujours, par principe', en: 'Always, as a rule' },
			{ fr: 'Jamais : `useMemo` est interdit dans le rendu', en: 'Never: `useMemo` is forbidden in render' },
			{ fr: 'Dès que la valeur est un objet', en: 'As soon as the value is an object' }
		],
		0,
		{
			fr: '`useMemo` a un coût et un cache à gérer : il se justifie par une mesure et des dépendances stables, pas par la peur de recalculer.',
			en: '`useMemo` has a cost and a cache to manage: it is justified by a measurement and stable dependencies, not by fear of recomputing.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un écouteur natif `addEventListener` appelle deux setters. Combien de rendus en React 18+ ?',
			en: 'A native `addEventListener` callback calls two setters. How many renders in React 18+?'
		},
		[
			{ fr: 'Un : le batching couvre aussi les événements natifs', en: 'One: batching covers native events too' },
			{ fr: 'Deux, un par setter', en: 'Two, one per setter' },
			{ fr: 'Aucun : il faut un événement React', en: 'None: a React event is required' },
			{ fr: 'Cela dépend du navigateur', en: 'It depends on the browser' }
		],
		0,
		{
			fr: 'Le lot automatique ne dépend plus de la provenance de l’appel : deux mises à jour faites avant le prochain tick finissent dans le même commit.',
			en: 'Automatic batching no longer depends on where the call comes from: two updates made before the next tick land in the same commit.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Trois champs changent toujours ensemble. Pourquoi un `useReducer` plutôt que trois `useState` ?',
			en: 'Three fields always change together. Why a `useReducer` over three `useState` calls?'
		},
		[
			{ fr: 'Pour que la transition soit atomique et les états impossibles écartés', en: 'So the transition is atomic and impossible states are ruled out' },
			{ fr: 'Parce que les setters sont interdits au-delà de deux', en: 'Because setters are forbidden beyond two' },
			{ fr: 'Pour éviter les rendus', en: 'To avoid renders' },
			{ fr: 'Parce qu’un réducteur est plus rapide', en: 'Because a reducer is faster' }
		],
		0,
		{
			fr: 'Un réducteur décrit la transition complète dans une fonction pure : un seul dispatch, une seule vérité, et les combinaisons incohérentes deviennent impossibles à écrire.',
			en: 'A reducer describes the whole transition in one pure function: one dispatch, one truth, and inconsistent combinations become impossible to write.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant garde un état local. Que le réinitialise : un changement de props ou un changement de `key` ?',
			en: 'A component keeps local state. What resets it: a prop change or a `key` change?'
		},
		[
			{ fr: 'La `key` seulement : un changement de props ne démonte rien', en: 'The `key` only: a prop change unmounts nothing' },
			{ fr: 'Les deux', en: 'Both' },
			{ fr: 'Les props seulement', en: 'Props only' },
			{ fr: 'Ni l’un ni l’autre', en: 'Neither' }
		],
		0,
		{
			fr: 'La `key` fait partie de l’identité : une nouvelle clé est un nouveau composant, donc un état neuf, alors qu’une nouvelle prop met à jour l’existant.',
			en: 'The `key` is part of identity: a new key is a new component, hence fresh state, while a new prop updates the existing one.'
		}
	)
];
