// framework/src/events/delegation.js

import { DotEvent } from "./eventManager.js";

/**
 * Central event dispatcher for dot-js.
 * 
 * This function is called whenever a native DOM event occurs.
 * It converts the native event into a dot-js synthetic event
 * and manually walks up the DOM tree to find matching handlers.
 *
 * @param {Event} nativeEvent
 */
export function dispatchEvent(nativeEvent) {
    if (!nativeEvent || !nativeEvent.type) return;

    // Wrap the browser event in a dot-js synthetic event
    const event = new DotEvent(nativeEvent);

    // Start event delegation from the original event target
    let node = nativeEvent.target;

    // Walk up the DOM tree until:
    // - there are no more parents
    // - propagation is explicitly stopped
    while (node && !event.propagationStopped) {

        // Check if this node has dot-js event handlers attached
        if (node.__dotEvents) {

            // Get the handler matching the event type
            const handler = node.__dotEvents[nativeEvent.type];

            // If a handler exists, invoke it
            if (typeof handler === "function") {
                // Set the currentTarget to match DOM event behaviour
                event.currentTarget = node;

                // Call the user-defined handler
                handler(event);
            }
        }

        // Move up to the parent node
        node = node.parentNode;
    }
}

/**
 * Emit a custom DOM event that participates in dot-js delegation
 * 
 * Allows framework or user code to trigger events manually
 * while still using the same delegation system.
 *
 * @param {HTMLElement} element
 * @param {string} type
 * @param {*} detail
 */
export function emit(element, type, detail = null) {

    // Ensure valid DOM element is provided
    if (!(element instanceof HTMLElement)) {
        throw new Error("emit: target must be an HTMLElement");
    }

    // Create bubbling, cancelable custom DOM event
    const event = new CustomEvent(type, {
        bubbles: true,
        cancelable: true,
        detail
    });

    // Dispatch the event from the given element
    element.dispatchEvent(event);
}
