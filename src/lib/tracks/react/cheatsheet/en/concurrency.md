# Concurrency

React may interrupt, abandon and resume a render. What is **urgent** goes first; what is
**non-urgent** waits.

## Transitions

```js
const [isPending, startTransition] = useTransition();

function onChange(value) {
  setQuery(value);                          // urgent: the field
  startTransition(() => setResults(value)); // non-urgent: the list
}
```

| | Urgent update | Transition |
|---|---|---|
| trigger | direct `setState` | `startTransition` |
| interrupted | no | yes |
| priority | high | low |
| suspends | shows the fallback | keeps the previous interface |
| `isPending` | false | true until commit |

A transition is not a delay: the setter runs immediately, the render is deprioritised. It
does not survive an `await`: `startTransition` must wrap the call after the wait.

## `useDeferredValue`

```js
const deferred = useDeferredValue(query);
const rows = useMemo(() => filter(all, deferred), [deferred, all]);
```

The deferred value follows the real one but may lag during an urgent render. It defers a
**computation**, never the displayed value of a field.

| Deferred value over | Effect |
|---|---|
| a string, a number | the heavy render waits |
| an object literal | changes on every render, useless |
| a controlled field | the field seems to stick |

## `Suspense`

```js
const Chart = lazy(() => import('./Chart').then((m) => ({ default: m.Chart })));
h(Suspense, { fallback: h(Spinner) }, h(Chart));
```

| Situation | Display |
|---|---|
| first mount | the fallback, then the content |
| urgent update | the fallback |
| update in a transition | the previous interface |
| nested boundaries | the nearest one captures the suspension |

`lazy` keeps the promise and the module: a remount reloads nothing. Declared in a render,
it re-suspends every time. A promise passed to `use` must be stable for the same reason.

## Actions and forms

```js
const [state, formAction, isPending] = useActionState(async (prev, formData) => {
  return save(Object.fromEntries(formData));
}, initial);
h('form', { action: formAction }, …);
```

`useFormStatus()` reads the **parent** form: called in the component rendering the `<form>`,
it sees nothing. `useOptimistic` projects a state before the answer; if the action fails,
the projection is dropped.

## Portals

```js
createPortal(child, domNode);
```

The content mounts elsewhere in the DOM but stays in the React tree: contexts, events and
boundaries follow the React parent. A click in a portal bubbles to the parent’s `onClick`.

## Errors

An error boundary catches rendering, lifecycle methods and constructors. Not event
handlers, not promises, not timers. It remains a class:

```js
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? h(Fallback) : this.props.children; }
}
```

## `useId`

A stable identifier per slot, identical on the server and at hydration: `htmlFor`,
`aria-describedby`. Not a list key, not an application identifier.

## Server rendering and hydration

`renderToString` serialises HTML; at hydration React compares the first client render with
that HTML. A difference is reported and React 19 re-renders the root on the client: the
page ends up correct, but the server work and component state are lost. The HTML must
therefore match, which rules out client-dependent values (`Date.now`, `Math.random`,
`window`) on the first render.
