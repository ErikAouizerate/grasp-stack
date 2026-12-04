import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un gestionnaire ajouté une fois au montage appelle `setCount(count + 1)` à chaque clic. Que vaut `count` après trois clics ?',
			en: 'A handler added once on mount calls `setCount(count + 1)` on each click. What is `count` after three clicks?'
		},
		['1', '3', '0', 'Cela lève'],
		0,
		{
			fr: 'Le gestionnaire garde la fermeture du montage : `count` y reste `0`, donc chaque clic redemande `1` — la forme `setCount((n) => n + 1)` corrige.',
			en: 'The handler keeps the mount closure: `count` stays `0` there, so each click asks for `1` again — `setCount((n) => n + 1)` fixes it.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un effet pose `setItems([...items])` et dépend de `items`. Que se passe-t-il ?',
			en: 'An effect sets `setItems([...items])` and depends on `items`. What happens?'
		},
		[
			{ fr: 'Une boucle : chaque rendu produit un tableau neuf', en: 'A loop: every render produces a fresh array' },
			{ fr: 'L’effet s’arrête après un rendu grâce au bail-out', en: 'The effect stops after one render thanks to the bailout' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Rien : les tableaux sont comparés par contenu', en: 'Nothing: arrays are compared by content' }
		],
		0,
		{
			fr: '`[...items]` crée une nouvelle référence : la dépendance change, l’effet se rejoue, et React finit par « Maximum update depth exceeded ».',
			en: '`[...items]` creates a new reference: the dependency changes, the effect replays, and React ends on “Maximum update depth exceeded”.'
		}
	),
	q(
		'facile',
		{
			fr: 'Pourquoi un hook ne peut-il pas être appelé dans un `if` ?',
			en: 'Why can a hook not be called inside an `if`?'
		},
		[
			{ fr: 'Parce que React associe les hooks par position, pas par nom', en: 'Because React maps hooks by position, not by name' },
			{ fr: 'Parce que les hooks sont globaux', en: 'Because hooks are global' },
			{ fr: 'Parce que `if` change le type de retour', en: 'Because `if` changes the return type' },
			{ fr: 'Parce que React lève à la compilation', en: 'Because React throws at compile time' }
		],
		0,
		{
			fr: 'Le dispatcher avance dans une liste : un hook sauté ou ajouté décale tous les suivants, et React finit par lever « Rendered more hooks… ».',
			en: 'The dispatcher walks a list: a skipped or added hook shifts every following one, and React ends up throwing “Rendered more hooks…”.'
		}
	),
	q(
		'facile',
		{
			fr: '`Static.defaultProps` sur un composant fonction en React 19 : que se passe-t-il ?',
			en: '`Static.defaultProps` on a function component in React 19: what happens?'
		},
		[
			{ fr: 'Rien : `defaultProps` n’est plus lu, la prop reste `undefined`', en: 'Nothing: `defaultProps` is no longer read, the prop stays `undefined`' },
			{ fr: 'La prop prend la valeur par défaut', en: 'The prop takes the default value' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La valeur s’applique seulement en production', en: 'The value only applies in production' }
		],
		0,
		{
			fr: 'React 19 a retiré `defaultProps` pour les composants fonction : le défaut se met dans la destructuration (`{ size = "md" }`), car une prop explicite `undefined` l’active et `null` non.',
			en: 'React 19 removed `defaultProps` for function components: the default goes in destructuring (`{ size = "md" }`), where explicit `undefined` triggers it and `null` does not.'
		}
	),
	q(
		'moyen',
		{
			fr: 'En `StrictMode`, un effet avec `[]` s’exécute au montage : combien de fois, et pourquoi ?',
			en: 'Under `StrictMode`, an effect with `[]` runs on mount: how many times, and why?'
		},
		[
			{ fr: 'Deux fois, pour révéler un nettoyage manquant', en: 'Twice, to reveal a missing cleanup' },
			{ fr: 'Une fois, comme en production', en: 'Once, like in production' },
			{ fr: 'Trois fois, une par phase', en: 'Three times, one per phase' },
			{ fr: 'Zéro fois', en: 'Zero times' }
		],
		0,
		{
			fr: 'Le mode développement rejoue montage, nettoyage et montage : un abonnement sans nettoyage se retrouve alors en double, ce qui rend le bug visible.',
			en: 'Development mode replays mount, cleanup and mount: a subscription without cleanup ends up doubled, which makes the bug visible.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant écrit `props.user.name = "x"` dans son rendu. Que se passe-t-il en développement ?',
			en: 'A component writes `props.user.name = "x"` during render. What happens in development?'
		},
		[
			{ fr: 'Cela mute l’objet partagé : le parent et ses autres enfants le voient', en: 'It mutates the shared object: the parent and its other children see it' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La mutation est ignorée', en: 'The mutation is ignored' },
			{ fr: 'Elle ne dure qu’un rendu', en: 'It lasts one render' }
		],
		0,
		{
			fr: 'Les props ne sont pas des copies : muter un objet reçu touche la valeur du parent, et c’est le genre de bug qui survit parce qu’il « marche » au premier rendu.',
			en: 'Props are not copies: mutating a received object touches the parent’s value, the kind of bug that survives because it “works” on the first render.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste triable utilise `key={index}`. Après le tri, un état local (une case cochée) est-il sur le bon élément ?',
			en: 'A sortable list uses `key={index}`. After sorting, is local state (a checkbox) on the right item?'
		},
		[
			{ fr: 'Non : il reste à la position, le tri change seulement les props', en: 'No: it stays at the position, sorting only changes props' },
			{ fr: 'Oui : React déplace les composants', en: 'Yes: React moves the components' },
			{ fr: 'Oui, si le tri est stable', en: 'Yes, if the sort is stable' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Avec l’index, l’identité est la position : React garde l’état en place et réécrit les props, donc la case cochée se retrouve sur un autre élément.',
			en: 'With the index, identity is the position: React keeps state in place and rewrites props, so the checked box ends up on another item.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useState(fn)` où `fn` est une fonction : que stocke React ?',
			en: '`useState(fn)` where `fn` is a function: what does React store?'
		},
		[
			{ fr: 'Le résultat de `fn()`, appelé une fois comme initialiseur', en: 'The result of `fn()`, called once as an initialiser' },
			{ fr: 'La fonction elle-même', en: 'The function itself' },
			{ fr: '`undefined`', en: '`undefined`' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un argument fonction est toujours lu comme un initialiseur paresseux : pour stocker la fonction, il faut la renvoyer — `useState(() => fn)`.',
			en: 'A function argument is always read as a lazy initialiser: to store the function, return it — `useState(() => fn)`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un champ contrôlé passe `value={form.name}` et `onChange={handler}`. Le handler oublie d’appeler le setter. Que se passe-t-il ?',
			en: 'A controlled field passes `value={form.name}` and `onChange={handler}`. The handler forgets to call the setter. What happens?'
		},
		[
			{ fr: 'La frappe ne s’affiche pas : la valeur du state est réappliquée', en: 'The keystroke does not show: the state value is reapplied' },
			{ fr: 'Le champ devient non contrôlé', en: 'The field becomes uncontrolled' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La frappe s’affiche mais l’état ne suit pas', en: 'The keystroke shows but state does not follow' }
		],
		0,
		{
			fr: 'Un champ contrôlé affiche toujours la valeur du state : sans mise à jour, la frappe est annulée au rendu suivant, ce qui ressemble à un champ gelé.',
			en: 'A controlled field always displays the state value: without an update the keystroke is undone on the next render, which looks like a frozen field.'
		}
	),
	q(
		'moyen',
		{
			fr: '`<input type="number" onChange={e => setAmount(e.target.value)} />` : quel type a `amount` ?',
			en: '`<input type="number" onChange={e => setAmount(e.target.value)} />`: what type is `amount`?'
		},
		['Une chaîne', 'Un nombre', 'Un nombre ou `NaN`', 'Cela dépend du navigateur'],
		0,
		{
			fr: '`event.target.value` est toujours une chaîne, même pour un champ numérique : convertir en nombre demande `Number(value)` ou `valueAsNumber`.',
			en: '`event.target.value` is always a string, even for a numeric field: converting to a number needs `Number(value)` or `valueAsNumber`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un effet dépend d’une fonction reçue en prop, recréée par le parent. Quel est le symptôme ?',
			en: 'An effect depends on a function received as a prop, recreated by the parent. What is the symptom?'
		},
		[
			{ fr: 'L’effet se rejoue à chaque rendu du parent', en: 'The effect replays on every parent render' },
			{ fr: 'L’effet ne se rejoue jamais', en: 'The effect never replays' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La fonction est mémoïsée automatiquement', en: 'The function is memoised automatically' }
		],
		0,
		{
			fr: 'Une lambda est un nouvel objet à chaque rendu : la comparaison de dépendance échoue, et la fonction doit être stabilisée (`useCallback`) ou sortie de l’effet.',
			en: 'A lambda is a new object on every render: the dependency comparison fails, and the function must be stabilised (`useCallback`) or moved out of the effect.'
		}
	),
	q(
		'moyen',
		{
			fr: '`useEffect(async () => …)` : que dit React ?',
			en: '`useEffect(async () => …)`: what does React say?'
		},
		[
			{ fr: 'Il avertit : une fonction async renvoie une promesse, pas un nettoyage', en: 'It warns: an async function returns a promise, not a cleanup' },
			{ fr: 'Il attend la promesse', en: 'It awaits the promise' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore le retour sans rien dire', en: 'It ignores the return silently' }
		],
		0,
		{
			fr: 'La valeur de retour d’un effet est lue comme un nettoyage : une promesse ne l’est pas, donc la fonction async se déclare à l’intérieur.',
			en: 'An effect’s return value is read as cleanup: a promise is not one, so the async function is declared inside.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un contexte est créé dans le corps du composant qui le fournit. Que voient les consommateurs ?',
			en: 'A context is created in the body of the component providing it. What do consumers see?'
		},
		[
			{ fr: 'La valeur par défaut : le contexte change à chaque rendu', en: 'The default value: the context changes on every render' },
			{ fr: 'La valeur du fournisseur', en: 'The provider’s value' },
			{ fr: 'Cela lève', en: 'It throws' },
			{ fr: 'La dernière valeur, en retard d’un rendu', en: 'The last value, one render behind' }
		],
		0,
		{
			fr: 'Un consommateur retrouve son fournisseur par identité de contexte : un contexte recréé à chaque rendu n’est jamais celui qu’il lit, donc il retombe sur le défaut.',
			en: 'A consumer finds its provider by context identity: a context recreated on every render is never the one it reads, so it falls back to the default.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un comparateur `memo` ignore une prop affichée. Quel est le symptôme ?',
			en: 'A `memo` comparator ignores a displayed prop. What is the symptom?'
		},
		[
			{ fr: 'L’affichage ne suit plus cette prop', en: 'The display no longer follows that prop' },
			{ fr: 'Le composant re-rend trop souvent', en: 'The component re-renders too often' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'La prop devient `undefined`', en: 'The prop becomes `undefined`' }
		],
		0,
		{
			fr: 'Le comparateur remplace la règle d’égalité : ce qu’il ignore est déclaré sans effet, et React prend la promesse au mot jusqu’à ce qu’une prop oubliée s’affiche.',
			en: 'The comparator replaces the equality rule: what it ignores is declared effect-free, and React takes the promise at its word until a forgotten prop shows up.'
		}
	),
	q(
		'moyen',
		{
			fr: '`document.querySelector` dans un effet avec `[]` : pourquoi le nœud peut-il manquer ?',
			en: '`document.querySelector` inside an effect with `[]`: why can the node be missing?'
		},
		[
			{ fr: 'Parce que l’effet du parent peut courir avant celui de l’enfant, ou l’inverse selon l’ordre visé', en: 'Because the parent’s effect may run before the child’s, or the other way depending on the target' },
			{ fr: 'Parce que le DOM n’existe pas dans un effet', en: 'Because the DOM does not exist inside an effect' },
			{ fr: 'Parce que `querySelector` est asynchrone', en: 'Because `querySelector` is asynchronous' },
			{ fr: 'Parce que React retire les nœuds avant les effets', en: 'Because React removes nodes before effects' }
		],
		0,
		{
			fr: 'Les effets remontent l’arbre : un enfant est monté avant l’effet du parent, mais l’ordre entre deux sous-arbres n’est pas celui du document, donc une ref sur son propre nœud est plus sûre.',
			en: 'Effects walk up the tree: a child mounts before the parent’s effect, but the order between two subtrees is not the document’s, so a ref on the own node is safer.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useLayoutEffect` dans un composant rendu par `renderToString` : que se passe-t-il ?',
			en: 'A `useLayoutEffect` in a component rendered by `renderToString`: what happens?'
		},
		[
			{ fr: 'React avertit et n’exécute pas l’effet', en: 'React warns and does not run the effect' },
			{ fr: 'L’effet s’exécute avant la sérialisation', en: 'The effect runs before serialisation' },
			{ fr: 'L’effet s’exécute après la sérialisation', en: 'The effect runs after serialisation' },
			{ fr: 'Le rendu lève', en: 'The render throws' }
		],
		0,
		{
			fr: 'Il n’y a ni DOM ni peinture sur le serveur : le layout effect y est sans objet, React le signale, et la mesure descend dans un effet client.',
			en: 'There is no DOM and no paint on the server: the layout effect has nothing to do there, React says so, and measurement moves to a client effect.'
		}
	),
	q(
		'moyen',
		{
			fr: '`dangerouslySetInnerHTML={{ __html: userInput }}` : quel est le risque ?',
			en: '`dangerouslySetInnerHTML={{ __html: userInput }}`: what is the risk?'
		},
		[
			{ fr: 'Une injection HTML/JS : React n’échappe pas cette chaîne', en: 'An HTML/JS injection: React does not escape that string' },
			{ fr: 'Aucun : React assainit le HTML', en: 'None: React sanitises the HTML' },
			{ fr: 'Cela lève sur une chaîne', en: 'It throws on a string' },
			{ fr: 'Le HTML est rendu comme du texte', en: 'The HTML is rendered as text' }
		],
		0,
		{
			fr: 'Le nom le dit : la chaîne est insérée telle quelle, donc une entrée utilisateur doit être assainie ou passée par du texte React, jamais par `__html`.',
			en: 'The name says it: the string is inserted as-is, so user input must be sanitised or rendered as React text, never through `__html`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux `setState` dans un `onClick` : combien de rendus en React 18+ ?',
			en: 'Two `setState` calls in an `onClick`: how many renders in React 18+?'
		},
		['Un', 'Deux', 'Aucun', 'Cela dépend de `StrictMode`'],
		0,
		{
			fr: 'Les mises à jour d’un même événement sont groupées en un seul commit : c’est le batching automatique, et il vaut aussi hors des gestionnaires React.',
			en: 'Updates from one event are grouped into a single commit: that is automatic batching, and it also holds outside React handlers.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Le HTML du serveur dit `<p>7</p>`, le premier rendu client dit `8`. Que fait React 19 à l’hydratation ?',
			en: 'The server HTML says `<p>7</p>`, the first client render says `8`. What does React 19 do while hydrating?'
		},
		[
			{ fr: 'Il signale la différence et re-rend la racine côté client', en: 'It reports the mismatch and re-renders the root on the client' },
			{ fr: 'Il garde le `7` du serveur', en: 'It keeps the server’s `7`' },
			{ fr: 'Il lève et laisse la page morte', en: 'It throws and leaves a dead page' },
			{ fr: 'Il corrige seulement le texte, sans re-rendre', en: 'It fixes only the text, without re-rendering' }
		],
		0,
		{
			fr: 'React 19 abandonne l’hydratation de la racine pour une incohérence : la page finit correcte, mais tout ce qui était interactif est reconstruit.',
			en: 'React 19 gives up hydrating the root over an inconsistency: the page ends up correct, but everything interactive is rebuilt.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un compteur global (`let nextId = 0`) sert d’identifiant `htmlFor`. Pourquoi casse-t-il à l’hydratation ?',
			en: 'A global counter (`let nextId = 0`) serves as a `htmlFor` identifier. Why does it break hydration?'
		},
		[
			{ fr: 'Parce que l’ordre de rendu serveur et client peut différer, donc l’identifiant aussi', en: 'Because the server and client render order may differ, hence the identifier too' },
			{ fr: 'Parce que `let` est interdit dans un module', en: 'Because `let` is forbidden in a module' },
			{ fr: 'Parce que React lève sur un compteur', en: 'Because React throws on a counter' },
			{ fr: 'Parce que le compteur est réinitialisé au client', en: 'Because the counter is reset on the client' }
		],
		0,
		{
			fr: '`useId` dérive de la position dans l’arbre, pas de l’ordre d’exécution : le serveur et le client produisent le même identifiant même si l’ordre de rendu diffère.',
			en: '`useId` derives from the position in the tree, not execution order: server and client produce the same identifier even when render order differs.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une ref est écrite pendant le rendu (`ref.current = value`) pour garder la dernière valeur. Quel est le piège en mode concurrent ?',
			en: 'A ref is written during render (`ref.current = value`) to keep the latest value. What is the trap in concurrent mode?'
		},
		[
			{ fr: 'Le rendu peut être jeté : la ref garde une valeur jamais affichée', en: 'The render may be discarded: the ref keeps a value never displayed' },
			{ fr: 'React gèle les refs pendant le rendu', en: 'React freezes refs during render' },
			{ fr: 'La ref déclenche un rendu', en: 'The ref triggers a render' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un rendu interrompu n’atteint pas le commit : écrire une ref là laisse une trace d’un état qui n’a jamais existé, d’où l’écriture dans un effet ou un gestionnaire.',
			en: 'An interrupted render never reaches the commit: writing a ref there leaves a trace of a state that never existed, hence writing in an effect or handler.'
		}
	),
	q(
		'difficile',
		{
			fr: '`flushSync` appelé dans un `useEffect` : que se passe-t-il ?',
			en: '`flushSync` called inside a `useEffect`: what happens?'
		},
		[
			{ fr: 'React avertit : un flush synchrone depuis un cycle de vie est interdit', en: 'React warns: a synchronous flush from a lifecycle is forbidden' },
			{ fr: 'Le rendu est simplement plus rapide', en: 'The render is simply faster' },
			{ fr: 'Cela lève à la première mise à jour', en: 'It throws on the first update' },
			{ fr: 'Rien : `flushSync` est un no-op hors événement', en: 'Nothing: `flushSync` is a no-op outside events' }
		],
		0,
		{
			fr: 'Un effet court déjà dans la phase de commit : forcer un rendu synchrone par-dessus casse l’ordre, et React le signale au lieu de produire un DOM incohérent.',
			en: 'An effect already runs in the commit phase: forcing a synchronous render on top breaks the order, and React reports it instead of producing an inconsistent DOM.'
		}
	),
	q(
		'difficile',
		{
			fr: '`useImperativeHandle(ref, () => ({ close }), [])` alors que `close` lit une prop : quel est le bug ?',
			en: '`useImperativeHandle(ref, () => ({ close }), [])` while `close` reads a prop: what is the bug?'
		},
		[
			{ fr: 'Le handle fige la première version et lit une prop périmée', en: 'The handle freezes the first version and reads a stale prop' },
			{ fr: 'Le handle n’est jamais posé', en: 'The handle is never set' },
			{ fr: 'Le parent reçoit le nœud au lieu du handle', en: 'The parent receives the node instead of the handle' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Les dépendances du handle décident de l’objet exposé : `[]` fige la fermeture, et une API qui lit une prop doit la lister.',
			en: 'The handle’s dependencies decide the exposed object: `[]` freezes the closure, and an API reading a prop must list it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `onChange` qui ne fait rien d’autre que `console.log` sur un champ contrôlé : pourquoi le champ reste-t-il vide ?',
			en: 'An `onChange` that does nothing but `console.log` on a controlled field: why does the field stay empty?'
		},
		[
			{ fr: 'Parce que la valeur affichée vient du state, jamais mis à jour', en: 'Because the displayed value comes from state, never updated' },
			{ fr: 'Parce que `onChange` est asynchrone', en: 'Because `onChange` is asynchronous' },
			{ fr: 'Parce que React ignore les logs', en: 'Because React ignores logs' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Un champ contrôlé est un affichage de state : sans setter, chaque frappe est réécrite par l’ancienne valeur au rendu suivant.',
			en: 'A controlled field is a state display: without a setter, every keystroke is overwritten by the old value on the next render.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `useEffect` dépend de `[user.id]` alors que `user` peut être `null` au premier rendu. Quel est le bug ?',
			en: 'A `useEffect` depends on `[user.id]` while `user` may be `null` on the first render. What is the bug?'
		},
		[
			{ fr: 'Le rendu lève : `user.id` est lu avant que `user` existe', en: 'The render throws: `user.id` is read before `user` exists' },
			{ fr: 'L’effet ne se rejoue jamais', en: 'The effect never replays' },
			{ fr: 'La dépendance est ignorée', en: 'The dependency is ignored' },
			{ fr: 'Cela fonctionne : `undefined` est une dépendance valide', en: 'It works: `undefined` is a valid dependency' }
		],
		0,
		{
			fr: 'Le tableau est évalué pendant le rendu : `user.id` lève si `user` est `null`, d’où `user?.id` ou un rendu conditionnel en amont.',
			en: 'The array is evaluated during render: `user.id` throws when `user` is `null`, hence `user?.id` or a conditional render above.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un effet s’abonne à une source dans `[]` et n’a pas de nettoyage. En `StrictMode`, quel symptôme apparaît ?',
			en: 'An effect subscribes to a source with `[]` and has no cleanup. Under `StrictMode`, what symptom appears?'
		},
		[
			{ fr: 'Deux abonnements : chaque événement compte double', en: 'Two subscriptions: every event counts twice' },
			{ fr: 'Aucun abonnement', en: 'No subscription' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Un seul abonnement, comme en production', en: 'One subscription, like in production' }
		],
		0,
		{
			fr: 'Le mode développement monte, démonte et remonte : sans nettoyage, le second montage ajoute un abonnement au premier, que la production n’aurait pas caché.',
			en: 'Development mode mounts, unmounts and remounts: without cleanup the second mount adds a subscription to the first, which production would not have hidden.'
		}
	),
	q(
		'difficile',
		{
			fr: '`<input value={amount} onChange={e => setAmount(Number(e.target.value))} />` : quel est le piège en tapant « 1. » ?',
			en: '`<input value={amount} onChange={e => setAmount(Number(e.target.value))} />`: what is the trap when typing “1.”?'
		},
		[
			{ fr: '`Number("1.")` vaut `1`, le point disparaît et la saisie devient impossible', en: '`Number("1.")` is `1`, the dot disappears and the input becomes unusable' },
			{ fr: 'Le champ devient non contrôlé', en: 'The field becomes uncontrolled' },
			{ fr: 'Cela lève sur `NaN`', en: 'It throws on `NaN`' },
			{ fr: 'Rien : le navigateur garde le point', en: 'Nothing: the browser keeps the dot' }
		],
		0,
		{
			fr: 'Convertir à chaque frappe jette l’état intermédiaire : on garde la chaîne dans l’état et on convertit au moment de l’utiliser, ou on accepte un état de saisie séparé.',
			en: 'Converting on every keystroke throws away the intermediate state: keep the string in state and convert when using it, or accept a separate input state.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `useEffect` se déclenche sur `[items.length]` et `items` change sans changer de longueur. Que se passe-t-il ?',
			en: 'A `useEffect` fires on `[items.length]` and `items` changes without changing length. What happens?'
		},
		[
			{ fr: 'Rien : la dépendance primitive ne bouge pas', en: 'Nothing: the primitive dependency does not move' },
			{ fr: 'L’effet se rejoue une fois', en: 'The effect replays once' },
			{ fr: 'L’effet se rejoue à chaque rendu', en: 'The effect replays on every render' },
			{ fr: 'Cela lève', en: 'It throws' }
		],
		0,
		{
			fr: 'Une dépendance dérivée ne suit que ce qu’elle calcule : `length` ne voit pas les remplacements, donc l’effet doit dépendre de `items` ou d’une clé qui change vraiment.',
			en: 'A derived dependency only follows what it computes: `length` does not see replacements, so the effect must depend on `items` or on a key that really changes.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un composant est démonté pendant qu’une promesse est en vol, puis la promesse appelle `setData`. Que fait React 19 ?',
			en: 'A component unmounts while a promise is in flight, then the promise calls `setData`. What does React 19 do?'
		},
		[
			{ fr: 'Il ignore la mise à jour, sans avertir', en: 'It ignores the update, without warning' },
			{ fr: 'Il avertit d’une fuite mémoire', en: 'It warns about a memory leak' },
			{ fr: 'Il remonte le composant', en: 'It remounts the component' },
			{ fr: 'Il lève dans la promesse', en: 'It throws inside the promise' }
		],
		0,
		{
			fr: 'La mise à jour n’a plus d’emplacement et disparaît silencieusement : c’est au nettoyage (drapeau, `AbortController`) d’éviter le travail et la demande.',
			en: 'The update has no slot left and disappears silently: cleanup (a flag, an `AbortController`) is what avoids the work and the request.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un état est partagé par un module global (`let cache = []`) et modifié dans le rendu. Quel est le piège ?',
			en: 'State is shared through a global module (`let cache = []`) and modified during render. What is the trap?'
		},
		[
			{ fr: 'Le rendu n’est plus pur : le résultat dépend des rendus précédents et du serveur', en: 'Rendering is no longer pure: the result depends on previous renders and the server' },
			{ fr: 'React lève sur une variable globale', en: 'React throws on a global variable' },
			{ fr: 'La variable devient un état réactif', en: 'The variable becomes reactive state' }
		,
			{ fr: 'Cela empêche l’hydratation', en: 'It prevents hydration' }
		],
		0,
		{
			fr: 'Un rendu doit dépendre seulement de ses entrées : un cache global le fait dépendre de l’histoire du processus, donc les rendus concurrents et le serveur divergent.',
			en: 'A render must depend only on its inputs: a global cache makes it depend on the process history, so concurrent renders and the server diverge.'
		}
	)
];
