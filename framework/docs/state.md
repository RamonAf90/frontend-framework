# State Management

The dot-js framework provides a reactive state management system that enables you to manage application state globally, share state between components and pages, and persist state across browser sessions.

## Architecture and Design Principles

The state management system is built on the **observer pattern**, providing a reactive programming model where components can subscribe to state changes and automatically update when the state changes.

### Key Design Principles

1. **Immutable State Updates**: State is always cloned before being returned or updated, preventing accidental mutations and ensuring predictable behavior.

2. **Reactive Subscriptions**: Components subscribe to state changes and are automatically notified when the state updates, enabling automatic UI re-rendering.

3. **Optional Persistence**: State can optionally be persisted to `localStorage`, allowing application state to survive browser sessions.

4. **Deep Cloning**: State is deep-cloned to prevent external mutations, ensuring that modifications to returned state don't affect the internal store.

5. **Change Detection**: The system only notifies subscribers when the state actually changes, using deep comparison to avoid unnecessary updates.

## Creating a Store

Create a global state store using the `createStore` function:

```javascript
import { createStore } from '../framework/src/index.js';

const store = createStore({
  count: 0,
  user: {
    name: 'John Doe',
    email: 'john@example.com'
  },
  todos: []
});
```

### Store Options

You can configure the store with optional settings:

```javascript
const store = createStore(initialState, {
  persist: true,              // Enable persistence (uses default key)
  persistKey: 'my-app-state'  // Custom localStorage key
});

// Or use a string shorthand for the key:
const store = createStore(initialState, {
  persist: 'my-custom-key'    // Enable persistence with custom key
});
```

**Options:**
- `persist` (boolean | string): If `true`, persists state to localStorage with default key. If a string, uses that as the key.
- `persistKey` (string): Custom key for localStorage (defaults to `'dotjs-store'`). Only used if `persist` is `true`.

## Store API

### `getState()`

Get the current state. Returns a deep clone to prevent direct mutations.

```javascript
const state = store.getState();
console.log(state.count); // 0
```

**Returns:** Deep-cloned copy of the current state.

### `setState(update)`

Update the state. Accepts either a new state object or a function that receives the current state and returns the new state.

```javascript
// Update with a new object
store.setState({
  count: 1,
  user: { name: 'Jane Doe', email: 'jane@example.com' },
  todos: []
});

// Update with a function (recommended for complex updates)
store.setState(currentState => ({
  ...currentState,
  count: currentState.count + 1
}));
```

**Parameters:**
- `update` (Object | Function): New state object or function `(currentState) => newState`

**Behavior:**
- Notifies all subscribers if the state changed
- Persists to localStorage if persistence is enabled
- Performs deep comparison to avoid unnecessary notifications

### `subscribe(callback)`

Subscribe to state changes. The callback receives the new state and the old state.

```javascript
const unsubscribe = store.subscribe((newState, oldState) => {
  console.log('State changed:', newState);
  console.log('Previous state:', oldState);
  
  // Update UI or perform side effects
  updateUI(newState);
});

// Later, unsubscribe
unsubscribe();
```

**Parameters:**
- `callback` (Function): Function called with `(newState, oldState)` when state changes

**Returns:** Unsubscribe function

### `getProperty(key)`

Get a specific property from the state using dot notation.

```javascript
const userName = store.getProperty('user.name');
const userEmail = store.getProperty('user.email');
const count = store.getProperty('count');
```

**Parameters:**
- `key` (string): Property key supporting dot notation (e.g., `'user.name'`)

**Returns:** Property value or `undefined` if not found

### `setProperty(key, value)`

Update a specific property in the state using dot notation.

```javascript
store.setProperty('user.name', 'Jane Doe');
store.setProperty('count', 42);
store.setProperty('todos.0.completed', true); // Update nested array item
```

**Parameters:**
- `key` (string): Property key supporting dot notation
- `value` (*): New value for the property

**Behavior:**
- Creates nested objects if they don't exist
- Updates the state and notifies subscribers
- Persists to localStorage if enabled

### `clearSubscriptions()`

Clear all subscriptions. Useful for cleanup.

```javascript
store.clearSubscriptions();
```

