# dot-js Todo Example

This example application demonstrates the core features of the **dot-js** frontend framework through a minimal Todo application.

The purpose of this example is not visual complexity, but to **prove that the framework satisfies all functional requirements**: DOM abstraction, state management, routing, event handling, HTTP requests, and persistence.

---

## Overview

The Todo application is intentionally implemented using the **smallest possible structure**:

- No build step
- No bundler
- No external frontend libraries
- No framework dependencies

Despite this simplicity, the example demonstrates:

- Declarative UI creation using the framework API
- Reusable functional components
- Centralized event delegation
- Global application state
- URL-based routing
- HTTP data fetching
- State persistence via `localStorage`
- Framework-controlled rendering

---

## Project Structure

```
example/
├── index.html
├── app.js
├── style.css
└── README.md
```

---

## Running the Example

Because ES Modules cannot be loaded via `file://`, the project **must** be served over HTTP.

From the project root:

```bash
npx serve
```


The first time you run this command, you may see:

```
Need to install the following packages:
serve@<version>
Ok to proceed? (y)
```

Type `y` and press Enter.  
This does **not** install anything globally.

After that, you should see output similar to:

```
Serving!
Local: http://localhost:3000
```

Then open:

```
http://localhost:3000/example/
```


## What to Verify

When the application is running, verify the following:

- Todos can be added and removed
- Todos can be marked as completed
- URL changes when switching filters:
  - `/` → All
  - `/active` → Active
  - `/completed` → Completed
- Refreshing the page preserves todos (state persistence)
- No direct DOM manipulation is used in `app.js`
- No `addEventListener` calls exist in the example code

---

## Framework Usage Rules

The example follows strict framework rules:

- Only the framework public API is used
- No direct DOM access (`querySelector`, `getElementById`, etc.)
- No direct event listeners
- No external UI or state libraries
- All rendering is driven by framework state and routing

---

## Conclusion

This Todo application demonstrates that **dot-js** is a functional frontend framework capable of building real single-page applications with:

- Declarative DOM manipulation
- State management
- Routing
- Event handling
- HTTP integration
- Persistent application state
