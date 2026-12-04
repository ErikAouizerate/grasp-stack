import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait `startTransition(() => setQuery(value))` ?',
			en: 'What does `startTransition(() => setQuery(value))` do?'
		},
		[
			{ fr: 'Elle marque la mise à jour comme non urgente, interruptible', en: 'It marks the update as non-urgent and interruptible' },
			{ fr: 'Elle la retarde de 100 ms', en: 'It delays it by 100 ms' },
			{ fr: 'Elle l’exécute après la peinture', en: 'It runs it after paint' },
			{ fr: 'Elle l’annule si un autre rendu arrive', en: 'It cancels it if another render arrives' }
		],
		0,
		{
			fr: 'Une transition n’est pas un délai : React peut interrompre le rendu non urgent pour traiter une frappe, puis le reprendre.',
			en: 'A transition is not a delay: React may interrupt the non-urgent render to handle a keystroke, then resume it.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que renvoie `useDeferredValue(value)` ?',
			en: 'What does `useDeferredValue(value)` return?'
		},
		[
			{ fr: 'Une copie de `value` qui peut retarder sur les rendus urgents', en: 'A copy of `value` that may lag behind on urgent renders' },
			{ fr: 'Une promesse de `value`', en: 'A promise of `value`' },
			{ fr: 'La valeur précédente figée pour toujours', en: 'The previous value, frozen forever' },
			{ fr: 'Un état avec setter', en: 'State with a setter' }
		],
		0,
		{
			fr: 'La valeur différée suit la valeur réelle, mais React peut la laisser en arrière pendant qu’un rendu urgent se termine.',
			en: 'The deferred value follows the real one, but React may leave it behind while an urgent render completes.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un enfant est rendu avec `lazy` sous `<Suspense fallback={…}>`. Que voit-on au premier rendu ?',
			en: 'A child is rendered with `lazy` under `<Suspense fallback={…}>`. What is shown on the first render?'
		},
		[
			{ fr: 'Le fallback jusqu’à ce que le module soit chargé', en: 'The fallback until the module loads' },
			{ fr: 'Rien du tout', en: 'Nothing at all' },
			{ fr: 'Une erreur', en: 'An error' },
			{ fr: 'L’enfant, en attendant le module', en: 'The child, while the module loads' }
		],
		0,
		{
			fr: '`lazy` suspend tant que la promesse n’est pas résolue : la frontière `Suspense` la plus proche affiche son fallback, puis le contenu.',
			en: '`lazy` suspends until the promise resolves: the nearest `Suspense` boundary shows its fallback, then the content.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelles erreurs une frontière d’erreur attrape-t-elle ?',
			en: 'Which errors does an error boundary catch?'
		},
		[
			{ fr: 'Celles levées pendant le rendu, les méthodes de cycle et les constructeurs', en: 'Those thrown during rendering, lifecycle methods and constructors' },
			{ fr: 'Toutes, y compris les gestionnaires d’événements', en: 'All of them, event handlers included' },
			{ fr: 'Celles des promesses', en: 'Those from promises' },
			{ fr: 'Celles du serveur seulement', en: 'Those from the server only' }
		],
		0,
		{
			fr: 'Les événements et le code asynchrone sortent du rendu : une erreur qui s’y produit doit être capturée par du code, pas par une frontière.',
			en: 'Events and asynchronous code run outside rendering: an error there must be caught by code, not by a boundary.'
		}
	),
	q(
		'moyen',
		{
			fr: '`startTransition` retarde-t-il l’exécution du setter ?',
			en: 'Does `startTransition` delay the setter’s execution?'
		},
		[
			{ fr: 'Non : le setter s’exécute tout de suite, c’est le rendu qui est déclassé', en: 'No: the setter runs right away, it is the render that is deprioritised' },
			{ fr: 'Oui, jusqu’au prochain tick', en: 'Yes, until the next tick' },
			{ fr: 'Oui, tant que le rendu précédent n’est pas fini', en: 'Yes, while the previous render is not finished' },
			{ fr: 'Cela dépend de `isPending`', en: 'It depends on `isPending`' }
		],
		0,
		{
			fr: 'La fonction passée à `startTransition` est appelée immédiatement : ce sont les mises à jour qu’elle déclenche qui reçoivent une priorité basse.',
			en: 'The function passed to `startTransition` runs immediately: the updates it triggers receive a low priority.'
		}
	),
	q(
		'moyen',
		{
			fr: 'À quoi sert `isPending` de `useTransition` ?',
			en: 'What is `useTransition`’s `isPending` for?'
		},
		[
			{ fr: 'À afficher un état d’attente pendant qu’un rendu de transition est en cours', en: 'To show a waiting state while a transition render is in progress' },
			{ fr: 'À annuler la transition', en: 'To cancel the transition' },
			{ fr: 'À forcer un rendu synchrone', en: 'To force a synchronous render' },
			{ fr: 'À mesurer la durée de la transition', en: 'To measure the transition’s duration' }
		],
		0,
		{
			fr: '`isPending` reste vrai tant que le rendu non urgent n’a pas été commité : c’est le drapeau pour un spinner discret, sans bloquer la frappe.',
			en: '`isPending` stays true until the non-urgent render is committed: it is the flag for a discreet spinner, without blocking typing.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Peut-on envelopper une valeur de champ contrôlé dans `startTransition` ?',
			en: 'Can a controlled field’s value be wrapped in `startTransition`?'
		},
		[
			{ fr: 'Non : la frappe doit rester synchrone, sinon le champ semble bloquer', en: 'No: the keystroke must stay synchronous, or the field seems to lag' },
			{ fr: 'Oui, c’est recommandé', en: 'Yes, it is recommended' },
			{ fr: 'Oui, si le champ est petit', en: 'Yes, if the field is small' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Une transition peut être interrompue : la valeur affichée dans le champ retarderait, ce qui casse le contrat d’un contrôle. On décale le calcul, pas la valeur.',
			en: 'A transition can be interrupted: the value shown in the field would lag, breaking a control’s contract. Defer the computation, not the value.'
		}
	),
	q(
		'moyen',
		{
			fr: '`lazy(() => import("./Chart"))` : que doit résoudre la promesse ?',
			en: '`lazy(() => import("./Chart"))`: what must the promise resolve to?'
		},
		[
			{ fr: 'Un objet avec une clé `default` qui est le composant', en: 'An object with a `default` key holding the component' },
			{ fr: 'La fonction du composant directement', en: 'The component function directly' },
			{ fr: 'Un tableau de composants', en: 'An array of components' },
			{ fr: 'Une promesse de rendu', en: 'A render promise' }
		],
		0,
		{
			fr: '`lazy` lit `module.default` : un export nommé demande un `.then((module) => ({ default: module.Chart }))`, sinon React ne trouve pas de composant.',
			en: '`lazy` reads `module.default`: a named export needs `.then((module) => ({ default: module.Chart }))`, or React finds no component.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un clic sur un bouton rendu dans un portail remonte-t-il aux `onClick` du parent React ?',
			en: 'Does a click on a button rendered in a portal bubble to the React parent’s `onClick`?'
		},
		[
			{ fr: 'Oui : les événements suivent l’arbre React, pas le DOM', en: 'Yes: events follow the React tree, not the DOM' },
			{ fr: 'Non : le portail sort de l’arbre', en: 'No: the portal leaves the tree' },
			{ fr: 'Seulement avec `capture`', en: 'Only with `capture`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'React attache ses écouteurs à la racine et propage selon l’arbre React : le portail change le parent DOM, pas la remontée des événements.',
			en: 'React attaches listeners at the root and propagates along the React tree: a portal changes the DOM parent, not event bubbling.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `useActionState(action, initialState)` ?',
			en: 'What does `useActionState(action, initialState)` return?'
		},
		[
			{ fr: 'L’état, l’action à passer au formulaire et un booléen de progression', en: 'The state, the action to pass to the form and a pending boolean' },
			{ fr: 'Une promesse de résultat', en: 'A promise of the result' },
			{ fr: 'Un `FormData`', en: 'A `FormData`' },
			{ fr: 'Un réducteur et un dispatch', en: 'A reducer and a dispatch' }
		],
		0,
		{
			fr: 'Le tuple `[state, formAction, isPending]` remplace la mécanique manuelle : l’action est passée à `<form action={…}>`, et l’état vient du résultat.',
			en: 'The `[state, formAction, isPending]` tuple replaces the manual plumbing: the action goes to `<form action={…}>`, and the state comes from the result.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useFormStatus()` dans un composant enfant du formulaire : que lit-il ?',
			en: '`useFormStatus()` in a component child of the form: what does it read?'
		},
		[
			{ fr: 'L’état du formulaire parent : `pending`, les données, la méthode', en: 'The parent form’s status: `pending`, the data, the method' },
			{ fr: 'L’état du formulaire le plus proche dans le DOM', en: 'The nearest form’s status in the DOM' },
			{ fr: 'Les props du bouton', en: 'The button’s props' },
			{ fr: 'Rien : il faut `useActionState`', en: 'Nothing: `useActionState` is required' }
		],
		0,
		{
			fr: '`useFormStatus` lit le contexte du formulaire parent React : dans le composant qui rend le `<form>`, elle ne voit rien, d’où le composant enfant dédié au bouton.',
			en: '`useFormStatus` reads the React parent form’s context: in the component rendering the `<form>` it sees nothing, hence the child component dedicated to the button.'
		}
	),
	q(
		'moyen',
		{
			fr: '`use(promise)` peut-il être appelé dans un `if` ?',
			en: 'Can `use(promise)` be called inside an `if`?'
		},
		[
			{ fr: 'Oui : `use` n’est pas un hook et peut être conditionnel', en: 'Yes: `use` is not a hook and may be conditional' },
			{ fr: 'Non : il suit les règles des hooks', en: 'No: it follows the rules of hooks' },
			{ fr: 'Oui, mais jamais dans une boucle', en: 'Yes, but never in a loop' },
			{ fr: 'Non : il faut `Suspense`', en: 'No: `Suspense` is required' }
		],
		0,
		{
			fr: '`use` est une lecture, pas un emplacement d’état : elle peut être conditionnelle, mais la promesse doit être stable pour ne pas relancer la suspension.',
			en: '`use` is a read, not a state slot: it may be conditional, but the promise must be stable so the suspension is not restarted.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pendant une transition, un composant suspend. Que fait React ?',
			en: 'During a transition, a component suspends. What does React do?'
		},
		[
			{ fr: 'Il garde l’interface précédente au lieu d’afficher le fallback', en: 'It keeps the previous interface instead of showing the fallback' },
			{ fr: 'Il affiche le fallback immédiatement', en: 'It shows the fallback immediately' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il annule la transition', en: 'It cancels the transition' }
		],
		0,
		{
			fr: 'Une frontière déjà pleine ne retombe pas sur son fallback pour une mise à jour non urgente : React attend, ce qui évite un clignotement.',
			en: 'An already-filled boundary does not fall back to its fallback for a non-urgent update: React waits, which avoids a flicker.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useDeferredValue(value)` sur un objet recréé à chaque rendu : quel est l’effet ?',
			en: '`useDeferredValue(value)` on an object recreated on every render: what is the effect?'
		},
		[
			{ fr: 'La valeur différée change à chaque rendu, la différance ne sert à rien', en: 'The deferred value changes on every render, the deferral is useless' },
			{ fr: 'React stabilise l’objet', en: 'React stabilises the object' },
			{ fr: 'La valeur différée devient `undefined`', en: 'The deferred value becomes `undefined`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le décalage compare les références : un objet neuf à chaque rendu est toujours une nouvelle valeur, donc le rendu différé repart à chaque fois.',
			en: 'Deferral compares references: a fresh object on every render is always a new value, so the deferred render restarts every time.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une transition et une frappe arrivent en même temps. Quel ordre de rendu ?',
			en: 'A transition and a keystroke arrive at the same time. What render order?'
		},
		[
			{ fr: 'La frappe d’abord, la transition reprend ensuite', en: 'The keystroke first, the transition resumes afterwards' },
			{ fr: 'La transition d’abord, elle est dans la file', en: 'The transition first, it is in the queue' },
			{ fr: 'Les deux dans le même rendu', en: 'Both in the same render' },
			{ fr: 'La transition est annulée', en: 'The transition is cancelled' }
		],
		0,
		{
			fr: 'Les mises à jour urgentes passent devant : le rendu de transition est interruptible, React l’abandonne et le reprend après avoir traité la frappe.',
			en: 'Urgent updates go first: the transition render is interruptible, React abandons and resumes it after handling the keystroke.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `startTransition` autour d’une mise à jour qui ne suspend jamais et reste rapide : quel bénéfice ?',
			en: 'A `startTransition` around an update that never suspends and stays fast: what benefit?'
		},
		[
			{ fr: 'Aucun visible : la priorité basse n’aide que si le travail est lourd ou suspend', en: 'None visible: low priority only helps when the work is heavy or suspends' },
			{ fr: 'Le rendu devient deux fois plus rapide', en: 'The render becomes twice as fast' },
			{ fr: 'Le rendu ne se produit plus', en: 'The render no longer happens' },
			{ fr: 'Le state est partagé', en: 'State is shared' }
		],
		0,
		{
			fr: 'Une transition déplace du travail dans le temps, elle ne le supprime pas : sur un rendu trivial, elle ajoute même un peu de gestion pour rien.',
			en: 'A transition moves work around in time, it does not remove it: on a trivial render it even adds a bit of bookkeeping for nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un portail est rendu sous une frontière d’erreur, mais son nœud est ailleurs dans le document. La frontière attrape-t-elle une erreur du contenu du portail ?',
			en: 'A portal is rendered under an error boundary but its node is elsewhere in the document. Does the boundary catch an error from the portal’s content?'
		},
		[
			{ fr: 'Oui : le portail appartient à l’arbre React de la frontière', en: 'Yes: the portal belongs to the boundary’s React tree' },
			{ fr: 'Non : le portail est hors de l’arbre', en: 'No: the portal is outside the tree' },
			{ fr: 'Seulement si le portail est dans le même nœud', en: 'Only if the portal is in the same node' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La frontière, les contextes et les événements suivent l’arbre React : un portail ne change que le parent DOM, donc il est bien couvert.',
			en: 'Boundaries, contexts and events follow the React tree: a portal only changes the DOM parent, so it is covered.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useFormStatus` appelé dans le composant qui rend le `<form>` : que lit-il ?',
			en: '`useFormStatus` called in the component rendering the `<form>`: what does it read?'
		},
		[
			{ fr: 'Rien : le contexte du formulaire est fourni à ses enfants', en: 'Nothing: the form’s context is provided to its children' },
			{ fr: 'L’état du formulaire', en: 'The form’s status' },
			{ fr: 'L’état du formulaire parent', en: 'The parent form’s status' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le hook lit un contexte posé par le `<form>` lui-même : appelé dans le même composant, il est au-dessus du fournisseur et ne voit rien.',
			en: 'The hook reads a context set by the `<form>` itself: called in the same component, it sits above the provider and sees nothing.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi une promesse passée à `use` doit-elle être stable entre les rendus ?',
			en: 'Why must a promise passed to `use` be stable across renders?'
		},
		[
			{ fr: 'Parce qu’une nouvelle promesse relance la suspension à chaque rendu', en: 'Because a new promise restarts the suspension on every render' },
			{ fr: 'Parce que `use` compare les valeurs résolues', en: 'Because `use` compares resolved values' },
			{ fr: 'Parce que React l’annule', en: 'Because React cancels it' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`use` suit la promesse par identité : recréée à chaque rendu, elle est toujours en attente, et le composant re-suspend indéfiniment.',
			en: '`use` tracks the promise by identity: recreated on every render, it is always pending, and the component re-suspends forever.'
		}
	),
	q(
		'moyen',
		{
			fr: '`lazy` chargé une première fois, puis démonté et remonté : le module est-il rechargé ?',
			en: '`lazy` loaded once, then unmounted and mounted again: is the module reloaded?'
		},
		[
			{ fr: 'Non : `lazy` garde la promesse et le module résolu', en: 'No: `lazy` keeps the promise and the resolved module' },
			{ fr: 'Oui, à chaque montage', en: 'Yes, on every mount' },
			{ fr: 'Oui, sauf avec `Suspense`', en: 'Yes, except with `Suspense`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Le composant `lazy` mémorise son chargement : le second montage reprend le module déjà résolu et ne re-suspend que le temps d’un microtask.',
			en: 'The `lazy` component remembers its load: the second mount reuses the resolved module and only suspends for a microtask.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux frontières `Suspense` imbriquées, l’intérieure vide, l’extérieure pleine. Un enfant suspend dans l’intérieure : quel fallback s’affiche ?',
			en: 'Two nested `Suspense` boundaries, the inner empty, the outer full. A child suspends in the inner one: which fallback shows?'
		},
		[
			{ fr: 'Celui de l’intérieure seulement', en: 'The inner one only' },
			{ fr: 'Celui de l’extérieure', en: 'The outer one' },
			{ fr: 'Les deux', en: 'Both' },
			{ fr: 'Aucun : l’extérieure est déjà pleine', en: 'None: the outer one is already full' }
		],
		0,
		{
			fr: 'La frontière la plus proche capture la suspension : l’intérieure masque son contenu, l’extérieure ne voit rien et garde le reste de son sous-arbre.',
			en: 'The nearest boundary captures the suspension: the inner one hides its content, the outer one sees nothing and keeps the rest of its subtree.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un rendu de transition est interrompu par une mise à jour urgente. Que devient le travail déjà fait ?',
			en: 'A transition render is interrupted by an urgent update. What becomes of the work already done?'
		},
		[
			{ fr: 'Il est rejoué avec les nouvelles données, sans commit intermédiaire', en: 'It is replayed with the new data, with no intermediate commit' },
			{ fr: 'Il est commité partiellement', en: 'It is partially committed' },
			{ fr: 'Il est perdu et la transition annulée', en: 'It is lost and the transition cancelled' },
			{ fr: 'Il est mis en cache pour toujours', en: 'It is cached forever' }
		],
		0,
		{
			fr: 'Un rendu interrompu ne produit pas de DOM : React relance le travail non urgent sur l’état à jour, ce qui évite d’afficher un état intermédiaire incohérent.',
			en: 'An interrupted render produces no DOM: React restarts the non-urgent work on the updated state, which avoids showing an inconsistent intermediate state.'
		}
	),
	q(
		'difficile',
		{
			fr: '`startTransition` peut-il envelopper un `await` puis une mise à jour ?',
			en: 'Can `startTransition` wrap an `await` then an update?'
		},
		[
			{ fr: 'Non : la portée de transition ne survit pas à l’attente, il faut `startTransition` après l’`await`', en: 'No: the transition scope does not survive the await, `startTransition` is needed after it' },
			{ fr: 'Oui, la transition reste ouverte', en: 'Yes, the transition stays open' },
			{ fr: 'Oui, mais seulement côté serveur', en: 'Yes, but server-side only' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La portée est synchrone : après un `await`, l’appel est hors transition, et la mise à jour redevient urgente sans le signaler.',
			en: 'The scope is synchronous: after an `await` the call is outside the transition, and the update becomes urgent again without saying so.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un champ contrôlé utilise `useDeferredValue` pour sa propre valeur. Que se passe-t-il quand on tape vite ?',
			en: 'A controlled field uses `useDeferredValue` for its own value. What happens when typing fast?'
		},
		[
			{ fr: 'Le champ affiche une valeur en retard, la frappe semble bloquer', en: 'The field shows a lagging value, typing seems to stick' },
			{ fr: 'La frappe est plus fluide', en: 'Typing is smoother' },
			{ fr: 'Rien ne change', en: 'Nothing changes' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La valeur différée peut rester en arrière : un champ qui l’affiche contredit la frappe, alors que différer le calcul des résultats ne touche pas à la valeur affichée.',
			en: 'The deferred value may lag: a field displaying it contradicts the keystroke, whereas deferring the results computation leaves the displayed value alone.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une frontière d’erreur reçoit une erreur pendant un rendu de transition. Que se passe-t-il ?',
			en: 'An error boundary receives an error during a transition render. What happens?'
		},
		[
			{ fr: 'Elle affiche son fallback comme pour un rendu normal', en: 'It shows its fallback as for a normal render' },
			{ fr: 'React ignore l’erreur', en: 'React ignores the error' },
			{ fr: 'La transition continue sans l’enfant', en: 'The transition continues without the child' },
			{ fr: 'Cela lève au niveau racine', en: 'It throws at the root' }
		],
		0,
		{
			fr: 'Une frontière est une frontière : une erreur de rendu, urgente ou non, y est capturée et remplace le sous-arbre par le fallback.',
			en: 'A boundary is a boundary: a render error, urgent or not, is caught there and replaces the subtree with the fallback.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `useId` plutôt qu’un compteur global pour un `htmlFor` ?',
			en: 'Why `useId` rather than a global counter for a `htmlFor`?'
		},
		[
			{ fr: 'Parce que le rendu serveur et le client doivent produire le même identifiant', en: 'Because the server and client renders must produce the same identifier' },
			{ fr: 'Parce qu’un compteur serait trop lent', en: 'Because a counter would be too slow' },
			{ fr: 'Parce que `useId` est plus court', en: 'Because `useId` is shorter' },
			{ fr: 'Parce qu’un compteur lève en `StrictMode`', en: 'Because a counter throws under `StrictMode`' }
		],
		0,
		{
			fr: 'L’hydratation compare le HTML du serveur au rendu client : un compteur global diverge dès que l’ordre de rendu change, alors que `useId` dérive de la position.',
			en: 'Hydration compares the server HTML with the client render: a global counter diverges as soon as render order changes, whereas `useId` derives from position.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `useOptimistic` met à jour l’interface avant la réponse du serveur. Que se passe-t-il si l’action échoue ?',
			en: '`useOptimistic` updates the interface before the server answers. What happens if the action fails?'
		},
		[
			{ fr: 'La valeur optimiste est abandonnée et l’état réel revient', en: 'The optimistic value is dropped and the real state returns' },
			{ fr: 'L’interface garde la valeur optimiste pour toujours', en: 'The interface keeps the optimistic value forever' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'L’action est rejouée indéfiniment', en: 'The action replays indefinitely' }
		],
		0,
		{
			fr: 'L’état optimiste est une projection temporaire : quand l’action se termine, React re-projette depuis l’état réel, ce qui annule l’affichage optimiste en cas d’échec.',
			en: 'Optimistic state is a temporary projection: when the action ends React re-projects from the real state, which cancels the optimistic display on failure.'
		}
	),
	q(
		'difficile',
		{
			fr: '`lazy` est déclaré dans le corps d’un composant. Quel est le problème ?',
			en: '`lazy` is declared in a component’s body. What is the problem?'
		},
		[
			{ fr: 'Un composant `lazy` neuf à chaque rendu : il re-suspend à chaque fois', en: 'A fresh `lazy` component on every render: it re-suspends every time' },
			{ fr: 'Aucun : `lazy` est mémoïsé par React', en: 'None: React memoises `lazy`' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'Le module est rechargé du réseau', en: 'The module is reloaded from the network' }
		],
		0,
		{
			fr: '`lazy` crée un type de composant qui porte l’état de chargement : recréé à chaque rendu, il repart de zéro et retombe sur le fallback.',
			en: '`lazy` creates a component type carrying the load state: recreated on every render it starts over and falls back to the fallback.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Quelle est la signature de l’action passée à `useActionState` ?',
			en: 'What is the signature of the action passed to `useActionState`?'
		},
		[
			{ fr: '`(prevState, formData)`', en: '`(prevState, formData)`' },
			{ fr: '`(formData)` seulement', en: '`(formData)` only' },
			{ fr: '`(event)`', en: '`(event)`' },
			{ fr: '`(prevState)` seulement', en: '`(prevState)` only' }
		],
		0,
		{
			fr: 'L’action reçoit l’état précédent et les données du formulaire, et renvoie le suivant : c’est ce qui remplace le réducteur manuel autour d’un `<form action={…}>`.',
			en: 'The action receives the previous state and the form data, and returns the next one: that is what replaces the manual reducer around `<form action={…}>`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Existe-t-il un hook pour remplacer une frontière d’erreur ?',
			en: 'Is there a hook replacing an error boundary?'
		},
		[
			{ fr: 'Non : une frontière reste une classe avec `getDerivedStateFromError`', en: 'No: a boundary remains a class with `getDerivedStateFromError`' },
			{ fr: 'Oui, `useErrorBoundary`', en: 'Yes, `useErrorBoundary`' },
			{ fr: 'Oui, `use` avec un try', en: 'Yes, `use` with a try' },
			{ fr: 'Oui, `Suspense` suffit', en: 'Yes, `Suspense` is enough' }
		],
		0,
		{
			fr: 'Une frontière doit intercepter la phase de rendu : cela reste une API de classe, et une bibliothèque comme `react-error-boundary` n’est qu’un emballage.',
			en: 'A boundary must intercept the render phase: that remains a class API, and a library like `react-error-boundary` is only a wrapper.'
		}
	),
];
