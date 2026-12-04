import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que renvoie `useRef(0)` ?',
			en: 'What does `useRef(0)` return?'
		},
		[
			{ fr: 'Un objet `{ current: 0 }`, stable entre les rendus', en: 'A `{ current: 0 }` object, stable across renders' },
			{ fr: 'Le nombre `0`', en: 'The number `0`' },
			{ fr: 'Une fonction qui lit `0`', en: 'A function reading `0`' },
			{ fr: 'Un nouvel objet à chaque rendu', en: 'A new object on every render' }
		],
		0,
		{
			fr: 'La ref est une boîte : le même objet revient à chaque rendu, seule sa propriété `current` change.',
			en: 'The ref is a box: the same object comes back on every render, only its `current` property changes.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`ref.current = value` dans un gestionnaire déclenche-t-il un rendu ?',
			en: 'Does `ref.current = value` in a handler trigger a render?'
		},
		['Non', 'Oui', 'Seulement en `StrictMode`', 'Seulement si la valeur change'],
		0,
		{
			fr: 'Une ref ne participe pas au rendu : l’écrire change une valeur en mémoire, pas l’écran, et React n’en est pas informé.',
			en: 'A ref takes no part in rendering: writing it changes a value in memory, not the screen, and React is not told.'
		}
	),
	q(
		'facile',
		{
			fr: '`<div ref={ref} />` : que vaut `ref.current` avant le montage ?',
			en: '`<div ref={ref} />`: what is `ref.current` before mount?'
		},
		['`null`', '`undefined`', 'Le nœud div', 'Un objet vide'],
		0,
		{
			fr: 'La ref est remplie au commit, quand le nœud existe : avant, elle vaut `null`, et c’est pour cela qu’on la lit dans un effet.',
			en: 'The ref is filled at commit time, when the node exists: before, it is `null`, which is why it is read in an effect.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`createRef()` appelé dans le corps d’un composant fonction : quel est le problème ?',
			en: '`createRef()` called in a function component’s body: what is the problem?'
		},
		[
			{ fr: 'Un nouvel objet ref à chaque rendu : la ref ne survit pas', en: 'A new ref object on every render: the ref does not survive' },
			{ fr: 'Aucun, c’est équivalent à `useRef`', en: 'None, it is equivalent to `useRef`' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'Le nœud n’est jamais attaché', en: 'The node is never attached' }
		],
		0,
		{
			fr: '`createRef` est l’API des classes, où elle est appelée une fois dans le constructeur : dans un rendu, elle recrée la boîte et perd le nœud.',
			en: '`createRef` is the class API, called once in the constructor: in a render it recreates the box and loses the node.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une ref d’objet est-elle stable entre les rendus ?',
			en: 'Is an object ref stable across renders?'
		},
		[
			{ fr: 'Oui : `ref` est le même objet, `ref.current` peut changer', en: 'Yes: `ref` is the same object, `ref.current` may change' },
			{ fr: 'Non : un nouvel objet à chaque rendu', en: 'No: a new object on every render' },
			{ fr: 'Oui, sauf après un remount', en: 'Yes, except after a remount' },
			{ fr: 'Cela dépend du type de nœud', en: 'It depends on the node type' }
		],
		0,
		{
			fr: 'C’est la stabilité de la boîte qui rend `useRef` utile pour garder une valeur : le conteneur ne bouge pas, le contenu suit le code.',
			en: 'The box’s stability is what makes `useRef` useful to keep a value: the container does not move, the content follows the code.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useImperativeHandle(ref, () => ({ focus }), [])` sert à quoi ?',
			en: 'What is `useImperativeHandle(ref, () => ({ focus }), [])` for?'
		},
		[
			{ fr: 'À choisir ce que la ref du composant expose au parent', en: 'To choose what the component’s ref exposes to the parent' },
			{ fr: 'À forcer le focus du composant', en: 'To force the component’s focus' },
			{ fr: 'À créer une ref interne', en: 'To create an internal ref' },
			{ fr: 'À remplacer `useRef`', en: 'To replace `useRef`' }
		],
		0,
		{
			fr: 'La ref d’un composant pointe normalement sur son nœud ou son instance : `useImperativeHandle` remplace cette valeur par l’API que le composant accepte d’exposer.',
			en: 'A component’s ref normally points at its node or instance: `useImperativeHandle` replaces that value with the API the component agrees to expose.'
		}
	),
	q(
		'moyen',
		{
			fr: 'En React 19, un composant fonction peut-il recevoir `ref` sans `forwardRef` ?',
			en: 'In React 19, can a function component receive `ref` without `forwardRef`?'
		},
		[
			{ fr: 'Oui : `ref` est une prop comme une autre', en: 'Yes: `ref` is a prop like any other' },
			{ fr: 'Non : `forwardRef` reste obligatoire', en: 'No: `forwardRef` stays mandatory' },
			{ fr: 'Oui, mais seulement pour les nœuds DOM', en: 'Yes, but only for DOM nodes' },
			{ fr: 'Non : il faut `useImperativeHandle`', en: 'No: `useImperativeHandle` is required' }
		],
		0,
		{
			fr: 'React 19 passe `ref` dans les props d’un composant fonction, ce qui rend `forwardRef` inutile pour le transmettre à un nœud.',
			en: 'React 19 passes `ref` in a function component’s props, which makes `forwardRef` unnecessary to forward it to a node.'
		}
	),
	q(
		'moyen',
		{
			fr: '`<div ref={(node) => { /* … */ }} />` avec une fonction recréée à chaque rendu : que se passe-t-il ?',
			en: '`<div ref={(node) => { /* … */ }} />` with a function recreated on every render: what happens?'
		},
		[
			{ fr: 'Le nœud est détaché puis rattaché à chaque rendu', en: 'The node is detached then reattached on every render' },
			{ fr: 'Rien, React garde la première fonction', en: 'Nothing, React keeps the first function' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La ref n’est jamais appelée', en: 'The ref is never called' }
		],
		0,
		{
			fr: 'Une ref de rappel est identifiée par sa fonction : une nouvelle fonction est une nouvelle ref, donc un détachement puis un rattachement.',
			en: 'A callback ref is identified by its function: a new function is a new ref, hence a detach then a reattach.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Comment garder la ref de chaque élément d’une liste ?',
			en: 'How do you keep the ref of each element in a list?'
		},
		[
			{ fr: 'Un objet ou une `Map` de refs, rempli par une ref de rappel', en: 'An object or `Map` of refs, filled by a callback ref' },
			{ fr: 'Une seule ref réutilisée', en: 'A single reused ref' },
			{ fr: 'Un `useRef` par élément dans une boucle', en: 'One `useRef` per item in a loop' },
			{ fr: 'Une ref dans les props de chaque élément', en: 'A ref in each item’s props' }
		],
		0,
		{
			fr: 'Les hooks ne s’appellent pas dans une boucle : une `Map` dans une seule ref, et une ref de rappel qui range chaque nœud par identifiant.',
			en: 'Hooks are not called in a loop: a `Map` inside one ref, and a callback ref storing each node by identifier.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Dans un `useLayoutEffect`, que vaut `ref.current` du nœud rendu par le composant ?',
			en: 'Inside a `useLayoutEffect`, what is the rendered node’s `ref.current`?'
		},
		[
			{ fr: 'Le nœud : il est attaché avant les effets de layout', en: 'The node: it is attached before layout effects' },
			{ fr: '`null` : il faut attendre `useEffect`', en: '`null`: you must wait for `useEffect`' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: 'Cela dépend du navigateur', en: 'It depends on the browser' }
		],
		0,
		{
			fr: 'Les refs sont posées pendant le commit, avant les effets de layout : `useLayoutEffect` est justement l’endroit pour mesurer un nœud.',
			en: 'Refs are attached during the commit, before layout effects: `useLayoutEffect` is exactly the place to measure a node.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une ref qui garde la dernière valeur d’une prop pour un `setInterval` : pourquoi est-ce le bon outil ?',
			en: 'A ref keeping the latest value of a prop for a `setInterval`: why is it the right tool?'
		},
		[
			{ fr: 'Parce que la mettre à jour ne relance pas l’intervalle', en: 'Because updating it does not restart the interval' },
			{ fr: 'Parce que les refs sont plus rapides que l’état', en: 'Because refs are faster than state' },
			{ fr: 'Parce que les props sont interdites dans un timer', en: 'Because props are forbidden in a timer' },
			{ fr: 'Parce qu’une ref déclenche un rendu', en: 'Because a ref triggers a render' }
		],
		0,
		{
			fr: 'La boîte est stable, donc l’intervalle peut être créé une fois et lire la valeur courante à chaque tick, sans dépendance qui le recrée.',
			en: 'The box is stable, so the interval can be created once and read the current value on each tick, with no dependency recreating it.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Écrire `ref.current = value` dans le corps du rendu est-il correct ?',
			en: 'Is writing `ref.current = value` in the render body correct?'
		},
		[
			{ fr: 'Non : le rendu doit rester pur, l’écriture va dans un effet', en: 'No: rendering must stay pure, the write belongs in an effect' },
			{ fr: 'Oui, c’est la façon de garder la dernière valeur', en: 'Yes, that is how the latest value is kept' },
			{ fr: 'Oui, sauf en `StrictMode`', en: 'Yes, except under `StrictMode`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un rendu peut être jeté ou rejoué : y écrire une ref laisse une trace d’un rendu qui n’a jamais été affiché, d’où l’écriture en effet ou en gestionnaire.',
			en: 'A render can be thrown away or replayed: writing a ref there leaves the trace of a render never shown, hence writing in an effect or handler.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une ref de rappel sans fonction de nettoyage est appelée avec quoi au démontage ?',
			en: 'What is a callback ref without a cleanup function called with on unmount?'
		},
		['`null`', '`undefined`', 'Le nœud une dernière fois', 'Elle n’est pas appelée'],
		0,
		{
			fr: 'Historiquement la ref reçoit `null` pour détacher ; React 19 accepte aussi une fonction de nettoyage, qui remplace alors cet appel.',
			en: 'Historically the ref receives `null` to detach; React 19 also accepts a cleanup function, which then replaces that call.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `<input ref={ref}>` est démonté. Que vaut `ref.current` ensuite ?',
			en: 'An `<input ref={ref}>` is unmounted. What is `ref.current` afterwards?'
		},
		['`null`', 'Le dernier nœud', '`undefined`', 'Cela lève'],
		0,
		{
			fr: 'Le nœud quitte le DOM : React détache la ref en la remettant à `null`, ce qui évite de garder un nœud mort en mémoire.',
			en: 'The node leaves the DOM: React detaches the ref by resetting it to `null`, which avoids keeping a dead node in memory.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Peut-on utiliser `useRef` pour stocker la valeur d’un champ non contrôlé ?',
			en: 'Can `useRef` store the value of an uncontrolled field?'
		},
		[
			{ fr: 'Oui, mais la valeur vit dans le nœud : la ref sert à le joindre', en: 'Yes, but the value lives in the node: the ref is used to reach it' },
			{ fr: 'Non : il faut un état', en: 'No: state is required' },
			{ fr: 'Oui, et modifier la ref re-rend', en: 'Yes, and mutating the ref re-renders' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un champ non contrôlé garde sa valeur dans le DOM : la ref donne le nœud, et `ref.current.value` la lit sans passer par un rendu.',
			en: 'An uncontrolled field keeps its value in the DOM: the ref gives the node, and `ref.current.value` reads it without a render.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une ref attachée à un composant classe donne quoi ?',
			en: 'A ref attached to a class component gives what?'
		},
		[
			{ fr: 'L’instance du composant', en: 'The component instance' },
			{ fr: 'Son nœud DOM racine', en: 'Its root DOM node' },
			{ fr: 'Ses props', en: 'Its props' },
			{ fr: '`null`', en: '`null`' }
		],
		0,
		{
			fr: 'Une classe est une instance : la ref la reçoit. Un composant fonction n’a pas d’instance, d’où `useImperativeHandle` quand il faut exposer une API.',
			en: 'A class is an instance: the ref receives it. A function component has no instance, hence `useImperativeHandle` when an API must be exposed.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `ref` est passé à un nœud DOM (`<div ref={ref}>`). Retrouve-t-on `ref` dans `props` de l’élément ?',
			en: 'A `ref` is passed to a DOM node (`<div ref={ref}>`). Is `ref` found in the element’s `props`?'
		},
		[
			{ fr: 'Non : `createElement` l’extrait sur l’élément', en: 'No: `createElement` extracts it onto the element' },
			{ fr: 'Oui, dans `props.ref`', en: 'Yes, in `props.ref`' },
			{ fr: 'Oui, mais seulement en développement', en: 'Yes, but only in development' },
			{ fr: 'Cela dépend du type de nœud', en: 'It depends on the node type' }
		],
		0,
		{
			fr: 'Pour un nœud hôte, `ref` reste un attribut réservé ; pour un composant fonction en React 19, il arrive bien dans les props — deux cas différents.',
			en: 'For a host node, `ref` stays a reserved attribute; for a function component in React 19 it does arrive in props — two different cases.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une ref de rappel renvoie une fonction de nettoyage. Quand React l’appelle-t-il ?',
			en: 'A callback ref returns a cleanup function. When does React call it?'
		},
		[
			{ fr: 'Au détachement du nœud, au lieu de rappeler la ref avec `null`', en: 'When the node detaches, instead of calling the ref with `null`' },
			{ fr: 'Après chaque rendu, comme un effet', en: 'After every render, like an effect' },
			{ fr: 'Jamais', en: 'Never' },
			{ fr: 'Au prochain montage seulement', en: 'On the next mount only' }
		],
		0,
		{
			fr: 'La fonction de nettoyage remplace le `null` historique : elle court quand le nœud change ou disparaît, et peut ainsi défaire un abonnement posé sur ce nœud.',
			en: 'The cleanup function replaces the historical `null`: it runs when the node changes or disappears, and can undo a subscription set up on that node.'
		}
	),
	q(
		'difficile',
		{
			fr: 'En `StrictMode`, une ref de rappel sur un nœud est appelée comment au montage ?',
			en: 'Under `StrictMode`, how is a node’s callback ref called on mount?'
		},
		[
			{ fr: 'Attachée, détachée, rattachée', en: 'Attached, detached, reattached' },
			{ fr: 'Une seule fois', en: 'Once' },
			{ fr: 'Jamais', en: 'Never' },
			{ fr: 'Deux fois attachée sans détachement', en: 'Twice attached without detaching' }
		],
		0,
		{
			fr: '`StrictMode` rejoue montage et démontage en développement pour révéler un nettoyage manquant : une ref de rappel doit supporter d’être détachée puis rattachée.',
			en: '`StrictMode` replays mount and unmount in development to reveal a missing cleanup: a callback ref must tolerate being detached then reattached.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useImperativeHandle(ref, () => ({ open }), [])` alors que `open` dépend d’une prop : quel est le problème ?',
			en: '`useImperativeHandle(ref, () => ({ open }), [])` while `open` depends on a prop: what is the problem?'
		},
		[
			{ fr: 'La ref expose une fonction qui ferme sur l’ancienne prop', en: 'The ref exposes a function closing over the old prop' },
			{ fr: 'La ref n’est jamais remplie', en: 'The ref is never filled' },
			{ fr: 'React lève sur une dépendance manquante', en: 'React throws on a missing dependency' },
			{ fr: 'Le parent ne peut plus appeler `open`', en: 'The parent can no longer call `open`' }
		],
		0,
		{
			fr: 'Les dépendances du handle décident de l’objet exposé : `[]` fige la première version, et l’appelant garde une API qui lit des props périmées.',
			en: 'The handle’s dependencies decide the exposed object: `[]` freezes the first version, and the caller keeps an API reading stale props.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant rend `ref={attach}` avec `attach` créé par `useCallback(…, [])` : quel bénéfice ?',
			en: 'A component renders `ref={attach}` with `attach` created by `useCallback(…, [])`: what is the benefit?'
		},
		[
			{ fr: 'Le nœud n’est pas détaché et rattaché à chaque rendu', en: 'The node is not detached and reattached on every render' },
			{ fr: 'La ref est appelée plus tôt', en: 'The ref is called earlier' },
			{ fr: 'Le nœud est mémoïsé', en: 'The node is memoised' },
			{ fr: 'Aucun : React compare les refs en profondeur', en: 'None: React compares refs deeply' }
		],
		0,
		{
			fr: 'La stabilité de la fonction est la stabilité de la ref : une ref stable n’est pas démontée quand le composant re-rend.',
			en: 'The function’s stability is the ref’s stability: a stable ref is not detached when the component re-renders.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant change de `key` et remonte. Que devient la ref objet qui visait son nœud ?',
			en: 'A component changes `key` and remounts. What becomes of the object ref pointing at its node?'
		},
		[
			{ fr: 'Elle est détachée, puis rattachée au nouveau nœud', en: 'It is detached, then attached to the new node' },
			{ fr: 'Elle garde l’ancien nœud', en: 'It keeps the old node' },
			{ fr: 'Elle est recréée', en: 'It is recreated' },
			{ fr: 'Elle reste `null`', en: 'It stays `null`' }
		],
		0,
		{
			fr: 'Un remount détruit puis recrée le nœud : la ref suit, avec un passage par `null` ou par la fonction de nettoyage selon sa forme.',
			en: 'A remount destroys then recreates the node: the ref follows, with a `null` or a cleanup call depending on its shape.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `findDOMNode` a-t-il disparu en React 19 ?',
			en: 'Why did `findDOMNode` disappear in React 19?'
		},
		[
			{ fr: 'Parce qu’une ref donne le nœud sans casser l’abstraction du composant', en: 'Because a ref gives the node without breaking the component’s abstraction' },
			{ fr: 'Parce qu’il était trop lent', en: 'Because it was too slow' },
			{ fr: 'Parce que les classes n’existent plus', en: 'Because classes no longer exist' },
			{ fr: 'Parce que le DOM n’existe plus', en: 'Because the DOM no longer exists' }
		],
		0,
		{
			fr: '`findDOMNode` fouillait l’implémentation d’un composant : la ref explicite dit quel nœud est exposé, ce qui survit aux fragments et aux composants fonction.',
			en: '`findDOMNode` reached into a component’s implementation: an explicit ref says which node is exposed, which survives fragments and function components.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Les refs sont-elles attachées pendant un rendu serveur ?',
			en: 'Are refs attached during a server render?'
		},
		[
			{ fr: 'Non : il n’y a pas de nœud DOM, elles restent vides', en: 'No: there is no DOM node, they stay empty' },
			{ fr: 'Oui, avec un nœud factice', en: 'Yes, with a fake node' },
			{ fr: 'Oui, puis détachées à l’hydratation', en: 'Yes, then detached on hydration' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un rendu serveur sérialise du HTML : aucun nœud n’existe, donc `ref.current` reste `null`, et un code qui s’y attend doit supporter le cas serveur.',
			en: 'A server render serialises HTML: no node exists, so `ref.current` stays `null`, and code relying on it must handle the server case.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une ref de rappel inline sur un nœud coûteux (iframe, éditeur) : quel est l’effet du détachement à chaque rendu ?',
			en: 'An inline callback ref on a costly node (iframe, editor): what is the effect of detaching on every render?'
		},
		[
			{ fr: 'L’initialisation du nœud est refaite à chaque rendu', en: 'The node’s setup is redone on every render' },
			{ fr: 'Rien : le nœud n’est pas recréé', en: 'Nothing: the node is not recreated' },
			{ fr: 'Le nœud est remplacé par un clone', en: 'The node is replaced by a clone' },
			{ fr: 'Cela lève au-delà de trois rendus', en: 'It throws beyond three renders' }
		],
		0,
		{
			fr: 'Le nœud DOM survit, mais la ref est détachée puis rattachée : un abonnement ou une initialisation piloté par la ref repart à chaque rendu.',
			en: 'The DOM node survives, but the ref detaches then reattaches: a subscription or setup driven by the ref starts over on every render.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux composants partagent le même objet ref et le passent à leurs nœuds. Que vaut `ref.current` ?',
			en: 'Two components share the same ref object and pass it to their nodes. What is `ref.current`?'
		},
		[
			{ fr: 'Le dernier nœud attaché : la ref n’a qu’une place', en: 'The last attached node: the ref has one slot' },
			{ fr: 'Un tableau des deux nœuds', en: 'An array of both nodes' },
			{ fr: '`null`', en: '`null`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Une ref objet porte une valeur : deux nœuds qui l’utilisent se remplacent, d’où les refs de rappel ou une `Map` quand il en faut plusieurs.',
			en: 'An object ref carries one value: two nodes using it overwrite each other, hence callback refs or a `Map` when several are needed.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un nœud est mesuré dans `useEffect` : pourquoi une correction peut-elle clignoter ?',
			en: 'A node is measured in `useEffect`: why can a correction flicker?'
		},
		[
			{ fr: 'Parce que le navigateur a peint avant l’effet : la correction arrive trop tard', en: 'Because the browser painted before the effect: the correction arrives too late' },
			{ fr: 'Parce que `ref.current` est `null` dans `useEffect`', en: 'Because `ref.current` is `null` inside `useEffect`' },
			{ fr: 'Parce que la mesure est asynchrone', en: 'Because measurement is asynchronous' },
			{ fr: 'Parce que le nœud est recréé par l’effet', en: 'Because the effect recreates the node' }
		],
		0,
		{
			fr: '`useEffect` court après la peinture : l’état faux est visible un instant, alors qu’un `useLayoutEffect` mesure et corrige avant le repaint.',
			en: '`useEffect` runs after paint: the wrong state is visible for an instant, whereas `useLayoutEffect` measures and corrects before repaint.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une ref visant un nœud est lue pendant le rendu (`ref.current.value.length`) pour décider de l’affichage. Quel est le piège ?',
			en: 'A node ref is read during render (`ref.current.value.length`) to decide the display. What is the trap?'
		},
		[
			{ fr: 'La ref n’est pas une dépendance : la valeur peut être périmée au rendu', en: 'The ref is not a dependency: the value may be stale at render time' },
			{ fr: 'La ref est `null` pendant le premier rendu seulement', en: 'The ref is `null` only during the first render' },
			{ fr: 'React lève sur toute lecture de ref', en: 'React throws on any ref read' },
			{ fr: 'Cela force un remount', en: 'It forces a remount' }
		],
		0,
		{
			fr: 'Lire une ref pendant le rendu sort du modèle de données de React : changer le DOM ne planifie aucun rendu, donc l’affichage peut ne pas suivre.',
			en: 'Reading a ref during render steps out of React’s data model: changing the DOM schedules no render, so the display may not follow.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Vous passez une `ref` à un composant tiers qui ne la lit pas. Que fait React 19 ?',
			en: 'You pass a `ref` to a third-party component that does not read it. What does React 19 do?'
		},
		[
			{ fr: 'Rien : la ref reste vide, sans avertissement', en: 'Nothing: the ref stays empty, with no warning' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il attache la ref au nœud racine du composant', en: 'It attaches the ref to the component’s root node' },
			{ fr: 'Il transforme la ref en prop et l’ignore', en: 'It turns the ref into a prop and ignores it' }
		],
		0,
		{
			fr: 'Une ref n’est remplie que si quelqu’un la pose sur un nœud : un composant qui l’ignore laisse la ref à `null`, et c’est au code de vérifier.',
			en: 'A ref is only filled when someone puts it on a node: a component ignoring it leaves the ref `null`, and the code must check.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useImperativeHandle(ref, () => ({ open }))` sans tableau de dépendances : quel est l’effet ?',
			en: '`useImperativeHandle(ref, () => ({ open }))` with no dependency array: what is the effect?'
		},
		[
			{ fr: 'L’objet exposé est recréé à chaque rendu du composant', en: 'The exposed object is recreated on every render of the component' },
			{ fr: 'Le handle n’est jamais exposé', en: 'The handle is never exposed' },
			{ fr: 'Le parent garde toujours le premier handle', en: 'The parent always keeps the first handle' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Sans tableau, le handle est réinstallé à chaque rendu : le parent qui a lu `ref.current` une fois garde un objet périmé, et une dépendance explicite est la règle.',
			en: 'Without an array the handle is reinstalled on every render: a parent that read `ref.current` once keeps a stale object, and an explicit dependency is the rule.'
		}
	)
];
