// framework/src/core/render.js

import { dispatchEvent } from "../events/delegation.js";

/**
 * Render a dot-js application into a root DOM element.
 * The framework owns the render loop.
 *
 * @param {HTMLElement|string} root - DOM element or selector
 * @param {Function} view - Root view function (ctx) => VNode
 * @param {Object} options
 * @param {Object} [options.store] - Application store
 * @param {Object} [options.router] - Application router
 */


let scheduled = false;


export function renderApp(root, view, { store = null, router = null } = {}) {
  const rootElement =
    typeof root === "string" ? document.querySelector(root) : root;

  if (!(rootElement instanceof HTMLElement)) {
    throw new Error("renderApp: root must be a valid HTMLElement or selector");
  }

  if (typeof view !== "function") {
    throw new Error("renderApp: view must be a function");
  }

  /* --------------------------------
     Event delegation (bind once)
  -------------------------------- */

  const EVENT_TYPES = [
    "click",
    "submit",
    "input",
    "change",
    "focus",
    "blur",
    "keydown",
    "keyup"
  ];

  if (!rootElement.__dotEventsBound) {
    EVENT_TYPES.forEach((type) => {
      rootElement.addEventListener(type, dispatchEvent);
    });
    rootElement.__dotEventsBound = true;
  }

  /* --------------------------------
     Render pipeline
  -------------------------------- */

  function render() {
  // Build framework context
  const ctx = {
    store,
    router,
    route: router?.getCurrentRoute ? router.getCurrentRoute() : null
  };

  // Generate the virtual DOM (VNode)
  const vnode = view(ctx);

  // Iteratively create DOM tree
  rootElement.innerHTML = ""; // Clear existing content in the root container

  // Use stack to process nodes iteratively
  // Each item contains:
  // - vnode: the virtual node process
  // - parent: the real DOM element to append this node to
  const stack = [{ vnode, parent: rootElement }];

  while (stack.length) {
    const { vnode, parent } = stack.pop(); // pop last node
    if (!vnode) continue; // skip null/undefined nodes

    let node; // will hold the actual DOM node created

    // Text node
    if (vnode.$$typeof === "dot-js.text") {
      console.log("Created DOM node: text");
      node = document.createTextNode(vnode.value);
    }
    // Element node
    else if (vnode.$$typeof === "dot-js.element") {
      console.log("Created DOM node:", vnode.type);
      node = document.createElement(vnode.type);

      // Apply props (includes styles, event handlers, attributes)
      for (const [key, value] of Object.entries(vnode.props || {})) {
        // inline styles
        if (key === "style" && typeof value === "object") {
          Object.assign(node.style, value);
        } 
        // Event handlers
        else if (key.startsWith("on") && typeof value === "function") {
          const eventName = key.slice(2).toLowerCase();
          node.__dotEvents = node.__dotEvents || {};
          node.__dotEvents[eventName] = value;
        } 
        // Normal attributes
        else if (value !== false && value != null) {
          node.setAttribute(key, String(value));
        }
      }

      // Queue children for iterative processing
      for (let i = (vnode.children?.length || 0) - 1; i >= 0; i--) {
        stack.push({ vnode: vnode.children[i], parent: node });
      }
    } 
    // Skip invalid nodes
    else {
      continue;
    }

    // Append created DOM nodes to its parent
    parent.appendChild(node);
  }
}

  /* --------------------------------
     Reactive subscriptions
  -------------------------------- */

  function scheduleRender() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        render();
      });
    }
  }

  if (store && typeof store.subscribe === "function") {
    store.subscribe(scheduleRender);
  }

  if (router && typeof router.subscribe === "function") {
    router.subscribe(scheduleRender);
  }

  /* --------------------------------
     Initial render
  -------------------------------- */

  render();
}

/* ========================================================================
   Internal DOM creation helpers
========================================================================= */

/**
 * Apply props to a DOM element
 * @param {HTMLElement} element
 * @param {Object} props
 */
function applyProps(element, props = {}) {
  for (const [key, value] of Object.entries(props)) {
    // Inline styles
    if (key === "style" && typeof value === "object") {
      Object.assign(element.style, value);
      continue;
    }

    // Event handlers
    if (key.startsWith("on") && typeof value === "function") {
      const eventName = key.slice(2).toLowerCase();

      if (!element.__dotEvents) {
        element.__dotEvents = {};
      }

      element.__dotEvents[eventName] = value;
      continue;
    }

    // Ignore falsy attributes
    if (value === false || value === null || value === undefined) {
      continue;
    }

    element.setAttribute(key, String(value));
  }
}

// Recursive approach

/*
  function render() {
    // Clear DOM
    rootElement.innerHTML = "";

    // Build framework context
    const ctx = {
      store,
      router,
      route: router?.getCurrentRoute
        ? router.getCurrentRoute()
        : null
    };

    // Create virtual tree
    const vnode = view(ctx);
    const dom = createDomNode(vnode);

    if (dom) {
      rootElement.appendChild(dom);
    }
  }
  */

  /*
/**
 * Convert a VNode into a real DOM node
 * @param {Object} vnode
 * @returns {Node|null}
 *//*
function createDomNode(vnode) {
  if (vnode == null) return null;

  // Text node
  if (vnode.$$typeof === "dot-js.text") {
    return document.createTextNode(vnode.value);
  }

  // Element node
  if (vnode.$$typeof === "dot-js.element") {
    const element = document.createElement(vnode.type);

    applyProps(element, vnode.props);
    renderChildren(element, vnode.children);

    return element;
  }

  // Invalid / unknown vnode
  return null;
}*/

/*
/**
 * Render child nodes
 * @param {HTMLElement} parent
 * @param {Array} children
 *//*
function renderChildren(parent, children = []) {
  for (const child of children) {
    const node = createDomNode(child);
    if (node) {
      parent.appendChild(node);
    }
  }
}
*/