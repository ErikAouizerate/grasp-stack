# État

L’état est la mémoire du composant : une valeur qui survit aux rendus et dont le
changement planifie un nouveau rendu.

## Un instantané par rendu

```js
function Counter() {
  const [count, setCount] = useState(0);
  return h('button', { onClick: () => {
    setCount(count + 1); // lit 0
    setCount(count + 1); // lit encore 0
  } }, count);
}
```

Chaque rendu capture un instantané : `count` ne bouge pas dans la portée du gestionnaire,
même après `setCount`. Pour enchaîner, la forme fonctionnelle :

```js
setCount((n) => n + 1); // la valeur en file
```

## Lots de mises à jour

Depuis React 18, les mises à jour sont groupées automatiquement, partout : gestionnaires
React, `setTimeout`, promesses, événements natifs. Deux setters dans le même tick font un
seul commit.

```js
setA(1);
setB(2);          // un seul rendu
a;                // l'ancienne valeur : le rendu n'a pas eu lieu
```

`flushSync(() => setCount(1))` force le commit tout de suite — rarement utile, coûteux
s’il est généralisé.

## Bail-out

`Object.is(nouvelleValeur, valeurCourante)` vrai → pas de rendu. Conséquences :

- `setState(state)` avec l’objet muté ne re-rend pas : il faut un nouvel objet.
- `setItems([...items])` re-rend toujours : la référence est neuve.
- Un réducteur qui renvoie l’état reçu sort sans rendu.

## Immuabilité

```js
// ❌ mutation, même référence
items.push(next);
setItems(items);

// ✅ nouvel objet / tableau
setItems([...items, next]);
setUser((user) => ({ ...user, name }));
setUser((user) => ({ ...user, address: { ...user.address, city } }));
```

Chaque niveau touché doit être recréé : un spread externe qui garde le même objet imbriqué
échoue la comparaison d’identité.

## État dérivé

Ce qui peut être calculé à partir de props ou d’état **pendant le rendu** n’est pas un
état :

```js
const visible = items.filter((item) => item.active);
const total = rows.reduce((sum, row) => sum + row.amount, 0);
```

Le copier dans un état crée une seconde source de vérité, en retard d’un rendu, et qui
diverge dès que la première change.

## Synchroniser un état sur une prop

Deux écritures, deux comportements :

```js
// ❌ un rendu intermédiaire avec l'ancienne valeur
useEffect(() => setDraft(text), [text]);

// ✅ ajustement pendant le rendu, avant le commit
const [draft, setDraft] = useState(text);
const [seen, setSeen] = useState(text);
if (text !== seen) {
  setSeen(text);
  setDraft(text);
}
```

La condition doit être stable, sinon « Too many re-renders ». Pour réinitialiser tout un
sous-arbre, une `key` est plus simple : nouveau composant, état neuf.

## `useReducer`

Pour une transition qui touche plusieurs champs à la fois :

```js
const reduce = (state, action) => {
  if (action.type === 'add') return [...state, action.id];
  if (action.type === 'remove') return state.filter((id) => id !== action.id);
  return [];
};
const [ids, dispatch] = useReducer(reduce, []);
```

Un réducteur est **pur** : `(state, action) => nextState`, sans effet de bord, sans lecture
d’un autre état. Il reçoit tout ce dont il a besoin dans l’action.

## Contrôlé ou non

| | Contrôlé | Non contrôlé |
|---|---|---|
| valeur | `value` + `onChange` | `defaultValue`, lue dans le nœud |
| vérité | le state | le DOM |
| rendu | à chaque frappe | aucun |

Un champ contrôlé sans setter ne peut pas changer : la valeur du state est réappliquée à
chaque frappe. `event.target.value` est toujours une chaîne, même pour `type="number"`.

## Closures périmées

Une fonction créée dans un rendu garde les valeurs de ce rendu. C’est faux dans un
gestionnaire ajouté une fois, un `setInterval`, une promesse. Trois outils :

```js
setCount((n) => n + 1);          // la valeur en file
const latest = useRef(value);    // une boîte tenue à jour
useEventCallback(fn)             // identité stable, cible courante
```
