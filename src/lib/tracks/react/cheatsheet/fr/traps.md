# Pièges

Les erreurs qui survivent à une relecture. Toutes ont une cause mécanique, pas une cause de
style.

## Closures

| Piège | Symptôme | Correctif |
|---|---|---|
| `setCount(count + 1)` dans un timer | la valeur ne bouge qu’une fois | `setCount((n) => n + 1)` |
| `useCallback(fn, [])` lit une prop | comportement périmé | lister la prop |
| effet `[]` lit `props.label` | abonnement sur l’ancienne valeur | dépendance ou ref tenue à jour |
| gestionnaire ajouté au montage | fermeture du premier rendu | ditto |

## Effets

- `useEffect(async () => …)` : la promesse est lue comme un nettoyage → avertir, déclarer la
  fonction async à l’intérieur.
- Un tableau de dépendances dont la taille change : avertissement, comparaison positionnelle
  inutilisable.
- Un objet littéral en dépendance : l’effet court à chaque rendu.
- Un effet qui écrit un nouvel objet dans l’état qu’il observe : « Maximum update depth
  exceeded ».
- Un abonnement sans nettoyage : doublé en `StrictMode`, fuit en production.
- `useLayoutEffect` sur le serveur : avertissement, aucun DOM.
- Une ref écrite pendant le rendu : un rendu jeté laisse une valeur jamais affichée.

## Rendu

- `count && …` avec `count = 0` affiche `0`.
- Un objet ou une fonction comme enfant : erreur ou avertissement.
- Un composant déclaré dans un autre : nouveau type, remontage à chaque rendu.
- Une clé `Math.random()` : remontage de toute la liste.
- `key={index}` avec un ordre qui bouge : l’état reste à la position.
- `key` sur un child au lieu de l’élément `map` : React ne la voit pas.
- Muter une prop : le parent et les frères voient la mutation.
- `dangerouslySetInnerHTML` avec une entrée utilisateur : injection.
- `findDOMNode` : supprimé en React 19, passer par une ref.

## État

- `useState(build())` appelle `build` à chaque rendu ; `useState(build)` une fois.
- `useState(fn)` stocke le **résultat** de `fn` ; pour stocker la fonction,
  `useState(() => fn)`.
- Muter un objet puis `setState(objet)` : même référence, aucun rendu.
- `setState` juste après un autre `setState` : la lecture voit encore l’ancien rendu.
- Un état initial lu depuis une prop ne suit pas les changements de prop.
- `defaultProps` sur un composant fonction : ignoré en React 19, la prop reste `undefined`.

## Contexte et mémoïsation

- `createContext` dans le rendu : contexte neuf, consommateurs sur la valeur par défaut.
- Valeur de contexte recréée à chaque rendu : tous les consommateurs re-rendent.
- Muter la valeur au lieu de la remplacer : aucun réveil.
- `memo` avec un comparateur qui ignore une prop affichée : affichage figé.
- `memo` avec des props recréées : aucune économie.
- `useImperativeHandle(ref, fn, [])` qui lit une prop : handle périmé.

## Contrôlé

- `value` sans `onChange` : champ en lecture seule, avertissement en développement.
- `onChange` qui n’écrit pas dans le state : la frappe est annulée.
- `Number(event.target.value)` à chaque frappe : `1.` devient `1`, la saisie bloque.
- `event.target.value` est toujours une chaîne, même pour `type="number"`.

## Hydratation

- `Date.now()`, `Math.random()`, `window`, `localStorage` au premier rendu : HTML du serveur
  différent du client, React re-rend la racine.
- Un compteur global pour un identifiant : l’ordre diffère, l’identifiant aussi. `useId`
  dérive de la position.
- Le HTML doit correspondre ; l’hydratation ne rafistole pas, elle re-rend.

## StrictMode

En développement seulement : composants et fonctions de mise à jour rejoués, effets montés,
nettoyés, remontés. Ce n’est pas un bug de React : c’est un révélateur de nettoyage manquant,
d’effet non idempotent ou d’updater impur.
