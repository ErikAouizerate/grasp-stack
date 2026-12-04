# Context

Context carries a value through a subtree without passing it prop by prop.

```js
const Theme = createContext('light');

h(Theme.Provider, { value: 'dark' }, h(App)); // React 18 and 19
h(Theme, { value: 'dark' }, h(App));           // React 19
useContext(Theme);                             // read
```

## Default value

| Situation | Value read |
|---|---|
| no provider | `createContext`’s value |
| provider with a value | that value |
| provider with `undefined` | `undefined`, **not** the default |
| two nested providers | the nearest |

The default is a net for a tree with no provider: it is not a merge or a fallback when the
value is `null` or `undefined`. A consumer requiring a provider should check and fail
clearly.

## Identity and propagation

Context compares values with `Object.is`, like a prop:

```js
// ❌ fresh object on every render: every consumer re-renders
h(Ctx.Provider, { value: { user, setUser } }, children);

// ✅ same reference while user does not change
const value = useMemo(() => ({ user, setUser }), [user]);
h(Ctx.Provider, { value }, children);
```

What wakes a consumer:

| Change | Consumer |
|---|---|
| context value | re-renders, even under `memo` |
| parent props | re-renders if its element is rewritten, not because of context |
| local state | re-renders itself |
| identical value | does not re-render |

`memo` does not shield from context: it is a separate render dependency. Conversely, `memo`
on a consumer works when the value and props are stable.

## Split it

Each context is a distinct dependency. A context carrying a recreated object wakes
everyone, including components reading only a setter.

```js
const UserContext = createContext(null);
const UserActionsContext = createContext(null); // a button listens only to this one
```

Three tools, in order:

1. move state lower, to shrink the re-rendering subtree;
2. split contexts (value / write);
3. memoise the value.

Context has **no selector**: it broadcasts the whole value. For very frequent updates or
per-field reads, an external store with `useSyncExternalStore` is the right tool.

## Portals, Suspense, boundaries

Context follows the **React tree**, not the DOM: a portal, content suspended behind
`Suspense`, an error boundary all read the providers placed above them.

## Traps

- `createContext` in a component body: a fresh context on every render, consumers fall back
  to the default.
- Two module copies in the bundle: two distinct contexts, despite the same name.
- Mutating the value instead of replacing it: `Object.is` sees nothing, no render.
- Server components do not read client contexts: they receive props.
