# Hooks

Un hook est une fonction qui s’accroche à l’emplacement d’un composant dans l’arbre. React
les associe **par position d’appel**, jamais par nom.

## Les règles

1. Appeler les hooks au **niveau racine** du composant ou d’un autre hook.
2. Jamais dans une condition, une boucle, un `try` ou après un `return` anticipé.
3. Le nombre et l’ordre doivent être identiques à chaque rendu.

```js
function Bad({ on }) {
  if (on) useState(0);      // ❌ un rendu sur deux a un hook de plus
  return null;
}

function Good({ on }) {
  const [value] = useState(0); // ✅ toujours appelé
  return on ? value : null;
}
```

Une violation produit « Rendered more hooks than during the previous render » (ou
« fewer hooks ») au rendu suivant, pas au moment de l’appel fautif.

## La surface

| Hook | Rôle | Stable |
|---|---|---|
| `useState(init)` | valeur + setter | setter stable |
| `useReducer(reduce, init)` | état + `dispatch` | `dispatch` stable |
| `useRef(init)` | boîte mutable `{ current }` | objet stable |
| `useEffect(fn, deps)` | effet après peinture | — |
| `useLayoutEffect(fn, deps)` | effet avant peinture | — |
| `useMemo(fn, deps)` | cache d’une valeur | — |
| `useCallback(fn, deps)` | cache d’une fonction | — |
| `useContext(ctx)` | lecture de contexte | — |
| `useId()` | identifiant stable par emplacement | — |
| `useTransition()` | `[isPending, startTransition]` | — |
| `useDeferredValue(v)` | copie retardée | — |
| `useImperativeHandle(ref, fn, deps)` | API exposée par une ref | — |
| `useSyncExternalStore(sub, snap)` | store externe sans déchirure | — |

## `useState`

```js
const [count, setCount] = useState(0);
const [state, setState] = useState(() => build()); // initialiseur paresseux
```

- Un argument **fonction** est un initialiseur : il est appelé une fois, au montage.
- `useState(build())` évalue `build()` à chaque rendu et jette le résultat après le premier.
- Le setter **remplace** la valeur, il ne fusionne pas comme le `setState` des classes.
- `Object.is` décide du bail-out : même valeur, aucun rendu.

```js
setCount(count + 1);       // lit l'instantané du rendu
setCount((n) => n + 1);    // lit la valeur en file, à appliquer
```

Pour stocker une fonction dans l’état : `useState(() => fn)`.

## `useRef`

```js
const ref = useRef(null);
ref.current = node;   // aucun rendu
```

- L’objet est stable, `current` est libre.
- L’argument est évalué à chaque rendu, mais lu seulement au montage.
- Ne pas muter une ref pendant le rendu : un rendu peut être jeté.

## Hooks personnalisés

Un hook personnalisé est une fonction qui appelle des hooks. Ses états appartiennent au
composant appelant : deux appels, deux états.

```js
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  return [on, () => setOn((value) => !value)];
}
```

Un hook qui renvoie un objet littéral rend un objet neuf à chaque rendu : le mémoïser ou
exposer des champs, sinon les dépendances des consommateurs bougent sans raison.

## `useId`

Un identifiant stable par emplacement, identique au rendu serveur et à l’hydratation. Il
sert à `htmlFor`, `aria-describedby`, `aria-labelledby` — pas de clé de liste, pas
d’identifiant applicatif.
