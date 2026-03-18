// framework/src/index.js

/**
 * dot-js public framework API
 *
 * This file defines the public surface of the framework.
 * Internal modules should NOT be imported directly by application code.
 */

// Core UI primitives
export { h, text } from "./core/createElement.js";
export { renderApp } from "./core/render.js";
export { defineComponent } from "./core/component.js";

// State management
export { createStore } from "./state/store.js";

// Routing
export { createRouter } from "./router/router.js";

// HTTP utilities
export { fetchResource } from "./http/httpClient.js";

// Events (advanced / optional usage)
export { emit } from "./events/delegation.js";
