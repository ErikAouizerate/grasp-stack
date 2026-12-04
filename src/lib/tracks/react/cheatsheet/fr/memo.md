# Mémoïsation

Mémoïser, c’est échanger du calcul contre de la comparaison et de la mémoire. Sans mesure,
c’est souvent une perte.

## Les trois outils

| Outil | Ce qui est gardé | Condition |
|---|---|---|
| `memo(Component)` | le rendu du composant | props égales (`Object.is` par prop) |
| `useMemo(fn, deps)` | le résultat de `fn` | dépendances égales |
| `useCallback(fn, deps)` | la fonction elle-même | dépendances égales |

`useCallback(fn, deps)` est exactement `useMemo(() => fn, deps)`.

## Ce que compare `memo`

```js
memo(Row); // Object.is sur chaque prop
memo(Row, (prev, next) => prev.item.id === next.item.id); // comparateur maison
```

- Objet ou tableau littéral en prop → nouvelle référence → rendu.
- Fonction inline en prop → nouvelle référence → rendu.
- `null` et `undefined` sont deux valeurs différentes.
- Une clé différente remonte le composant : `memo` n’entre pas en jeu.
- Un changement de contexte re-rend le consommateur malgré `memo`.

Un comparateur partiel promet que ce qu’il ignore n’a pas d’effet : c’est un contrat à
tenir, pas une optimisation gratuite.

## Stabiliser à la source

La stabilité se prépare dans le parent, pas dans l’enfant :

```js
// parent
const visible = useMemo(() => items.filter((item) => item.active), [items]);
const onSelect = useCallback((id) => select(id), [select]);
h(List, { items: visible, onSelect });

// enfant
const List = memo(function List({ items, onSelect }) { /* … */ });
```

`useMemo` autour du JSX ne protège pas : l’élément est un objet de plus, mais le parent
réconcilie quand même son arbre. C’est `memo` sur l’enfant, ou un élément gardé en prop,
qui évite le rendu.

## Descendre l’état

Quand un champ de saisie fait re-rendre une liste lourde, la première réponse n’est pas
`memo` : c’est de déplacer l’état du champ dans un composant plus bas.

```js
function Form() {
  return h('form', null, h(SearchInput), h(HeavyList, { items })); // items stable
}
```

## Limites

- `useMemo` et `useCallback` sont des **optimisations**, pas des garanties : React peut
  jeter un cache. Aucun effet ne doit dépendre de leur mémorisation.
- Une dépendance manquante ne ralentit pas : elle fige la valeur, et le bug est
  fonctionnel.
- Un objet neuf à chaque calcul rend la dépendance instable même quand le contenu est égal.
- Chaque `memo` ajoute une comparaison par rendu, et un cache à porter.

## Composer avec le compilateur

Un compilateur React (React Compiler, ou un plugin de build) peut insérer la mémoïsation à
la place du développeur. Ce n’est pas une garantie du runtime : `memo` garde son rôle à la
frontière d’un composant, et la mesure reste la seule justification.
