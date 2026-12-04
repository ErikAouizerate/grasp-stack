# Effets

Un effet synchronise le composant avec le monde extérieur : DOM, réseau, minuteurs,
abonnements. Il s’exécute **après le commit**, jamais pendant le rendu.

## Le tableau de dépendances

| Écriture | Exécution |
|---|---|
| `useEffect(fn)` | après chaque rendu commité |
| `useEffect(fn, [])` | au montage, nettoyage au démontage |
| `useEffect(fn, [a, b])` | au montage, puis quand `a` ou `b` change |

La comparaison est `Object.is`, élément par élément, **par position** :

```js
Object.is(NaN, NaN); // true  → pas de réexécution
Object.is(0, -0);    // false → réexécution
Object.is({}, {});   // false → réexécution à chaque rendu
```

Un tableau dont la taille change entre deux rendus déclenche un avertissement : la
comparaison positionnelle ne veut plus rien dire.

## Le nettoyage

```js
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);
```

- Le nettoyage court **avant** la prochaine exécution du même effet, et au démontage.
- Pas de nettoyage avant un rendu qui ne relance pas l’effet.
- Au démontage, les nettoyages descendent l’arbre : parent d’abord, enfant ensuite.
- Les effets, eux, remontent : enfant d’abord, parent ensuite.

Un effet réutilisable se prouve en `StrictMode` : React monte, démonte et remonte. Si le
second montage casse, l’effet n’est pas idempotent.

## Pièges de dépendances

```js
// ❌ objet littéral : nouvel objet à chaque rendu
useEffect(() => load(filters), [filters]);

// ✅ le champ qui compte
useEffect(() => load(filters), [filters.query]);
```

- Une dépendance manquante fige la fermeture : l’effet travaille sur les valeurs du
  rendu qui l’a créé.
- Une fonction reçue en prop est un nouvel objet à chaque rendu du parent : `useCallback`
  en amont, ou sortir la fonction de l’effet.
- Un setter et un `dispatch` sont stables : inutile de les lister.
- `ref.current` peut être lu dans un effet ; l’objet `ref` est stable, sa propriété non.

## Asynchrone et courses

`useEffect(async () => …)` est interdit : une fonction async renvoie une promesse, que
React lirait comme un nettoyage. Déclarer la fonction async à l’intérieur, et annuler :

```js
useEffect(() => {
  let live = true;
  api(id).then((value) => { if (live) setData(value); });
  return () => { live = false; };
}, [id]);
```

`AbortController` va plus loin : il annule le transport, pas seulement l’écriture.

## `useLayoutEffect`

S’exécute de façon synchrone après les mutations du DOM et **avant la peinture** :
mesurer, repositionner, donner le focus sans clignotement. Il ne s’exécute pas sur le
serveur, où React le signale.

| Hook | Moment | Usage |
|---|---|---|
| `useLayoutEffect` | avant paint, bloque | mesure, correction visuelle |
| `useEffect` | après paint | réseau, abonnement, journal |

## Effet ou pas effet ?

Un effet est fait pour le **monde extérieur**. Ce qui se calcule à partir des props et de
l’état se calcule pendant le rendu :

```js
// ❌ un rendu de retard, et deux sources de vérité
const [visible, setVisible] = useState([]);
useEffect(() => setVisible(items.filter(f)), [items, f]);

// ✅ dérivé
const visible = items.filter(f);
```

Trois exceptions légitimes : synchroniser un widget externe, s’abonner à une source,
envoyer un événement à un système qui n’est pas React.
