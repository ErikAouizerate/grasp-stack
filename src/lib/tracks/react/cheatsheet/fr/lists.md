# Listes et clés

Une liste est un tableau d’éléments. React doit savoir **lequel est lequel** d’un rendu à
l’autre : c’est la `key`.

## La clé

```js
items.map((item) => h('li', { key: item.id }, item.name));
```

| Règle | Détail |
|---|---|
| où | sur l’élément retourné par `map`, pas dans ses enfants |
| unicité | entre frères d’une même liste seulement |
| stabilité | même élément, même clé, pour toute sa vie |
| props | `key` n’est pas une prop : le composant ne la voit pas |
| type | chaîne ou nombre, converti en chaîne |

Une clé doit venir de la donnée (`item.id`), jamais de l’index, jamais d’un aléatoire,
jamais d’un champ éditable.

## Ce que fait la clé

| Situation | Clé stable | Clé = index |
|---|---|---|
| réordonner | le nœud et l’état suivent l’élément | l’état reste à la position |
| insérer au début | l’élément déjà monté garde son état | l’état se décale d’un cran |
| supprimer | l’élément supprimé est démonté | la position garde l’état du précédent |
| trier | l’état suit | l’état reste sur le nom qui occupe la place |
| `key` changée | remontage, état perdu | — |
| doublon | avertissement et réutilisation imprévisible | — |

```js
// ❌ l'état de la ligne suit la position, pas l'élément
items.map((item, index) => h(Row, { key: index, item }));

// ✅
items.map((item) => h(Row, { key: item.id, item }));
```

Avec des champs de saisie, l’index fait littéralement changer le texte d’une ligne : la
première ligne garde la saisie de l’élément qui occupait sa place.

## Fragments

La syntaxe courte n’accepte aucun attribut :

```js
items.map((item) => h(Fragment, { key: item.id }, h('dt', null, item.term), h('dd', null, item.def)));
```

```jsx
{items.map((item) => (
  <Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.def}</dd>
  </Fragment>
))}
```

## Listes imbriquées et aplaties

Chaque niveau a sa propre réconciliation. Si les lignes de plusieurs groupes finissent dans
le même tableau aplati, la clé doit inclure le groupe :

```js
groups.flatMap((group) =>
  group.items.map((item) => h(Row, { key: `${group.name}:${item.id}`, item }))
);
```

Un tableau imbriqué non aplati garde ses propres clés, relatives à son parent.

## Normaliser avant de rendre

Deux identifiants égaux sont indiscernables : la donnée doit être dédoublonnée.

```js
const unique = new Map();
for (const item of items) unique.set(item.id, item); // dernière valeur gagnante
[...unique].map(([id, item]) => h(Row, { key: id, item }));
```

## Utiliser la clé pour réinitialiser

Une clé neuve est un composant neuf : c’est le moyen le plus direct de repartir d’un
formulaire à zéro.

```js
h(Form, { key: user.id });        // nouveau formulaire quand l'utilisateur change
h('input', { key: version, defaultValue }); // remet le champ non contrôlé
```
