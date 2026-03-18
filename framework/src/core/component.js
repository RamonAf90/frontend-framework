// framework/src/core/component.js

/**
 * Defines a functional component.
 * A component is a pure function that receives props
 * and returns a virtual node (VNode).
 *
 * @param {Function} renderFn
 * @returns {Function}
 */
export function defineComponent(renderFn) {
  if (typeof renderFn !== "function") {
    throw new Error("defineComponent: component must be a function");
  }

  function Component(props = {}) {
    return renderFn(props);
  }

  // Mark function as a dot-js component (for future use)
  Component.$$typeof = "dot-js.component";

  return Component;
}
