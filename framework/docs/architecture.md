# Architecture overview

This document explains the internal architecture of **dot-js**, including key modules, data flow, and interactions.

---

## Core principles

- **Declarative UI**: Application code describes the UI with functions.
- **Centralized rendering**: The framework controls all DOM updates.
- **Reactive state**: State changes automatically trigger re-renders.
- **Event delegation**: All event handling is centralized for efficiency.
- **Explicit side effects**: HTTP and routing are managed outside UI rendering.

---

## Folder structure
```
framework/src/
├── core/
│ ├── createElement.js # Virtual node creation (h, text)
│ ├── component.js # Component base & lifecycle
│ └── render.js # DOM rendering, props, events
├── state/
│ ├── store.js # Global reactive state
│ └── subscriptions.js # Observer pattern
├── router/
│ ├── router.js # Route definitions
│ └── history.js # URL & navigation handling
├── events/
│ ├── eventManager.js # Synthetic event wrapper
│ └── delegation.js # Central event dispatch
├── http/
│ └── httpClient.js # Fetch wrapper integrated with state
└── index.js # Public API
```

---

## Rendering Pipeline

1. **View function** returns virtual nodes (`h()`, `text()`).
2. **Renderer (`renderApp`)** converts VNodes into real DOM nodes.
3. **Props applied** (`applyProps`) including styles and event handlers (`__dotEvents`).
4. **Children rendered recursively**.
5. **Reactive subscriptions** trigger re-renders on state or route changes.
6. **Performance**: Re-renders can be batched using `requestAnimationFrame`. Todo app is too simple to show significant gains.

---

## State Management

- `store.js` provides global, reactive state with:
  - Immutable updates
  - Property-level access (`getProperty` / `setProperty`)
  - Subscriptions for automatic UI updates
  - Optional persistence (`localStorage`)
- **Flow:** `store.setState() → notify subscribers → renderApp()`

---

## Event Handling

- Declared in VNode props (`onClick`, `onInput`, etc.).
- Stored on DOM nodes in `__dotEvents`.
- Centralized delegation: single listener per type on the root.
- Synthetic events provide consistent API (`preventDefault`, `stopPropagation`).

---

## Routing

- Managed via `router.js` + `history.js`.
- Supports named routes, back/forward navigation, and subscriptions.
- Route changes update state → triggers re-render.

---

## HTTP Requests

- `httpClient.js` wraps `fetch` and integrates with global state.
- Stores `loading`, `error`, `data` under a specific key.
- Components **do not call `fetch` directly**.
- Enables shared, consistent request state.

---

## Summary

- Modular, reactive architecture: rendering, state, events, routing, HTTP are separated.
- UI updates are **data-driven** from state changes.
- Centralized control ensures predictable, testable behavior.
- Performance optimizations exist but are not visible in simple apps like Todo.

