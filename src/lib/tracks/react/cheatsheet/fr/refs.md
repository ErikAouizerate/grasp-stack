# Refs et DOM

Une ref est une boîte mutable qui survit aux rendus sans en déclencher.

```js
const ref = useRef(null);   // { current: null }, stable
ref.current = node;         // aucun rendu
```

## Ref ou état

| Besoin | Outil |
|---|---|
| afficher la valeur | état |
| garder une valeur entre les rendus | ref |
| joindre un nœud DOM | ref |
| lire la dernière valeur dans un timer | ref |
| déclencher un rendu | état |

Une ref ne participe pas au rendu : rien ne re-rend quand `current` change, et React ne
peut pas la comparer. Une valeur lue dans le rendu doit être un état.

## Joindre un nœud

```js
const input = useRef(null);
useEffect(() => {
  input.current.focus();
}, []);
return h('input', { ref: input });
```

| Moment | `ref.current` |
|---|---|
| pendant le rendu | `null` ou le nœud précédent |
| après le commit | le nœud |
| dans `useLayoutEffect` | le nœud |
| au démontage | `null` |
| sur le serveur | `null` |

Une ref de rappel reçoit le nœud à l’attachement. Sans nettoyage, elle est rappelée avec
`null` au détachement ; en React 19, elle peut renvoyer une fonction de nettoyage :

```js
ref={(node) => {
  node.addEventListener('x', handler);
  return () => node.removeEventListener('x', handler);
}}
```

Une ref inline est une nouvelle fonction à chaque rendu : React détache et rattache.
`useCallback` stabilise la ref.

## Listes

```js
const refs = useRef(new Map());
h('input', {
  key: id,
  ref: (node) => {
    if (node) refs.current.set(id, node);
    else refs.current.delete(id);
  }
});
```

Une `Map` par identifiant, jamais un `useRef` dans une boucle.

## Transmettre une ref

En React 19, `ref` est une prop comme une autre :

```js
function Field({ ref, ...rest }) {
  return h('input', { ref, ...rest });
}
```

`forwardRef` reste valide mais n’est plus nécessaire. Pour un nœud hôte, `ref` est extrait
de `props` par `createElement` ; pour un composant fonction, il arrive bien dans les props.

## Exposer une API

```js
function Player({ ref }) {
  const video = useRef(null);
  useImperativeHandle(ref, () => ({
    play: () => video.current.play(),
    pause: () => video.current.pause()
  }), []);
  return h('video', { ref: video });
}
```

Le parent ne voit pas le nœud, seulement `{ play, pause }`. Les dépendances du handle
décident de sa fraîcheur : `[]` fige la fermeture.

## Pièges

- `createRef()` dans un composant fonction : un objet neuf à chaque rendu.
- Écrire une ref pendant le rendu : le rendu peut être jeté.
- Ref sur un composant qui ne la lit pas : `null`, sans avertissement.
- Deux nœuds qui partagent une ref objet : le dernier écrase le premier.
- Une ref de nœud n’existe pas sur le serveur.
- `findDOMNode` a disparu en React 19 : une ref explicite est la seule voie.
- `StrictMode` attache, détache, rattache une ref de rappel en développement.
