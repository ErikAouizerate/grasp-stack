# Memoisation

Memoising trades computation for comparison and memory. Without measurement, it is often a
loss.

## The three tools

| Tool | What is kept | Condition |
|---|---|---|
| `memo(Component)` | the component’s render | equal props (`Object.is` per prop) |
| `useMemo(fn, deps)` | `fn`’s result | equal dependencies |
| `useCallback(fn, deps)` | the function itself | equal dependencies |

`useCallback(fn, deps)` is exactly `useMemo(() => fn, deps)`.

## What `memo` compares

```js
memo(Row); // Object.is on every prop
memo(Row, (prev, next) => prev.item.id === next.item.id); // custom comparator
```

- Object or array literal as a prop → new reference → render.
- Inline function as a prop → new reference → render.
- `null` and `undefined` are two different values.
- A different key remounts the component: `memo` never enters the comparison.
- A context change re-renders the consumer despite `memo`.

A partial comparator promises that what it ignores has no effect: it is a contract to keep,
not a free optimisation.

## Stabilise at the source

Stability is prepared in the parent, not in the child:

```js
// parent
const visible = useMemo(() => items.filter((item) => item.active), [items]);
const onSelect = useCallback((id) => select(id), [select]);
h(List, { items: visible, onSelect });

// child
const List = memo(function List({ items, onSelect }) { /* … */ });
```

`useMemo` around JSX does not protect: the element is one more object, but the parent still
reconciles its tree. `memo` on the child, or an element kept as a prop, is what avoids the
render.

## Move state down

When an input re-renders a heavy list, the first answer is not `memo`: it is to move the
input’s state into a lower component.

```js
function Form() {
  return h('form', null, h(SearchInput), h(HeavyList, { items })); // items stable
}
```

## Limits

- `useMemo` and `useCallback` are **optimisations**, not guarantees: React may drop a cache.
  No effect may depend on them being memoised.
- A missing dependency does not slow things down: it freezes the value, and the bug is
  functional.
- A fresh object on every computation makes the dependency unstable even when the content is
  equal.
- Every `memo` adds a comparison per render, and a cache to carry.

## Working with the compiler

A React compiler (React Compiler, or a build plugin) can insert memoisation for the
developer. That is no runtime guarantee: `memo` keeps its role at a component boundary, and
measurement remains the only justification.
