# DOM Manipulation

This document explains how dot-js handles DOM creation and manipulation.
The goal of the framework is to let developers *describe* the UI using JavaScript,
while the framework takes full responsibility for interacting with the real DOM.

dot-js follows a **declarative, framework-driven approach**, not an imperative DOM API.

---

## Core Concept

In dot-js, developers do not manually query or manipulate DOM elements.
Instead, they describe the UI structure using helper functions, and the framework
handles DOM creation and updates.

The DOM layer is built on three core ideas:

1. Virtual element descriptions (VNode)
2. Pure rendering logic
3. Reusable functional components

---

## Creating Elements

Elements are created using the `h` function.

```js
h(tag, props, ...children)
```

### Parameters

- `tag`
  - A string representing an HTML tag (e.g. `"div"`, `"button"`)
  - Or a component function
- `props`
  - An object containing attributes, styles, and event handlers
- `children`
  - Nested elements, text, or arrays of elements

### Example

```js
h(
  "div",
  { class: "card" },
  h("h2", null, "Title"),
  h("p", null, "Description")
);
```

---

## Text Nodes

Text content is represented explicitly using the `text` helper.

```js
text("Hello world");
```

This allows the renderer to clearly distinguish between element nodes
and text nodes.

---

## Nesting Elements

Children can be nested freely, including arrays of elements.

```js
h(
  "ul",
  null,
  items.map(item => h("li", null, item))
);
```

Nested arrays are automatically flattened by the framework.

---

## Attributes and Styles

### Attributes

Any property that is not a special key is treated as an HTML attribute.

```js
h("input", { type: "text", placeholder: "Your name" });
```

### Styles

Inline styles are passed as an object.

```js
h("div", {
  style: {
    backgroundColor: "black",
    color: "white"
  }
});
```

---

## Component Usage

Components are plain functions that return elements.

```js
function Button({ label }) {
  return h("button", null, label);
}
```

Components can be reused and nested like native elements.

---

## What dot-js Avoids

dot-js intentionally avoids:

- `document.getElementById`
- `querySelector`
- Imperative DOM manipulation in application code
- Direct DOM mutation outside the renderer

All DOM interaction is centralized inside the framework.

---

## Summary

- The UI is described using JavaScript functions
- The framework owns all DOM creation and updates
- Components are reusable and predictable
- Application code remains clean and declarative
