# Effects

An effect synchronises the component with the outside world: DOM, network, timers,
subscriptions. It runs **after the commit**, never during rendering.

## The dependency array

| Form | Runs |
|---|---|
| `useEffect(fn)` | after every committed render |
| `useEffect(fn, [])` | on mount, cleanup on unmount |
| `useEffect(fn, [a, b])` | on mount, then when `a` or `b` changes |

The comparison is `Object.is`, item by item, **by position**:

```js
Object.is(NaN, NaN); // true  → no re-run
Object.is(0, -0);    // false → re-run
Object.is({}, {});   // false → re-run on every render
```

An array whose size changes between renders triggers a warning: positional comparison no
longer means anything.

## Cleanup

```js
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);
```

- Cleanup runs **before** the same effect’s next execution, and on unmount.
- No cleanup before a render that does not replay the effect.
- On unmount, cleanups walk down the tree: parent first, child after.
- Effects walk up: child first, parent after.

A reusable effect proves itself under `StrictMode`: React mounts, unmounts and mounts
again. If the second mount breaks, the effect is not idempotent.

## Dependency traps

```js
// ❌ object literal: a new object on every render
useEffect(() => load(filters), [filters]);

// ✅ the field that matters
useEffect(() => load(filters), [filters.query]);
```

- A missing dependency freezes the closure: the effect works on the values of the render
  that created it.
- A function received as a prop is a new object on each parent render: `useCallback`
  upstream, or move the function out of the effect.
- A setter and a `dispatch` are stable: no need to list them.
- `ref.current` may be read inside an effect; the `ref` object is stable, its property is
  not.

## Asynchrony and races

`useEffect(async () => …)` is forbidden: an async function returns a promise React would
read as cleanup. Declare the async function inside, and cancel:

```js
useEffect(() => {
  let live = true;
  api(id).then((value) => { if (live) setData(value); });
  return () => { live = false; };
}, [id]);
```

`AbortController` goes further: it cancels the transport, not only the write.

## `useLayoutEffect`

Runs synchronously after DOM mutations and **before paint**: measure, reposition, focus
without a flash. It does not run on the server, where React reports it.

| Hook | Moment | Use |
|---|---|---|
| `useLayoutEffect` | before paint, blocking | measurement, visual correction |
| `useEffect` | after paint | network, subscription, logging |

## Effect or not?

An effect is for the **outside world**. What is computed from props and state is computed
during render:

```js
// ❌ one render behind, two sources of truth
const [visible, setVisible] = useState([]);
useEffect(() => setVisible(items.filter(f)), [items, f]);

// ✅ derived
const visible = items.filter(f);
```

Three legitimate exceptions: synchronise an external widget, subscribe to a source, send
an event to a system that is not React.
