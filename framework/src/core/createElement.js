// framework/src/core/createElement.js

/**
 * Creates a virtual node (VNode) that describes a DOM element or component.
 * This function does NOT touch the real DOM.
 *
 * @param {string|Function} type - HTML tag name or component function
 * @param {Object|null} props - Element properties and attributes
 * @param {...any} children - Child nodes (elements, strings, arrays, etc.)
 * @returns {Object} Virtual node representation
 */
export function h(type, props = null, ...children) {
  // Normalize children into a flat array of VNodes
  const normalizedChildren = normalizeChildren(children);

  // If type is a function, treat it as a component
  if (typeof type === "function") {
    return type({
      ...(props || {}),
      children: normalizedChildren,
    });
  }

  return {
    $$typeof: "dot-js.element",
    type,
    props: props || {},
    children: normalizedChildren,
  };
}

/**
 * Creates a virtual text node.
 *
 * @param {string|number} value
 * @returns {Object} Virtual text node
 */
export function text(value) {
  return {
    $$typeof: "dot-js.text",
    value: String(value),
  };
}

/**
 * Normalizes and flattens children into a predictable structure.
 *
 * @param {Array} children
 * @returns {Array}
 */
function normalizeChildren(children) {
  const result = [];

  for (const child of children) {
    if (child === null || child === undefined || child === false) {
      continue;
    }

    if (Array.isArray(child)) {
      result.push(...normalizeChildren(child));
      continue;
    }

    if (typeof child === "string" || typeof child === "number") {
      result.push(text(child));
      continue;
    }

    // Assume child is already a VNode
    result.push(child);
  }

  return result;
}
