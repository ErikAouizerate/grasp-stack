# Contexte

Le contexte transporte une valeur dans un sous-arbre sans la passer de prop en prop.

```js
const Theme = createContext('light');

h(Theme.Provider, { value: 'dark' }, h(App)); // React 18 et 19
h(Theme, { value: 'dark' }, h(App));           // React 19
useContext(Theme);                             // lecture
```

## Valeur par défaut

| Situation | Valeur lue |
|---|---|
| aucun fournisseur | la valeur de `createContext` |
| fournisseur avec une valeur | cette valeur |
| fournisseur avec `undefined` | `undefined`, **pas** le défaut |
| deux fournisseurs imbriqués | le plus proche |

Le défaut est un filet pour un arbre sans fournisseur : il ne sert pas de fusion ni de
repli quand la valeur est `null` ou `undefined`. Un consommateur qui exige un fournisseur
doit vérifier et échouer clairement.

## Identité et propagation

Le contexte compare les valeurs avec `Object.is`, comme une prop :

```js
// ❌ objet neuf à chaque rendu : tous les consommateurs re-rendent
h(Ctx.Provider, { value: { user, setUser } }, children);

// ✅ même référence tant que user ne change pas
const value = useMemo(() => ({ user, setUser }), [user]);
h(Ctx.Provider, { value }, children);
```

Ce qui réveille un consommateur :

| Changement | Consommateur |
|---|---|
| valeur du contexte | re-rend, même sous `memo` |
| props du parent | re-rend si son élément est réécrit, pas à cause du contexte |
| état local | re-rend lui-même |
| valeur identique | ne re-rend pas |

`memo` ne protège pas du contexte : c’est une dépendance de rendu séparée. À l’inverse,
`memo` sur un consommateur fonctionne si la valeur et les props sont stables.

## Découper

Chaque contexte est une dépendance distincte. Un contexte qui porte un objet recréé réveille
tout le monde, y compris les composants qui ne lisent qu’un setter.

```js
const UserContext = createContext(null);
const UserActionsContext = createContext(null); // un bouton n'écoute que celui-ci
```

Trois outils, dans cet ordre :

1. descendre l’état plus bas, pour réduire le sous-arbre qui re-rend ;
2. séparer les contextes (valeur / écriture) ;
3. mémoïser la valeur.

Un contexte n’a **pas de sélecteur** : il diffuse la valeur entière. Pour des mises à jour
très fréquentes ou une lecture par champ, un store externe avec `useSyncExternalStore` est
le bon outil.

## Portails, Suspense, frontières

Le contexte suit l’**arbre React**, pas le DOM : un portail, un contenu suspendu derrière
`Suspense`, une frontière d’erreur lisent les fournisseurs placés au-dessus d’eux.

## Pièges

- `createContext` dans le corps d’un composant : un contexte neuf à chaque rendu, les
  consommateurs retombent sur le défaut.
- Deux copies du module dans le bundle : deux contextes distincts, malgré le même nom.
- Muter la valeur au lieu de la remplacer : `Object.is` ne voit rien, aucun rendu.
- Les composants serveur ne lisent pas les contextes client : ils reçoivent des props.
