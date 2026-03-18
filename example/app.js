// example/app.js

import {
  h,
  renderApp,
  createStore,
  createRouter,
  fetchResource
} from "../framework/src/index.js";

/* -----------------------------
   Application State
----------------------------- */

const store = createStore(
  {
    // todos are stored as a plain array in app state (persisted)
    todos: [],
    filter: "all",

    // http request state will live under this key
    todosRequest: null
  },
  { persist: true }
);

/* -----------------------------
   Initial HTTP fetch (only if no persisted todos)
----------------------------- */

async function loadInitialTodosIfNeeded() {
  const state = store.getState();

  // If persisted todos exist, don't overwrite them.
  if (Array.isArray(state.todos) && state.todos.length > 0) return;

  try {
    const data = await fetchResource(
      store,
      "todosRequest",
      "https://jsonplaceholder.typicode.com/todos?_limit=3"
    );

    // Map API data to our internal todo shape
    const mapped = (Array.isArray(data) ? data : []).map((t) => ({
      id: t.id,
      text: t.title,
      completed: Boolean(t.completed)
    }));
        store.setProperty("todos", mapped);
  } catch (err) {
    // fetchResource already stored error in todosRequest
  }
}

loadInitialTodosIfNeeded();


/* -----------------------------
   Routing
----------------------------- */

const router = createRouter([
  { path: "/", name: "all" },
  { path: "/active", name: "active" },
  { path: "/completed", name: "completed" }
]);

router.subscribe((match) => {
  if (match && match.route?.name) {
    store.setProperty("filter", match.route.name);
  }
});

/* -----------------------------
   Components
----------------------------- */

function TodoItem({ todo }) {
  return h(
    "li",
    null,
    h("input", {
      type: "checkbox",
      checked: todo.completed,
      onChange: () => toggleTodo(todo.id)
    }),
    h(
      "span",
      {
        style: {
          textDecoration: todo.completed ? "line-through" : "none"
        }
      },
      todo.text
    ),
    h(
      "button",
      {
        onClick: () => removeTodo(todo.id)
      },
      "✕"
    )
  );
}

function TodoList({ todos }) {
  return h(
    "ul",
    null,
    todos.map((todo) => TodoItem({ todo }))
  );
}

function Filters() {
  return h(
    "nav",
    null,
    FilterLink("all", "/"),
    FilterLink("active", "/active"),
    FilterLink("completed", "/completed")
  );
}

function FilterLink(name, path) {
  return h(
    "a",
    {
      href: path,
      onClick: (e) => {
        e.preventDefault();
        router.navigate(path);
      },
      style: {
        marginRight: "10px",
        fontWeight: store.getState().filter === name ? "bold" : "normal"
      }
    },
    name
  );
}

/* -----------------------------
   Actions
----------------------------- */

function addTodo(textValue) {
  store.setState((state) => ({
    ...state,
    todos: [
      ...state.todos,
      {
        id: Date.now(),
        text: textValue,
        completed: false
      }
    ]
  }));
}

function toggleTodo(id) {
  store.setState((state) => ({
    ...state,
    todos: state.todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    )
  }));
}

function removeTodo(id) {
  store.setState((state) => ({
    ...state,
    todos: state.todos.filter((t) => t.id !== id)
  }));
}

/* -----------------------------
   Root View
----------------------------- */

function App() {
  const { todos, filter } = store.getState();

  const visibleTodos =
    filter === "active"
      ? todos.filter((t) => !t.completed)
      : filter === "completed"
      ? todos.filter((t) => t.completed)
      : todos;

  return h(
    "section",
    null,
    h("h1", null, "Todo App"),
    h(
      "form",
      {
        onSubmit: (e) => {
          e.preventDefault();
          const value = e.target.elements.todo.value.trim();
          if (value) {
            addTodo(value);
            e.target.reset();
          }
        }
      },
      h("input", {
        name: "todo",
        placeholder: "What needs to be done?"
      }),
      h("button", { type: "submit" }, "Add")
    ),
    Filters(),
    TodoList({ todos: visibleTodos }),

    h(
      "button",
      {
        onClick: () => {
        console.log("Batch update started");

          // Trigger multiple state updates quickly
          for (let i = 0; i < 3; i++) {
              store.setState((state) => ({
              ...state,
              todos: [
                ...state.todos,
                { id: Date.now() + i, text: `Example todo ${i + 1}`, completed: false }
              ]
            }));
          }

          console.log("Batch update finished");
        },
        style: { marginTop: "10px" }
      },
      "Add 3 todos at once (performance optimization demo)"
    )
  );
}

/* -----------------------------
   Render Pipeline
----------------------------- */

function render() {
    console.log("Render called");
    renderApp(document.getElementById("app"), App);
}

store.subscribe(render);
router.subscribe(render);

/* Initial render */
render();