## Sharing State Between Components

The store is a singleton-like instance that can be shared across all components and pages. Simply import and use the same store instance:

```javascript
// store.js
import { createStore } from '../framework/src/index.js';

export const appStore = createStore({
  user: null,
  theme: 'light',
  settings: {}
}, { persist: true });

// ComponentA.js
import { appStore } from './store.js';

function ComponentA() {
  const state = appStore.getState();
  return h('div', {}, `Current theme: ${state.theme}`);
}

// ComponentB.js
import { appStore } from './store.js';

function ComponentB() {
  appStore.subscribe((newState) => {
    // React to state changes
    console.log('Theme changed to:', newState.theme);
  });
  
  return h('button', {
    onClick: () => appStore.setProperty('theme', 'dark')
  }, 'Toggle Theme');
}
```

## Sharing State Between Pages

State shared between pages works the same way as sharing between components. Since the store is global, all pages that import and use the same store instance will have access to the same state:

```javascript
// store.js - Shared across all pages
import { createStore } from '../framework/src/index.js';

export const appStore = createStore({
  user: null,
  cart: [],
  preferences: {}
}, { persist: 'my-app-store' });

// home-page.js
import { appStore } from './store.js';

function HomePage() {
  const state = appStore.getState();
  return h('div', {}, `Welcome, ${state.user?.name || 'Guest'}`);
}

// cart-page.js
import { appStore } from './store.js';

function CartPage() {
  const state = appStore.getState();
  return h('div', {}, `Cart items: ${state.cart.length}`);
}
```

When using routing, the router can integrate with the store to update state based on URL changes, and the store can trigger navigation, ensuring state and URL stay in sync.

## Persistent State

Enable persistence to save state to `localStorage` and restore it when the application loads:

```javascript
const store = createStore({
  user: null,
  preferences: {
    theme: 'light',
    language: 'en'
  }
}, {
  persist: true,  // Persist to localStorage
  persistKey: 'my-app-state'  // Optional: custom key
});
```

**Behavior:**
- On initialization, the store attempts to load state from `localStorage`
- If stored state exists, it's merged with the initial state (stored state takes precedence)
- On every state update, the state is saved to `localStorage`
- Errors during save/load are caught and logged as warnings

**Important Notes:**
- Only JSON-serializable data can be persisted (no functions, dates, etc.)
- The state is merged with initial state on load, so new properties in initial state are preserved
- If localStorage is unavailable or quota is exceeded, errors are handled gracefully

## Integration with Rendering

To make components reactive to state changes, subscribe to the store in your render function:

```javascript
import { appStore } from './store.js';
import { renderApp, h } from '../framework/src/index.js';

function App() {
  const state = appStore.getState();
  
  return h('div', {},
    h('h1', {}, `Count: ${state.count}`),
    h('button', {
      onClick: () => appStore.setState(s => ({ ...s, count: s.count + 1 }))
    }, 'Increment')
  );
}

// Subscribe to state changes and re-render
appStore.subscribe(() => {
  renderApp("#app", App, { store });
});

// Initial render
renderApp("#app", App, { store });

```

You can also pass a CSS selector: `renderApp('#app', App)` instead of `renderApp(document.getElementById('app'), App)`.

## Best Practices

### 1. Use Function Updates for Complex State

When updating state based on previous state, use function updates:

```javascript
// Good
store.setState(currentState => ({
  ...currentState,
  count: currentState.count + 1,
  todos: [...currentState.todos, newTodo]
}));

// Avoid (may have race conditions)
const state = store.getState();
store.setState({
  ...state,
  count: state.count + 1
});
```

### 2. Unsubscribe When Components Unmount

Always clean up subscriptions to prevent memory leaks:

```javascript
let unsubscribe;

function setupComponent() {
  unsubscribe = store.subscribe((newState) => {
    updateComponent(newState);
  });
}

function cleanupComponent() {
  if (unsubscribe) {
    unsubscribe();
  }
}
```

### 3. Use Dot Notation for Nested Updates

For updating nested properties, use `setProperty` instead of spreading:

