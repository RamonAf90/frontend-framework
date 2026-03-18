# HTTP Requests

This document explains how **dot-js** handles HTTP requests and remote data
fetching. The goal of the framework is to centralize all network communication
and integrate it seamlessly with application state.

dot-js treats HTTP requests as **framework-managed side effects**, rather than
allowing components to perform network calls directly.

---

## Core Concept

In dot-js, components do not call `fetch` or interact with APIs directly.

Instead:

1. The framework provides HTTP utility functions
2. All request state is stored in the global application store
3. UI updates automatically when request state changes

This approach ensures:

- Consistent loading and error handling
- Shared data across components and pages
- Predictable and testable behavior

---

## Where HTTP Requests Are Triggered

HTTP requests in dot-js are triggered from **application logic**, not from
component rendering functions.

Typical places to call `fetchResource` include:

- Application startup or initialization code
- Route change handlers
- Event handlers (for example, button clicks)
- Side-effect utilities or setup functions

`fetchResource` should **not** be called inside view or component functions,
as rendering must remain a pure operation.

This separation ensures that:
- Rendering stays deterministic
- Side effects are centralized
- UI updates are driven entirely by state changes

---

## HTTP State Structure

Each HTTP request is stored in the application state under a specific key.

The state structure follows this shape:

```js
{
  loading: boolean,
  error: string | null,
  data: any
}
```

**Description**
- `loading`: Indicates whether the request is currently in progress
- `error`: Contains an error message if the request failed, otherwise null
- `data`: The parsed response data from the server

---

## Fetch Wrapper 
dot-js provides a `fetchResource` function as a wrapper around the native
browser `fetch` API.

```js
fetchResource(store, key, url, options);
```

**Parameters** 
- `store`: The application store instance
- `key`: The state key under which the response data will be stored
- `url`: The API endpoint to request data from
- `options`: Optional fetch configuration (method, headers, body, etc.)

**Example Usage** 
```js
fetchResource(
    store, 
    "users",
    "https://jsonplaceholder.typicode.com/users"
);
```
This will automatically populate the application state under `users`.

---

## Using HTTP Data in Components 
Components can access HTTP data through the global store.

```js
function Users() {
  const users = store.getProperty("users");

  if (!users || users.loading) {
    return h("p", null, "Loading...");
  }

  if (users.error) {
    return h("p", null, users.error);
  }

  return h(
    "ul",
    null,
    users.data.map(user =>
      h("li", null, user.name)
    )
  );
} 
```
The UI reacts automatically when the request completes or fails.

---
## Loading and Error Handling 
Loading and error states are handled automatically by the framework.
- loading is set to true before the request starts
- error is populated if the request fails
- data is populated when the request succeeds

This allows consistent handling of request states across the application.

---
## State Sharing 
Because HTTP data is stored in the global application store:
- Multiple components can access the same data
- Data persists across page changes (if persistence is enabled)
- No duplicate network requests are required

This enables efficient and predictable data sharing.