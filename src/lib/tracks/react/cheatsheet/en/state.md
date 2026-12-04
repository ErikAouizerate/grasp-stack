# State

State is the component’s memory: a value that survives renders and whose change schedules
a new render.

## One snapshot per render

```js
function Counter() {
  const [count, setCount] = useState(0);
  return h('button', { onClick: () => {
    setCount(count + 1); // reads 0
    setCount(count + 1); // still reads 0
  } }, count);
}
```

Every render captures a snapshot: `count` does not move inside the handler’s scope, even
after `setCount`. To chain, use the functional form:

```js
setCount((n) => n + 1); // the queued value
```

## Batching

Since React 18 updates are batched automatically, everywhere: React handlers, `setTimeout`,
promises, native events. Two setters in the same tick make one commit.

```js
setA(1);
setB(2);          // one render
a;                // the old value: the render has not happened
```

`flushSync(() => setCount(1))` forces the commit immediately — rarely useful, costly when
generalised.

## Bailout

`Object.is(newValue, currentValue)` true → no render. Consequences:

- `setState(state)` with a mutated object does not re-render: a new object is required.
- `setItems([...items])` always re-renders: the reference is fresh.
- A reducer returning the received state bails out without a render.

## Immutability

```js
// ❌ mutation, same reference
items.push(next);
setItems(items);

// ✅ new object / array
setItems([...items, next]);
setUser((user) => ({ ...user, name }));
setUser((user) => ({ ...user, address: { ...user.address, city } }));
```

Every touched level must be recreated: an outer spread that keeps the same nested object
fails the identity comparison.

## Derived state

What can be computed from props or state **during render** is not state:

```js
const visible = items.filter((item) => item.active);
const total = rows.reduce((sum, row) => sum + row.amount, 0);
```

Copying it into state creates a second source of truth, one render behind, which drifts as
soon as the first one changes.

## Syncing state to a prop

Two spellings, two behaviours:

```js
// ❌ one intermediate render with the old value
useEffect(() => setDraft(text), [text]);

// ✅ adjust during render, before the commit
const [draft, setDraft] = useState(text);
const [seen, setSeen] = useState(text);
if (text !== seen) {
  setSeen(text);
  setDraft(text);
}
```

The condition must stay stable, otherwise “Too many re-renders”. To reset a whole subtree,
a `key` is simpler: new component, fresh state.

## `useReducer`

For a transition touching several fields at once:

```js
const reduce = (state, action) => {
  if (action.type === 'add') return [...state, action.id];
  if (action.type === 'remove') return state.filter((id) => id !== action.id);
  return [];
};
const [ids, dispatch] = useReducer(reduce, []);
```

A reducer is **pure**: `(state, action) => nextState`, no side effect, no reading another
piece of state. It gets everything it needs from the action.

## Controlled or not

| | Controlled | Uncontrolled |
|---|---|---|
| value | `value` + `onChange` | `defaultValue`, read from the node |
| truth | state | the DOM |
| render | on every keystroke | none |

A controlled field without a setter cannot change: the state value is reapplied on every
keystroke. `event.target.value` is always a string, even for `type="number"`.

## Stale closures

A function created in a render keeps that render’s values. That is wrong inside a handler
added once, a `setInterval`, a promise. Three tools:

```js
setCount((n) => n + 1);          // the queued value
const latest = useRef(value);    // a box kept up to date
useEventCallback(fn)             // stable identity, current target
```
