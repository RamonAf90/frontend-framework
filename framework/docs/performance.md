# Performance Optimization

This document explains how **dot-js** improves rendering performance and ensures smooth UI updates, especially in applications with frequent state changes or large DOM trees.

The framework is designed to provide a **simple baseline render** while enabling optimizations through intelligent batching and minimal DOM updates.

---

## Core Concept

By default, dot-js **re-renders the entire virtual DOM tree** when the state changes. While this is simple and predictable, it can lead to performance issues if multiple updates happen in rapid succession.

To address this, dot-js introduces:

- **Batching of state updates** using `requestAnimationFrame`
- **Single render per animation frame** regardless of how many state changes occur
- **Iterative DOM creation** instead of recursion for building the DOM tree

This approach ensures:

- Reduced number of DOM manipulations
- Smoother UI updates
- Predictable render behavior
- Avoids deep recursive calls, which can be costly for large trees

---

## Batching Updates

When multiple state changes occur in a short time span (e.g., adding multiple todos or updating several components), dot-js ensures that **only one render happens per animation frame**.

### How it works

1. `store.setState` is called one or more times
2. Subscribers (like the render function) are **scheduled through requestAnimationFrame**
3. Only the **first call in a frame schedules a render**
4. All subsequent state updates before the next frame are **merged into that single render**

This reduces unnecessary DOM updates and improves application responsiveness.

### Example

```js
// Multiple state updates
store.setState({ todos: [...todos, todo1] });
store.setState({ todos: [...todos, todo2] });
store.setState({ todos: [...todos, todo3] });

// Only ONE render is performed
```
In the console, you should see a single "Render called" log even though multiple setState calls occurred.

---

## Iterative DOM rendering

dot-js uses an iterative approach to create the DOM tree from virtual nodes (VNodes) instead of recursion.
- Each node is processed using a stack
- Children are pushed onto the stack in reverse order to maintain correct visual order
- Event handlers, styles, and attributes are applied during node creation
- This avoids deep recursive function calls, which can be costly for large component trees

**Benefits of iteration:**
- Prevents stack overflow in deeply nested UIs
- Slightly faster processing for large DOM trees
- Keeps the framework simple and predictable

## How to Demonstrate Performance

You can test the effect by:
1. Adding several items quickly in the Todo app
2. Observing the console logs:

```
Batch update started
Batch update finished
Render called
Created DOM node: section
Created DOM node: h1
...
```

Notice that only one render occurs, demonstrating the batching optimization.

**Note:** The example Todo app is very simple in basic usage, so the performance optimization is not visually obvious. Its main purpose is to demonstrate functionality, but the batching system will become important in larger, more complex applications.
