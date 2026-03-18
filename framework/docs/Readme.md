# dot-js Frontend Framework

## Overview

dot-js is a minimal, declarative frontend framework built for educational purposes.
It demonstrates how a modern SPA framework works internally without using any
external libraries, bundlers, or build steps.

Key principles:
- ES Modules only
- No build tools
- Declarative UI
- Centralized rendering
- Global reactive state
- URL-based routing

---

## Running the Example

Because ES Modules cannot be loaded via `file://`, the project **must** be served over HTTP.

From the project root:

```bash
npx serve
```

Then open:

```
http://localhost:3000/example/
```

This is the **correct and expected** way to run the example application for this project.

---

## Rendering Model

Rendering is controlled entirely by the framework.

```js
renderApp(root, view, { store, router } = {})
```

- `root` is a DOM element or a CSS selector string; it is cleared on every render
- `view` is a function returning VNodes (it receives a context `{ store, router, route }` when store/router are passed in the third argument)
- The DOM is rebuilt from scratch each time

This approach prioritizes correctness and predictability over performance optimizations.

renderApp owns the render loop.
When a store or router is passed, the framework automatically subscribes
and re-renders the application when state or route changes.
Application code must not manually call renderApp inside subscriptions.

---

## Virtual DOM (VNode)

dot-js uses a lightweight virtual node representation.

Types:
- `dot-js.element`
- `dot-js.text`

Created via:

```js
h('div', null, 'Hello')
text('Hello')
```

Application code never touches the real DOM directly.

---

## Event Handling

Event handlers are declared in element props:

```js
h('button', { onClick: handler }, 'Click')
```

Internally:
- One listener per event type is attached to the root
- Events are delegated upward
- Handlers are stored on DOM nodes
- A synthetic event wrapper is provided

No `addEventListener` is used in application code.

---

## State Management

Global state is created using:

```js
createStore(initialState, { persist: true })
```

Features:
- Immutable updates
- Subscription-based reactivity
- Optional localStorage persistence
- Dot-notation property access

State updates trigger re-renders via subscriptions.

---

## Routing

Routing is URL-based and built on the History API.

```js
createRouter([{ path: '/', name: 'home' }])
```

Features:
- Named routes
- Dynamic parameters
- Back/forward support
- Subscription model

Routing does not reload the page.

---

## HTTP Utilities

Remote data fetching is handled centrally:

```js
fetchResource(store, 'todos', url)       // optional 4th arg: fetch options (method, headers, body, etc.)
```

Request state shape:

```js
{
  loading: boolean,
  error: string | null,
  data: any
}
```

Data is stored in application state and shared across components.

---

## Design Constraints

The framework intentionally avoids:
- Direct DOM access
- Class-based components
- Implicit magic
- Hidden side effects

Everything is explicit, inspectable, and debuggable.

---

## Scope

This framework is **not production-ready**.
It exists to demonstrate:
- How frameworks work internally
- How rendering, state, routing, and events interact
- How SPA architecture can be built from first principles
