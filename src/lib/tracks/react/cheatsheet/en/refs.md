# Refs and DOM

A ref is a mutable box that survives renders without triggering one.

```js
const ref = useRef(null);   // { current: null }, stable
ref.current = node;         // no render
```

## Ref or state

| Need | Tool |
|---|---|
| display the value | state |
| keep a value across renders | ref |
| reach a DOM node | ref |
| read the latest value in a timer | ref |
| trigger a render | state |

A ref takes no part in rendering: nothing re-renders when `current` changes, and React
cannot compare it. A value read during render must be state.

## Attaching to a node

```js
const input = useRef(null);
useEffect(() => {
  input.current.focus();
}, []);
return h('input', { ref: input });
```

| Moment | `ref.current` |
|---|---|
| during render | `null` or the previous node |
| after commit | the node |
| inside `useLayoutEffect` | the node |
| on unmount | `null` |
| on the server | `null` |

A callback ref receives the node on attach. Without cleanup it is called with `null` on
detach; in React 19 it may return a cleanup function:

```js
ref={(node) => {
  node.addEventListener('x', handler);
  return () => node.removeEventListener('x', handler);
}}
```

An inline ref is a new function on every render: React detaches and reattaches.
`useCallback` stabilises the ref.

## Lists

```js
const refs = useRef(new Map());
h('input', {
  key: id,
  ref: (node) => {
    if (node) refs.current.set(id, node);
    else refs.current.delete(id);
  }
});
```

A `Map` by identifier, never a `useRef` inside a loop.

## Forwarding a ref

In React 19, `ref` is a prop like any other:

```js
function Field({ ref, ...rest }) {
  return h('input', { ref, ...rest });
}
```

`forwardRef` still works but is no longer required. For a host node, `createElement`
extracts `ref` from `props`; for a function component, it does arrive in props.

## Exposing an API

```js
function Player({ ref }) {
  const video = useRef(null);
  useImperativeHandle(ref, () => ({
    play: () => video.current.play(),
    pause: () => video.current.pause()
  }), []);
  return h('video', { ref: video });
}
```

The parent does not see the node, only `{ play, pause }`. The handle’s dependencies decide
its freshness: `[]` freezes the closure.

## Traps

- `createRef()` in a function component: a fresh object on every render.
- Writing a ref during render: the render may be thrown away.
- A ref on a component that does not read it: `null`, with no warning.
- Two nodes sharing one object ref: the last overwrites the first.
- A node ref does not exist on the server.
- `findDOMNode` is gone in React 19: an explicit ref is the only way.
- `StrictMode` attaches, detaches, reattaches a callback ref in development.
