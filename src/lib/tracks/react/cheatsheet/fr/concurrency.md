# Concurrence

React peut interrompre, abandonner et reprendre un rendu. Ce qui est **urgent** passe
d’abord ; ce qui est **non urgent** attend.

## Transitions

```js
const [isPending, startTransition] = useTransition();

function onChange(value) {
  setQuery(value);                       // urgent : le champ
  startTransition(() => setResults(value)); // non urgent : la liste
}
```

| | Mise à jour urgente | Transition |
|---|---|---|
| déclencheur | `setState` direct | `startTransition` |
| interrompue | non | oui |
| priorité | haute | basse |
| suspends | affiche le fallback | garde l’ancienne interface |
| `isPending` | faux | vrai jusqu’au commit |

La transition n’est pas un délai : le setter s’exécute immédiatement, c’est le rendu qui
est déclassé. Elle ne survit pas à un `await` : `startTransition` doit envelopper l’appel
après l’attente.

## `useDeferredValue`

```js
const deferred = useDeferredValue(query);
const rows = useMemo(() => filter(all, deferred), [deferred, all]);
```

La valeur différée suit la valeur réelle, mais peut rester en arrière pendant un rendu
urgent. Elle sert à différer un **calcul**, jamais la valeur affichée d’un champ.

| Valeur différée sur | Effet |
|---|---|
| une chaîne, un nombre | le rendu lourd attend |
| un objet littéral | change à chaque rendu, ne sert à rien |
| un champ contrôlé | le champ semble bloquer |

## `Suspense`

```js
const Chart = lazy(() => import('./Chart').then((m) => ({ default: m.Chart })));
h(Suspense, { fallback: h(Spinner) }, h(Chart));
```

| Situation | Affichage |
|---|---|
| premier montage | le fallback, puis le contenu |
| mise à jour urgente | le fallback |
| mise à jour en transition | l’ancienne interface |
| frontières imbriquées | la plus proche capture la suspension |

`lazy` garde la promesse et le module : un remontage ne recharge rien. Déclaré dans un
rendu, il re-suspend à chaque fois. Une promesse passée à `use` doit être stable pour la
même raison.

## Actions et formulaires

```js
const [state, formAction, isPending] = useActionState(async (prev, formData) => {
  return save(Object.fromEntries(formData));
}, initial);
h('form', { action: formAction }, …);
```

`useFormStatus()` lit le formulaire **parent** : appelé dans le composant qui rend le
`<form>`, il ne voit rien. `useOptimistic` projette un état avant la réponse ; si l’action
échoue, la projection est abandonnée.

## Portails

```js
createPortal(child, domNode);
```

Le contenu est monté ailleurs dans le DOM mais reste dans l’arbre React : contextes,
événements et frontières suivent le parent React. Un clic dans un portail remonte au
`onClick` du parent.

## Erreurs

Une frontière d’erreur attrape le rendu, les méthodes de cycle et les constructeurs. Pas
les gestionnaires d’événements, pas les promesses, pas les timers. Elle reste une classe :

```js
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? h(Fallback) : this.props.children; }
}
```

## `useId`

Un identifiant stable par emplacement, identique côté serveur et à l’hydratation :
`htmlFor`, `aria-describedby`. Ni clé de liste, ni identifiant applicatif.

## Rendu serveur et hydratation

`renderToString` sérialise du HTML ; à l’hydratation, React compare le premier rendu client
au HTML. Une différence est signalée et React 19 re-rend la racine côté client : la page
finit correcte, mais le travail serveur et l’état des composants sont perdus. Le HTML doit
donc être identique, ce qui interdit les valeurs dépendantes du client (`Date.now`,
`Math.random`, `window`) au premier rendu.
