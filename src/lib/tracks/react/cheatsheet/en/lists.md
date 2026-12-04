# Lists and keys

A list is an array of elements. React must know **which is which** between renders: that is
the `key`.

## The key

```js
items.map((item) => h('li', { key: item.id }, item.name));
```

| Rule | Detail |
|---|---|
| where | on the element returned by `map`, not on its children |
| uniqueness | among siblings of one list only |
| stability | same element, same key, for its whole life |
| props | `key` is not a prop: the component never sees it |
| type | string or number, converted to string |

A key must come from the data (`item.id`), never from the index, never from randomness,
never from an editable field.

## What the key does

| Situation | Stable key | Key = index |
|---|---|---|
| reorder | node and state follow the item | state stays at the position |
| insert at the front | already-mounted item keeps its state | state shifts by one |
| delete | the removed item unmounts | the position keeps the previous state |
| sort | state follows | state stays on the name occupying the slot |
| changed key | remount, state lost | — |
| duplicate | warning and unpredictable reuse | — |

```js
// ❌ the row's state follows the position, not the item
items.map((item, index) => h(Row, { key: index, item }));

// ✅
items.map((item) => h(Row, { key: item.id, item }));
```

With text inputs, the index literally changes a row’s text: the first row keeps the input
of the item that used to occupy its place.

## Fragments

The short syntax takes no attribute:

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

## Nested and flattened lists

Each level has its own reconciliation. When rows from several groups end up in one
flattened array, the key must include the group:

```js
groups.flatMap((group) =>
  group.items.map((item) => h(Row, { key: `${group.name}:${item.id}`, item }))
);
```

An unflattened nested array keeps its own keys, relative to its parent.

## Normalise before rendering

Two equal identifiers are indistinguishable: the data must be deduplicated.

```js
const unique = new Map();
for (const item of items) unique.set(item.id, item); // last value wins
[...unique].map(([id, item]) => h(Row, { key: id, item }));
```

## Using the key to reset

A fresh key is a fresh component: the most direct way to start a form over.

```js
h(Form, { key: user.id });        // new form when the user changes
h('input', { key: version, defaultValue }); // resets an uncontrolled field
```
