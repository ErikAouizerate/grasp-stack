# Hooks

A hook is a function that attaches to a component’s slot in the tree. React maps hooks
**by call position**, never by name.

## The rules

1. Call hooks at the **top level** of a component or of another hook.
2. Never inside a condition, a loop, a `try` or after an early `return`.
3. The number and order must be identical on every render.

```js
function Bad({ on }) {
  if (on) useState(0);      // ❌ one render out of two has an extra hook
  return null;
}

function Good({ on }) {
  const [value] = useState(0); // ✅ always called
  return on ? value : null;
}
```

A violation produces “Rendered more hooks than during the previous render” (or “fewer
hooks”) on the next render, not at the faulty call.

## The surface

| Hook | Role | Stable |
|---|---|---|
| `useState(init)` | value + setter | setter stable |
| `useReducer(reduce, init)` | state + `dispatch` | `dispatch` stable |
| `useRef(init)` | mutable box `{ current }` | object stable |
| `useEffect(fn, deps)` | effect after paint | — |
| `useLayoutEffect(fn, deps)` | effect before paint | — |
| `useMemo(fn, deps)` | cache a value | — |
| `useCallback(fn, deps)` | cache a function | — |
| `useContext(ctx)` | read a context | — |
| `useId()` | stable identifier per slot | — |
| `useTransition()` | `[isPending, startTransition]` | — |
| `useDeferredValue(v)` | delayed copy | — |
| `useImperativeHandle(ref, fn, deps)` | API exposed through a ref | — |
| `useSyncExternalStore(sub, snap)` | external store without tearing | — |

## `useState`

```js
const [count, setCount] = useState(0);
const [state, setState] = useState(() => build()); // lazy initialiser
```

- A **function** argument is an initialiser: it is called once, on mount.
- `useState(build())` evaluates `build()` on every render and discards the result after the
  first.
- The setter **replaces** the value, it does not merge like a class `setState`.
- `Object.is` decides the bailout: same value, no render.

```js
setCount(count + 1);       // reads the render snapshot
setCount((n) => n + 1);    // reads the queued value, applied later
```

To store a function in state: `useState(() => fn)`.

## `useRef`

```js
const ref = useRef(null);
ref.current = node;   // no render
```

- The object is stable, `current` is free.
- The argument is evaluated on every render, but only read on mount.
- Do not mutate a ref during render: a render may be thrown away.

## Custom hooks

A custom hook is a function calling hooks. Its state belongs to the calling component:
two calls, two states.

```js
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  return [on, () => setOn((value) => !value)];
}
```

A hook returning an object literal hands back a fresh object on every render: memoise it
or expose fields, or consumers’ dependencies move for no reason.

## `useId`

A stable identifier per slot, identical on the server render and at hydration. It serves
`htmlFor`, `aria-describedby`, `aria-labelledby` — not a list key, not an application
identifier.