```javascript
// Good
store.setProperty('user.name', 'Jane Doe');

// More verbose
store.setState(state => ({
  ...state,
  user: {
    ...state.user,
    name: 'Jane Doe'
  }
}));
```

### 4. Structure State Thoughtfully

Organize your state in a logical structure that makes it easy to access and update:

```javascript
// Good structure
const store = createStore({
  user: {
    profile: { name: '', email: '' },
    preferences: { theme: 'light' }
  },
  ui: {
    loading: false,
    errors: []
  },
  data: {
    items: [],
    selectedItem: null
  }
});

// Easy to access
const userName = store.getProperty('user.profile.name');
store.setProperty('ui.loading', true);
```

### 5. Use Persistence Selectively

Only persist state that should survive page reloads:

```javascript
// Persistent store for user data, preferences
const persistentStore = createStore({
  user: null,
  preferences: {}
}, { persist: true });

// Non-persistent store for temporary UI state
const uiStore = createStore({
  modalOpen: false,
  currentView: 'list'
});
```

### 6. Keep State Minimal

Store only what's necessary. Avoid storing computed values or data that can be derived:

```javascript
// Good - store source data
store.setState({
  todos: [
    { id: 1, text: 'Task 1', completed: false },
    { id: 2, text: 'Task 2', completed: true }
  ]
});

// Compute derived data when needed
const completedCount = store.getState().todos.filter(t => t.completed).length;

// Avoid - storing computed values
store.setState({
  todos: [...],
  completedCount: 5  // This should be computed
});
```

### 7. Handle Errors Gracefully

Always handle potential errors when working with state, especially with persistence:

```javascript
try {
  store.setState(newState);
} catch (error) {
  console.error('Failed to update state:', error);
  // Handle error appropriately
}
```

## Examples

### Counter Application

```javascript
import { createStore, renderApp, h } from '../framework/src/index.js';

const store = createStore({ count: 0 });

function Counter() {
  const state = store.getState();
  
  return h('div', {},
    h('h1', {}, `Count: ${state.count}`),
    h('button', {
      onClick: () => store.setState(s => ({ ...s, count: s.count + 1 }))
    }, 'Increment'),
    h('button', {
      onClick: () => store.setState(s => ({ ...s, count: s.count - 1 }))
    }, 'Decrement'),
    h('button', {
      onClick: () => store.setProperty('count', 0)
    }, 'Reset')
  );
}

store.subscribe(() => {
  renderApp("#app", App, { store });
});

renderApp("#app", App, { store });
```

### Todo List with Persistence

```javascript
import { createStore, renderApp, h } from '../framework/src/index.js';

const store = createStore({
  todos: [],
  filter: 'all'
}, { persist: 'todos-app' });

function TodoApp() {
  const state = store.getState();
  const filteredTodos = state.filter === 'all'
    ? state.todos
    : state.todos.filter(t => 
        state.filter === 'active' ? !t.completed : t.completed
      );

  return h('div', {},
    h('input', {
      type: 'text',
      placeholder: 'Add todo...',
      onKeyPress: (e) => {
        if (e.key === 'Enter') {
          const newTodo = {
            id: Date.now(),
            text: e.target.value,
            completed: false
          };
          store.setState(s => ({
            ...s,
            todos: [...s.todos, newTodo]
          }));
          e.target.value = '';
        }
      }
    }),
    h('div', {}, filteredTodos.map(todo =>
      h('div', { key: todo.id },
        h('input', {
          type: 'checkbox',
          checked: todo.completed,
          onChange: () => {
            store.setState(s => ({
              ...s,
              todos: s.todos.map(t =>
                t.id === todo.id ? { ...t, completed: !t.completed } : t
              )
            }));
          }
        }),
        h('span', {}, todo.text)
      )
    )),
    h('div', {},
      h('button', {
        onClick: () => store.setProperty('filter', 'all')
      }, 'All'),
      h('button', {
        onClick: () => store.setProperty('filter', 'active')
      }, 'Active'),
      h('button', {
        onClick: () => store.setProperty('filter', 'completed')
      }, 'Completed')
    )
  );
}

store.subscribe(() => {
  renderApp("#app", App, { store });
});

renderApp("#app", App, { store });

```
