# Rendering

A component is a function that returns **elements**: objects, not HTML. React compares
those objects between renders and writes only what changed into the DOM.

## An element

```js
const element = { type: 'button', key: null, props: { onClick, children: 'ok' } };
```

`createElement(type, config, …children)` — `h` in the drills — builds that object:

```js
h('button', { onClick, className: 'btn' }, 'ok');
h(Item, { id: 1 }); // component: type is the function
h('ul', null, items.map((item) => h('li', { key: item.id }, item.name)));
```

| Form | Type |
|---|---|
| `h('div')`, `h('svg')` | host node, a string |
| `h(Item)` | component, a function or a class |
| `h(Fragment, null, …)` | fragment, no node |
| `h(Ctx.Provider, { value })` | context provider |

An element is **immutable**: its props are not modified, another element is built
(`cloneElement`).

## Children

| Child | Rendered |
|---|---|
| string, number | text (numbers are displayed) |
| `0` | `0` — falsy, but displayed |
| `null`, `undefined`, `false`, `true` | nothing |
| array | flattened and concatenated, each item needs a `key` |
| element, fragment, portal | rendered |
| object, function | error or warning |

```js
h('p', null, 0);            // <p>0</p>
h('p', null, false);        // <p></p>
h('p', null, ['a', ['b']]); // <p>ab</p>
```

The classic trap: `count && h('Badge')` renders `0` when `count` is `0`. Write
`count > 0 && …`.

## Props

- A prop is read, never written: React freezes `props` in development.
- `children` is a prop like any other, `undefined` when there is nothing.
- `key` and `ref` are **not** in a host node’s `props`: `createElement` extracts them.
- An explicit `undefined` prop triggers a destructuring default, `null` does not.

```js
function Badge({ size = 'md' }) { /* size = 'md' when undefined */ }
```

React 19 removed `defaultProps` for function components.

## Children helpers

```js
Children.toArray(children);  // flattens, drops null/undefined/booleans, keeps 0 and ''
Children.count(children);    // counts slots, null included
Children.only(children);     // requires one element, throws otherwise
Children.map(children, fn);  // walks in depth, applies to every leaf
cloneElement(element, cfg);  // cfg is written over the existing props
isValidElement(value);       // false for a string, an array, a portal
```

`Children.toArray` **re-keys** children (internal prefix): keys stay stable, but they are
no longer the original strings.

## Reconciliation

On every render React compares elements by **type** then **key**, at the same position:

| Change | Effect |
|---|---|
| same type, same key | props updated, state kept |
| different type | subtree unmounts, remounts |
| different key | unmount, remount |
| different position | node moved (see “Lists and keys”) |
| identical element (same object) | render skipped |

As a result, a component declared **inside** another is a new type on every render, hence
remounted on every render.

```js
function App() {
  const Item = () => h('i', null, 'x'); // ❌ a new type on every render
  return h(Item);
}
```

## Rendering and side effects

Rendering must stay pure: no request, no DOM write, no ref mutation. A render may be
replayed, interrupted or thrown away; what must happen once belongs in an effect or a
handler.

## Server rendering

```js
import { renderToString, renderToStaticMarkup } from 'react-dom/server';

renderToString(h(App));       // "a<!-- -->b" between neighbouring texts
renderToStaticMarkup(h(App)); // "ab", no marker
```

The `<!-- -->` marker separates two text nodes so hydration finds its boundaries. No
effect runs on the server, and `useLayoutEffect` is reported there.

## Error boundaries

A render error is not caught by code: it travels to the nearest boundary, a class with
`static getDerivedStateFromError`.

```js
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { report(error, info); }
  render() { return this.state.failed ? h(Fallback) : this.props.children; }
}
```

It catches rendering, lifecycle methods and constructors — not event handlers, not
asynchronous code.
