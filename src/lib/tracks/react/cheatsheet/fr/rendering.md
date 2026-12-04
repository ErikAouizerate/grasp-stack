# Rendu

Un composant est une fonction qui rend des **éléments** : des objets, pas du HTML. React
compare ces objets d’un rendu à l’autre et écrit le strict nécessaire dans le DOM.

## Un élément

```js
const element = { type: 'button', key: null, props: { onClick, children: 'ok' } };
```

`createElement(type, config, …children)` — `h` dans les exercices — fabrique cet objet :

```js
h('button', { onClick, className: 'btn' }, 'ok');
h(Item, { id: 1 }); // composant : type = la fonction
h('ul', null, items.map((item) => h('li', { key: item.id }, item.name)));
```

| Écriture | Type |
|---|---|
| `h('div')`, `h('svg')` | nœud hôte, une chaîne |
| `h(Item)` | composant, une fonction ou une classe |
| `h(Fragment, null, …)` | fragment, pas de nœud |
| `h(Ctx.Provider, { value })` | fournisseur de contexte |

Un élément est **immuable** : on n’en modifie pas les props, on en fabrique un autre
(`cloneElement`).

## Enfants

| Enfant | Rendu |
|---|---|
| chaîne, nombre | texte (les nombres sont affichés) |
| `0` | `0` — falsy, mais affiché |
| `null`, `undefined`, `false`, `true` | rien |
| tableau | aplati et concaténé, chaque élément a besoin d’une `key` |
| élément, fragment, portail | rendu |
| objet, fonction | erreur ou avertissement |

```js
h('p', null, 0);            // <p>0</p>
h('p', null, false);        // <p></p>
h('p', null, ['a', ['b']]); // <p>ab</p>
```

Le piège classique : `count && h('Badge')` affiche `0` quand `count` vaut `0`. Écrire
`count > 0 && …`.

## Props

- Une prop est lue, jamais écrite : React gèle `props` en développement.
- `children` est une prop comme une autre, `undefined` quand il n’y a rien.
- `key` et `ref` ne sont **pas** dans `props` d’un nœud hôte : `createElement` les extrait.
- Une prop explicite `undefined` déclenche une valeur par défaut en destructuration, `null` non.

```js
function Badge({ size = 'md' }) { /* size = 'md' si undefined */ }
```

React 19 a retiré `defaultProps` pour les composants fonction.

## Aides sur les enfants

```js
Children.toArray(children);  // aplatit, retire null/undefined/booleans, garde 0 et ''
Children.count(children);    // compte les emplacements, null compris
Children.only(children);     // exige un unique élément, sinon lève
Children.map(children, fn);  // traverse en profondeur, applique à chaque feuille
cloneElement(element, cfg);  // cfg écrit par-dessus les props existantes
isValidElement(value);       // false pour une chaîne, un tableau, un portail
```

`Children.toArray` **reclé** les enfants (préfixe interne) : les clés restent stables,
mais ce ne sont plus les chaînes d’origine.

## Réconciliation

À chaque rendu, React compare les éléments par **type** puis par **key**, à la même
position :

| Changement | Effet |
|---|---|
| même type, même clé | mise à jour des props, état conservé |
| type différent | démontage du sous-arbre, remontage |
| clé différente | démontage, remontage |
| position différente | déplacement du nœud (voir « Listes et clés ») |
| élément identique (même objet) | rendu sauté |

Conséquence : un composant déclaré **dans** un autre est un nouveau type à chaque rendu,
donc remonté à chaque rendu.

```js
function App() {
  const Item = () => h('i', null, 'x'); // ❌ nouveau type à chaque rendu
  return h(Item);
}
```

## Rendu et effets de bord

Le rendu doit rester pur : pas de requête, pas d’écriture dans le DOM, pas de mutation
d’une ref. Un rendu peut être rejoué, interrompu ou jeté ; ce qui doit arriver une fois va
dans un effet ou un gestionnaire.

## Rendu serveur

```js
import { renderToString, renderToStaticMarkup } from 'react-dom/server';

renderToString(h(App));       // "a<!-- -->b" entre deux textes voisins
renderToStaticMarkup(h(App)); // "ab", aucun marqueur
```

Le marqueur `<!-- -->` sépare deux nœuds texte pour que l’hydratation retrouve ses
frontières. Aucun effet ne s’exécute sur le serveur, et `useLayoutEffect` y est signalé.

## Frontières d’erreur

Une erreur de rendu n’est pas attrapée par du code : elle remonte à la frontière la plus
proche, une classe avec `static getDerivedStateFromError`.

```js
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { report(error, info); }
  render() { return this.state.failed ? h(Fallback) : this.props.children; }
}
```

Elle attrape le rendu, les méthodes de cycle et les constructeurs — pas les gestionnaires
d’événements, pas le code asynchrone.
