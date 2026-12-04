import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`useEffect(fn)` sans second argument s’exécute quand ?',
			en: '`useEffect(fn)` with no second argument runs when?'
		},
		[
			{ fr: 'Après chaque rendu commité', en: 'After every committed render' },
			{ fr: 'Une fois, au montage', en: 'Once, on mount' },
			{ fr: 'Avant chaque rendu', en: 'Before every render' },
			{ fr: 'Jamais sans tableau', en: 'Never without an array' }
		],
		0,
		{
			fr: 'Sans tableau, il n’y a rien à comparer : l’effet est rejoué après chaque commit, ce qui en fait rarement ce qu’on veut.',
			en: 'With no array there is nothing to compare: the effect replays after every commit, which is rarely what is wanted.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quand la fonction de nettoyage de `useEffect(fn, [])` s’exécute-t-elle ?',
			en: 'When does the cleanup function of `useEffect(fn, [])` run?'
		},
		[
			{ fr: 'Au démontage uniquement', en: 'On unmount only' },
			{ fr: 'Après chaque rendu', en: 'After every render' },
			{ fr: 'Avant le premier effet', en: 'Before the first effect' },
			{ fr: 'Jamais', en: 'Never' }
		],
		0,
		{
			fr: 'Avec `[]`, l’effet ne se rejoue pas : son nettoyage n’a donc qu’un moment, le démontage.',
			en: 'With `[]` the effect never replays: its cleanup therefore has one moment, unmount.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un `useEffect` s’exécute-t-il pendant le rendu du composant ?',
			en: 'Does a `useEffect` run during the component’s render?'
		},
		[
			{ fr: 'Non : après le commit, une fois le DOM à jour', en: 'No: after the commit, once the DOM is up to date' },
			{ fr: 'Oui, avant de retourner les éléments', en: 'Yes, before returning the elements' },
			{ fr: 'Oui, entre deux appels de hooks', en: 'Yes, between two hook calls' },
			{ fr: 'Cela dépend de `StrictMode`', en: 'It depends on `StrictMode`' }
		],
		0,
		{
			fr: 'Le rendu doit rester pur : l’effet est mis en file et s’exécute après que React a écrit le DOM, avec les valeurs capturées par ce rendu.',
			en: 'Rendering must stay pure: the effect is queued and runs after React has written the DOM, with the values captured by that render.'
		}
	),
	q(
		'facile',
		{
			fr: '`useEffect` renvoie une fonction : à quoi sert-elle ?',
			en: '`useEffect` returns a function: what is it for?'
		},
		[
			{ fr: 'À défaire l’effet avant le suivant ou au démontage', en: 'To undo the effect before the next one or on unmount' },
			{ fr: 'À remplacer le rendu', en: 'To replace the render' },
			{ fr: 'À relancer l’effet', en: 'To replay the effect' },
			{ fr: 'À rien : c’est un détail interne', en: 'Nothing: it is an internal detail' }
		],
		0,
		{
			fr: 'C’est le nettoyage : il court avant la prochaine exécution du même effet et au démontage, ce qui borne les abonnements et les minuteries.',
			en: 'It is cleanup: it runs before the same effect’s next execution and on unmount, which bounds subscriptions and timers.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useEffect(async () => { … }, [])` : que fait React ?',
			en: 'A `useEffect(async () => { … }, [])`: what does React do?'
		},
		[
			{ fr: 'Il avertit : une fonction async renvoie une promesse, pas un nettoyage', en: 'It warns: an async function returns a promise, not a cleanup' },
			{ fr: 'Il attend la promesse avant le rendu suivant', en: 'It awaits the promise before the next render' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore la promesse, sans rien dire', en: 'It ignores the promise, silently' }
		],
		0,
		{
			fr: 'La valeur de retour est lue comme un nettoyage : une promesse ne l’est pas, d’où l’avertissement et la fonction async à déclarer à l’intérieur.',
			en: 'The return value is read as cleanup: a promise is not one, hence the warning and the async function to declare inside.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet dépend de `[{ id }]`, un objet littéral recréé à chaque rendu. Que se passe-t-il ?',
			en: 'An effect depends on `[{ id }]`, an object literal recreated on every render. What happens?'
		},
		[
			{ fr: 'Il s’exécute après chaque rendu', en: 'It runs after every render' },
			{ fr: 'Il s’exécute une fois', en: 'It runs once' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il s’exécute seulement quand `id` change', en: 'It runs only when `id` changes' }
		],
		0,
		{
			fr: '`Object.is` compare les références : deux objets littéraux successifs ne sont jamais égaux, donc l’effet repart à chaque rendu.',
			en: '`Object.is` compares references: two successive object literals are never equal, so the effect runs on every render.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet avec `[]` lit `count`, qui change ensuite. Que voit-il ?',
			en: 'An effect with `[]` reads `count`, which changes later. What does it see?'
		},
		[
			{ fr: 'La valeur du rendu de sa création : la fermeture ne se met pas à jour', en: 'The value from the render that created it: the closure does not update' },
			{ fr: 'La valeur courante', en: 'The current value' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: 'React lève à la première mise à jour', en: 'React throws on the first update' }
		],
		0,
		{
			fr: 'Un effet ne capture rien d’autre que son tableau : avec `[]`, il garde la fermeture du montage, d’où la stale closure et le besoin d’une ref ou d’une dépendance.',
			en: 'An effect captures nothing but its array: with `[]` it keeps the mount-time closure, hence the stale closure and the need for a ref or a dependency.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un tableau de dépendances passe de deux à trois éléments entre deux rendus. Que fait React ?',
			en: 'A dependency array goes from two to three items between renders. What does React do?'
		},
		[
			{ fr: 'Il avertit : la taille doit rester constante', en: 'It warns: the size must stay constant' },
			{ fr: 'Il compare les trois éléments et repart', en: 'It compares the three items and re-runs' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore la troisième dépendance', en: 'It ignores the third dependency' }
		],
		0,
		{
			fr: 'La comparaison est positionnelle : une taille qui bouge est signalée en développement, et le code ne peut plus garantir quelle valeur déclenche.',
			en: 'The comparison is positional: a changing size is reported in development, and the code can no longer guarantee which value triggers.'
		}
	),
	q(
		'moyen',
		{
			fr: 'La dépendance d’un effet vaut `NaN` aux deux rendus. L’effet se rejoue-t-il ?',
			en: 'An effect’s dependency is `NaN` on both renders. Does the effect re-run?'
		},
		[
			{ fr: 'Non : `Object.is(NaN, NaN)` est vrai', en: 'No: `Object.is(NaN, NaN)` is true' },
			{ fr: 'Oui : `NaN` n’est jamais égal à lui-même', en: 'Yes: `NaN` is never equal to itself' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Cela dépend du type de `NaN`', en: 'It depends on the type of `NaN`' }
		],
		0,
		{
			fr: 'React n’utilise pas `===` mais `Object.is`, qui considère `NaN` égal à lui-même — un des rares endroits où les deux se contredisent.',
			en: 'React does not use `===` but `Object.is`, which considers `NaN` equal to itself — one of the few places the two disagree.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une dépendance passe de `0` à `-0`. L’effet se rejoue-t-il ?',
			en: 'A dependency goes from `0` to `-0`. Does the effect re-run?'
		},
		[
			{ fr: 'Oui : `Object.is(0, -0)` est faux', en: 'Yes: `Object.is(0, -0)` is false' },
			{ fr: 'Non : `0` et `-0` sont égaux', en: 'No: `0` and `-0` are equal' },
			{ fr: 'React lève sur `-0`', en: 'React throws on `-0`' },
			{ fr: 'Non, tant que le signe est constant', en: 'No, as long as the sign is constant' }
		],
		0,
		{
			fr: '`Object.is` distingue les deux zéros, là où `===` les confond : une dépendance qui change de signe relance l’effet.',
			en: '`Object.is` tells the two zeros apart, where `===` confuses them: a dependency that flips sign re-runs the effect.'
		}
	),
	q(
		'moyen',
		{
			fr: 'En `StrictMode` et en développement, un effet avec `[]` s’exécute combien de fois au montage ?',
			en: 'Under `StrictMode` and development, how many times does an effect with `[]` run on mount?'
		},
		[
			{ fr: 'Deux : montage, nettoyage, montage à nouveau', en: 'Twice: mount, cleanup, mount again' },
			{ fr: 'Une fois, comme en production', en: 'Once, like in production' },
			{ fr: 'Trois fois', en: 'Three times' },
			{ fr: 'Zéro : le mode diffère l’effet', en: 'Zero: the mode defers the effect' }
		],
		0,
		{
			fr: '`StrictMode` rejoue montage et nettoyage en développement pour révéler un nettoyage manquant : si le deuxième montage casse, l’effet n’était pas idempotent.',
			en: '`StrictMode` replays mount and cleanup in development to reveal a missing cleanup: if the second mount breaks, the effect was not idempotent.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un parent et un enfant ont chacun un `useEffect(fn, [])`. Quel ordre au montage ?',
			en: 'A parent and a child each have a `useEffect(fn, [])`. What is the order on mount?'
		},
		[
			{ fr: 'Enfant puis parent', en: 'Child then parent' },
			{ fr: 'Parent puis enfant', en: 'Parent then child' },
			{ fr: 'Selon l’ordre de déclaration des fichiers', en: 'By file declaration order' },
			{ fr: 'Au hasard', en: 'Randomly' }
		],
		0,
		{
			fr: 'Les effets remontent l’arbre : les enfants sont montés avant que le parent ne joue son effet, mais le nettoyage descend, parent d’abord.',
			en: 'Effects walk the tree back up: children mount before the parent’s effect runs, but cleanup goes down, parent first.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Ce même parent et cet enfant sont démontés. Quel ordre pour les nettoyages ?',
			en: 'That same parent and child unmount. What is the cleanup order?'
		},
		[
			{ fr: 'Parent puis enfant', en: 'Parent then child' },
			{ fr: 'Enfant puis parent', en: 'Child then parent' },
			{ fr: 'Les deux en même temps', en: 'Both at once' },
			{ fr: 'Aucun : le démontage ne nettoie pas', en: 'None: unmount does not clean up' }
		],
		0,
		{
			fr: 'Le démontage descend : le parent défait son abonnement avant que l’enfant ne défasse le sien, ce qui évite qu’un enfant parle à un parent déjà parti.',
			en: 'Unmount goes down: the parent undoes its subscription before the child undoes its own, which keeps a child from talking to a parent already gone.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet lance `fetch(url)` puis fait `setData(json)` sans nettoyage. L’URL change vite deux fois. Que peut-il se passer ?',
			en: 'An effect calls `fetch(url)` then `setData(json)` with no cleanup. The URL changes twice quickly. What can happen?'
		},
		[
			{ fr: 'La première réponse, plus lente, écrase la seconde', en: 'The first, slower response overwrites the second' },
			{ fr: 'React sérialise les réponses', en: 'React serialises the responses' },
			{ fr: 'La seconde requête est annulée par React', en: 'The second request is cancelled by React' },
			{ fr: 'Rien : `fetch` résout dans l’ordre', en: 'Nothing: `fetch` resolves in order' }
		],
		0,
		{
			fr: 'Une course se règle dans l’effet : ignorer la réponse périmée (drapeau de nettoyage) ou l’annuler (`AbortController`), React n’arbitre pas le réseau.',
			en: 'A race is settled inside the effect: ignore the stale response (a cleanup flag) or cancel it (`AbortController`), React does not referee the network.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant ajoute `window.addEventListener("resize", onResize)` dans un effet sans nettoyage, puis est démonté. Que reste-t-il ?',
			en: 'A component adds `window.addEventListener("resize", onResize)` in an effect with no cleanup, then unmounts. What is left?'
		},
		[
			{ fr: 'L’écouteur, qui garde la fermeture et fuit', en: 'The listener, which keeps the closure and leaks' },
			{ fr: 'Rien : React retire les écouteurs des composants démontés', en: 'Nothing: React removes unmounted components’ listeners' },
			{ fr: 'Une erreur au prochain resize', en: 'An error on the next resize' },
			{ fr: 'L’écouteur, mais seulement en production', en: 'The listener, but only in production' }
		],
		0,
		{
			fr: 'React ne connaît pas les écouteurs du DOM : seul le nettoyage de l’effet les retire, sinon chaque montage en ajoute un de plus.',
			en: 'React does not know about DOM listeners: only the effect’s cleanup removes them, otherwise every mount adds one more.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet vide `[]` appelle un setter avec la même valeur que l’état courant. Combien de rendus supplémentaires ?',
			en: 'An effect with `[]` calls a setter with the same value as the current state. How many extra renders?'
		},
		[
			{ fr: 'Aucun : la valeur identique provoque un bail-out', en: 'None: the identical value bails out' },
			{ fr: 'Un, puis un autre sans fin', en: 'One, then another endlessly' },
			{ fr: 'Un seul', en: 'Exactly one' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: '`Object.is` reconnaît la valeur déjà en place : React planifie la mise à jour, la compare et sort sans re-rendre, ce qui coupe la boucle évidente.',
			en: '`Object.is` recognises the value already in place: React schedules the update, compares it and bails out without re-rendering, which cuts the obvious loop.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet dépend d’une fonction reçue en prop, redéfinie par le parent à chaque rendu. Quel est le symptôme ?',
			en: 'An effect depends on a function received as a prop, redefined by the parent on every render. What is the symptom?'
		},
		[
			{ fr: 'L’effet s’exécute à chaque rendu du parent', en: 'The effect runs on every parent render' },
			{ fr: 'L’effet ne s’exécute jamais', en: 'The effect never runs' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'L’effet s’exécute une seule fois', en: 'The effect runs once' }
		],
		0,
		{
			fr: 'Une lambda est un nouvel objet à chaque rendu : la dépendance bouge, l’effet repart, et le parent doit stabiliser la fonction ou exposer un setter.',
			en: 'A lambda is a new object on every render: the dependency moves, the effect re-runs, and the parent must stabilise the function or expose a setter.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Pourquoi une mise à jour d’état faite dans un effet ne provoque-t-elle pas un rendu pendant l’effet lui-même ?',
			en: 'Why does a state update made in an effect not cause a render during the effect itself?'
		},
		[
			{ fr: 'Parce que React planifie le rendu et l’exécute après le lot d’effets', en: 'Because React schedules the render and runs it after the batch of effects' },
			{ fr: 'Parce que les setters sont ignorés dans les effets', en: 'Because setters are ignored inside effects' },
			{ fr: 'Parce que l’effet est asynchrone', en: 'Because the effect is asynchronous' },
			{ fr: 'Parce que le state est gelé pendant l’effet', en: 'Because state is frozen during the effect' }
		],
		0,
		{
			fr: 'Un effet s’exécute après le commit, hors du rendu : la mise à jour y est asynchrone, et React regroupe celles de tout le lot d’effets avant de re-rendre.',
			en: 'An effect runs after the commit, outside rendering: the update is asynchronous there, and React groups every effect’s update before re-rendering.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet dépend de `[items, items.length]` et pose `setItems([...items])` à chaque exécution. Que fait React ?',
			en: 'An effect depends on `[items, items.length]` and sets `setItems([...items])` each time it runs. What does React do?'
		},
		[
			{ fr: 'Une boucle : chaque exécution produit un tableau neuf et un nouveau rendu', en: 'A loop: every run produces a fresh array and a new render' },
			{ fr: 'Il s’arrête après un rendu grâce au bail-out', en: 'It stops after one render thanks to the bailout' },
			{ fr: 'Il lève une erreur de dépendance', en: 'It throws a dependency error' },
			{ fr: 'Il ignore la dépendance `items`', en: 'It ignores the `items` dependency' }
		],
		0,
		{
			fr: 'Le bail-out compare les références, et `[...items]` en crée une neuve : la dépendance change, l’effet se rejoue, et React finit par « Maximum update depth exceeded ».',
			en: 'The bailout compares references, and `[...items]` makes a new one: the dependency changes, the effect re-runs, and React ends on “Maximum update depth exceeded”.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet `[]` lit `props.label` pour un abonnement. Le parent change `label`. Que doit faire le composant ?',
			en: 'An effect with `[]` reads `props.label` for a subscription. The parent changes `label`. What must the component do?'
		},
		[
			{ fr: 'Ajouter `label` aux dépendances, ou lire une ref tenue à jour', en: 'Add `label` to the dependencies, or read a ref kept up to date' },
			{ fr: 'Rien : la fermeture est rouverte au rendu', en: 'Nothing: the closure is reopened on render' },
			{ fr: 'Appeler `setLabel`', en: 'Call `setLabel`' },
			{ fr: 'Passer `label` en `key`', en: 'Pass `label` as `key`' }
		],
		0,
		{
			fr: 'Un abonnement créé une fois avec l’ancien `label` reste sur l’ancien : soit la dépendance refait l’abonnement, soit une ref porte la valeur courante.',
			en: 'A subscription created once with the old `label` stays on the old one: either the dependency rebuilds it, or a ref carries the current value.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un nettoyage d’effet s’exécute-t-il avant chaque rendu du composant ?',
			en: 'Does an effect cleanup run before each render of the component?'
		},
		[
			{ fr: 'Non : seulement avant la prochaine exécution de cet effet, et au démontage', en: 'No: only before that effect’s next run, and on unmount' },
			{ fr: 'Oui, à chaque rendu', en: 'Yes, on every render' },
			{ fr: 'Oui, à chaque changement de props', en: 'Yes, on every prop change' },
			{ fr: 'Seulement si l’effet renvoie une promesse', en: 'Only if the effect returns a promise' }
		],
		0,
		{
			fr: 'Un rendu sans changement de dépendance ne relance pas l’effet, donc ne nettoie rien : le nettoyage est lié à l’exécution, pas au rendu.',
			en: 'A render with no dependency change neither replays the effect nor cleans anything: cleanup is tied to execution, not to rendering.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet `[]` lance une requête, puis fait `setData` après un `await`, alors que le composant est démonté. Que fait React 19 ?',
			en: 'An effect with `[]` starts a request, then calls `setData` after an `await`, while the component is unmounted. What does React 19 do?'
		},
		[
			{ fr: 'Il ignore la mise à jour, sans avertir', en: 'It ignores the update, without warning' },
			{ fr: 'Il avertit d’une fuite mémoire', en: 'It warns about a memory leak' },
			{ fr: 'Il remonte le composant pour l’appliquer', en: 'It remounts the component to apply it' },
			{ fr: 'Il lève dans la promesse', en: 'It throws inside the promise' }
		],
		0,
		{
			fr: 'La mise à jour n’a plus d’emplacement : elle est perdue silencieusement, et le nettoyage (drapeau ou `AbortController`) reste la seule façon d’éviter le travail inutile.',
			en: 'The update has no slot left: it is lost silently, and cleanup (a flag or `AbortController`) remains the only way to avoid the wasted work.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pour une requête annulable dans un effet, `AbortController` ou drapeau `cancelled` : quelle différence majeure ?',
			en: 'For a cancellable request inside an effect, `AbortController` or a `cancelled` flag: what is the major difference?'
		},
		[
			{ fr: '`AbortController` coupe la requête, le drapeau ignore seulement son résultat', en: '`AbortController` cuts the request, the flag only ignores its result' },
			{ fr: 'Le drapeau coupe la requête, `AbortController` ignore le résultat', en: 'The flag cuts the request, `AbortController` ignores the result' },
			{ fr: 'Les deux coupent la requête', en: 'Both cut the request' },
			{ fr: '`AbortController` ne marche qu’avec `fetch` en GET', en: '`AbortController` only works with `fetch` in GET' }
		],
		0,
		{
			fr: 'Un drapeau empêche l’écriture mais laisse la requête et le parse aller au bout ; `AbortController` annule le transport, ce qui libère le réseau et la mémoire.',
			en: 'A flag prevents the write but lets the request and parse finish; `AbortController` cancels the transport, which frees the network and the memory.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet déclaré dans un hook personnalisé s’exécute dans quelle fibre ?',
			en: 'An effect declared inside a custom hook runs in which fiber?'
		},
		[
			{ fr: 'Celle du composant qui appelle le hook, à sa position d’appel', en: 'The calling component’s fiber, at its call position' },
			{ fr: 'Une fibre propre au hook', en: 'A fiber of its own' },
			{ fr: 'Celle du premier composant qui l’a importé', en: 'The fiber of the first component that imported it' },
			{ fr: 'Aucune : les hooks personnalisés n’ont pas d’effets', en: 'None: custom hooks have no effects' }
		],
		0,
		{
			fr: 'Un hook personnalisé n’a pas de fibre : ses hooks s’inscrivent dans le composant appelant, donc dans son ordre d’appels et son cycle de vie.',
			en: 'A custom hook has no fiber: its hooks register in the calling component, so in its call order and its lifecycle.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux effets dans un même composant, le premier pose un état, le second lit cet état. Que lit le second ?',
			en: 'Two effects in one component, the first sets state, the second reads it. What does the second read?'
		},
		[
			{ fr: 'La valeur du rendu en cours, pas celle que le premier vient de poser', en: 'The current render’s value, not the one the first just set' },
			{ fr: 'La valeur posée par le premier', en: 'The value the first just set' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: 'Une erreur : deux effets ne partagent pas l’état', en: 'An error: two effects do not share state' }
		],
		0,
		{
			fr: 'Les effets d’un commit capturent tous le même rendu : la mise à jour du premier n’existe qu’au rendu suivant, donc le second voit l’ancienne valeur.',
			en: 'All effects of a commit capture the same render: the first one’s update only exists on the next render, so the second sees the old value.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet écrit dans un état la longueur d’un tableau reçu en prop, et dépend de `[items, length]`. Quel est le piège ?',
			en: 'An effect writes the length of a prop array into state, and depends on `[items, length]`. What is the trap?'
		},
		[
			{ fr: 'La dépendance du state écrit recrée un cycle : la longueur doit être dérivée, pas stockée', en: 'Depending on the state it writes creates a cycle: the length must be derived, not stored' },
			{ fr: 'Aucun : `length` est un nombre', en: 'None: `length` is a number' },
			{ fr: 'React lève sur un tableau en dépendance', en: 'React throws on an array dependency' },
			{ fr: 'Il faut `useLayoutEffect` à la place', en: 'It must use `useLayoutEffect` instead' }
		],
		0,
		{
			fr: 'Un état qui peut être calculé pendant le rendu ne doit pas passer par un effet : le cycle disparaît quand la valeur est dérivée de `items`.',
			en: 'State that can be computed during rendering must not go through an effect: the cycle disappears when the value is derived from `items`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `useEffect` dépend de `[]` et de `props.onChange`. Quel est l’effet du changement de `onChange` ?',
			en: 'A `useEffect` depends on `[]` and on `props.onChange`. What does changing `onChange` do?'
		},
		[
			{ fr: 'Rien : `onChange` n’est pas dans le tableau, l’effet garde l’ancienne fonction', en: 'Nothing: `onChange` is not in the array, the effect keeps the old function' },
			{ fr: 'L’effet se rejoue', en: 'The effect re-runs' },
			{ fr: 'React avertit d’une dépendance manquante et relance', en: 'React warns about a missing dependency and replays' },
			{ fr: 'L’effet lit la nouvelle fonction par magie', en: 'The effect reads the new function by magic' }
		],
		0,
		{
			fr: 'Le tableau est la seule liste de vérité : ce qui n’y est pas n’existe pas pour la comparaison, et la fermeture garde l’ancienne prop.',
			en: 'The array is the only source of truth: what is not there does not exist for the comparison, and the closure keeps the old prop.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet `[]` s’abonne à un store externe avec `store.subscribe` et stocke la valeur dans un état. Pourquoi `useSyncExternalStore` est-il préféré ?',
			en: 'An effect with `[]` subscribes to an external store with `store.subscribe` and stores the value in state. Why is `useSyncExternalStore` preferred?'
		},
		[
			{ fr: 'Il lit la valeur de façon cohérente avec le rendu, sans déchirer l’interface', en: 'It reads the value consistently with the render, without tearing the interface' },
			{ fr: 'Il est plus rapide à écrire', en: 'It is faster to write' },
			{ fr: 'Il remplace `useEffect` pour tous les abonnements', en: 'It replaces `useEffect` for every subscription' },
			{ fr: 'Il ne se re-rend jamais', en: 'It never re-renders' }
		],
		0,
		{
			fr: 'Un abonnement manuel pose la valeur après coup, ce qui peut afficher deux versions du store dans un même arbre : `useSyncExternalStore` lit la source au bon moment pour chaque rendu.',
			en: 'A manual subscription applies the value afterwards, which can show two store versions in one tree: `useSyncExternalStore` reads the source at the right moment for each render.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet `[]` et un effet `[id]` sont déclarés dans cet ordre. Au second rendu, `id` change. Quel ordre d’exécution ?',
			en: 'An effect with `[]` and an effect with `[id]` are declared in that order. On the second render, `id` changes. What is the order?'
		},
		[
			{ fr: 'Seul le second s’exécute', en: 'Only the second runs' },
			{ fr: 'Les deux, dans l’ordre de déclaration', en: 'Both, in declaration order' },
			{ fr: 'Les deux, l’effet à dépendances d’abord', en: 'Both, the dependency effect first' },
			{ fr: 'Aucun : React saute les commits suivants', en: 'None: React skips the following commits' }
		],
		0,
		{
			fr: 'Chaque effet a son propre tableau : celui qui ne change pas est sauté, les autres s’exécutent dans l’ordre de déclaration du rendu concerné.',
			en: 'Each effect has its own array: the one that does not change is skipped, the others run in declaration order for that render.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi un effet qui mesure un élément doit-il parfois être un `useLayoutEffect` ?',
			en: 'Why must an effect that measures an element sometimes be a `useLayoutEffect`?'
		},
		[
			{ fr: 'Parce qu’il s’exécute avant la peinture, donc la correction ne clignote pas', en: 'Because it runs before paint, so the correction does not flash' },
			{ fr: 'Parce qu’il est plus rapide', en: 'Because it is faster' },
			{ fr: 'Parce qu’il fonctionne aussi sur le serveur', en: 'Because it also works on the server' },
			{ fr: 'Parce qu’il évite un rendu supplémentaire dans tous les cas', en: 'Because it avoids an extra render in every case' }
		],
		0,
		{
			fr: 'Mesurer puis repositionner dans un `useEffect` se voit : le navigateur a déjà peint l’état faux avant l’effet, alors que `useLayoutEffect` corrige avant le repaint.',
			en: 'Measuring then repositioning in a `useEffect` is visible: the browser already painted the wrong state before the effect, while `useLayoutEffect` corrects before repaint.'
		}
	)
];
