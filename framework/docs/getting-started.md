# Getting Started

This guide walks through the minimal setup required to render a user interface
using dot-js. It focuses only on DOM rendering, without state management,
routing, or event delegation.

---

## Installation

dot-js is used locally as part of the project repository.

No external frontend frameworks are required.

---

## Basic Setup

An example HTML file must contain a root element where the application
will be rendered.

```html
<div id="app"></div>
```

---

## Importing the Framework

In your application entry file, import the required functions.

```js
import { h, renderApp } from "../framework/src/index.js";
```

---

## Creating a View

A view is a function that returns an element description.

```js
function App(ctx) {
  return h("div", null, "Hello dot-js");
}
```
The view function receives a context object (ctx) when rendered by the framework.
The context may contain:
- store: the application state store
- router: the router instance
- route: the current matched route (if routing is enabled)

---

## Rendering the Application

Use `renderApp` to mount the view into the DOM.

```js
renderApp("#app", App, { store });
```

Each time `renderApp` is called, the framework clears the root container
and renders the UI from scratch.

---

## Rendering Strategy

At this stage, dot-js uses a **full re-render strategy**:

- The entire UI tree is recreated on each render
- This keeps the rendering logic simple and predictable
- Performance optimizations are introduced later as an explicit feature

This design allows a clear performance baseline before applying optimizations.

---

## What Comes Next

After the initial DOM rendering is in place, the framework is extended with:

- Application state management
- URL-based routing
- Centralized event handling
- Performance optimizations

These features build on top of the rendering system described here.

---

## Summary

- The UI is defined as a pure function
- The framework controls the DOM
- Rendering is deterministic and easy to reason about
- More advanced features are layered on later
