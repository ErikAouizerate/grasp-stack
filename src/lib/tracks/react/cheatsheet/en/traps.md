# Traps

The mistakes that survive a careful read. All of them have a mechanical cause, not a style
one.

## Closures

| Trap | Symptom | Fix |
|---|---|---|
| `setCount(count + 1)` in a timer | the value moves only once | `setCount((n) => n + 1)` |
| `useCallback(fn, [])` reads a prop | stale behaviour | list the prop |
| effect `[]` reads `props.label` | subscription on the old value | dependency or up-to-date ref |
| handler added on mount | first render’s closure | same |

## Effects

- `useEffect(async () => …)`: the promise is read as cleanup → warn, declare the async
  function inside.
- A dependency array whose size changes: warning, positional comparison unusable.
- An object literal as a dependency: the effect runs on every render.
- An effect writing a new object into the state it observes: “Maximum update depth
  exceeded”.
- A subscription without cleanup: doubled under `StrictMode`, leaked in production.
- `useLayoutEffect` on the server: warning, no DOM.
- A ref written during render: a discarded render leaves a value never displayed.

## Rendering

- `count && …` with `count = 0` renders `0`.
- An object or a function as a child: error or warning.
- A component declared inside another: new type, remounted on every render.
- A `Math.random()` key: the whole list remounts.
- `key={index}` with a moving order: state stays at the position.
- A `key` on a child instead of the `map` element: React does not see it.
- Mutating a prop: the parent and the siblings see the mutation.
- `dangerouslySetInnerHTML` with user input: injection.
- `findDOMNode`: removed in React 19, use a ref.

## State

- `useState(build())` calls `build` on every render; `useState(build)` once.
- `useState(fn)` stores `fn`’s **result**; to store the function, `useState(() => fn)`.
- Mutating an object then `setState(object)`: same reference, no render.
- `setState` right after another `setState`: the read still sees the old render.
- Initial state read from a prop does not follow prop changes.
- `defaultProps` on a function component: ignored in React 19, the prop stays `undefined`.

## Context and memoisation

- `createContext` in a render: fresh context, consumers on the default value.
- Context value recreated on every render: every consumer re-renders.
- Mutating the value instead of replacing it: no wake-up.
- `memo` with a comparator ignoring a displayed prop: frozen display.
- `memo` with recreated props: no saving.
- `useImperativeHandle(ref, fn, [])` reading a prop: stale handle.

## Controlled

- `value` without `onChange`: read-only field, warning in development.
- An `onChange` that does not write state: the keystroke is undone.
- `Number(event.target.value)` on every keystroke: `1.` becomes `1`, typing sticks.
- `event.target.value` is always a string, even for `type="number"`.

## Hydration

- `Date.now()`, `Math.random()`, `window`, `localStorage` on the first render: server HTML
  differs from the client, React re-renders the root.
- A global counter for an identifier: order differs, so does the identifier. `useId`
  derives from position.
- The HTML must match; hydration does not patch, it re-renders.

## StrictMode

In development only: components and updaters replayed, effects mounted, cleaned, remounted.
It is not a React bug: it reveals a missing cleanup, a non-idempotent effect or an impure
updater.
