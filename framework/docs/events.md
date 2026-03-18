# Event Handling

This document explains how **dot-js** manages user interactions and events.
The goal of the framework is to let developers *declare* event behavior on elements,
while the framework handles listening, delegation, and propagation internally.

dot-js follows a **centralized, framework-driven approach** instead of relying on
manual `addEventListener` usage.

---

## Core Concept

In dot-js, developers **do not attach event listeners directly to DOM elements**.

Instead:

1. Event handlers are declared when creating elements
2. The framework stores these handlers internally
3. A single root listener delegates events efficiently

This approach provides:

- Predictable behavior
- Improved performance
- Built-in support for `preventDefault` and `stopPropagation`

---

## Declaring Event Handlers

Event handlers are passed as part of the element `props` using the
`onEventName` convention.

```js
h("button", { onClick: handleClick }, "Click me");
```

## Supported Event Types

Common supported events include:

- `onClick`
- `onSubmit`
- `onInput`
- `onChange`
- `onFocus`
- `onBlur`
- `onKeyDown`
- `onKeyUp`

Any supported DOM event can be used by prefixing the event name with `on`.

---

## Event Delegation

dot-js uses **event delegation** instead of attaching listeners to each element.

### How it works

1. A single listener is attached to the application root
2. When an event occurs, the framework walks up the DOM tree
3. Matching event handlers are executed in order
4. Propagation can be stopped explicitly

### Example

```js
function App() {
  return h(
    "div",
    null,
    h(
      "button",
      {
        onClick: (e) => {
          e.preventDefault();
          console.log("Button clicked");
        }
      },
      "Click Me"
    )
  );
}
```
Only one native listener exists, but multiple elements can respond to events.

---

## Synthetic Event Object

dot-js provides a **synthetic event object** that wraps the native browser event.
This ensures consistent behavior across browsers and a simpler, more predictable API.

---

### Available Properties

- `target`  
  The element that originally triggered the event

- `currentTarget`  
  The element currently handling the event during propagation

- `type`  
  The event type (for example `"click"` or `"submit"`)

- `nativeEvent`  
  The original browser event object

---

### Methods

- `preventDefault()`  
  Prevents the default browser behavior

- `stopPropagation()`  
  Stops the event from bubbling to parent elements

---

### Example

```js
h("form", {
  onSubmit: (e) => {
    e.preventDefault();
    console.log("Form submitted");
  }
});
```

---

## Nested and Multiple Events

Event handlers can be declared on any element, including nested elements.

```js
h(
  "div",
  null,
  h("button", { onClick: () => console.log("First") }, "Button 1"),
  h("button", { onClick: () => console.log("Second") }, "Button 2")
);
```
Each handler is managed by the same centralized system.

---

## Custom Events

dot-js supports custom events dispatched through the framework.

```js
emit(element, "customEvent", { message: "Hello" });
```

Handlers can listen to custom events like any other event.

```js
h("div", {
  onCustomEvent: (e) => {
    console.log(e.nativeEvent.detail.message);
  }
});
```