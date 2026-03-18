// framework/src/http/httpClient.js

/**
 * Framework-managed HTTP fetch helper.
 * Integrates cleanly with dot-js state management.
 * 
 * HTTP state is always stored under a single key with a predictable shape:
 * { loading, error, data }
 *
 * @param {Object} store - Application store instance
 * @param {string} key - State key to store the request result
 * @param {string} url - API endpoint
 * @param {Object} options - fetch options (method, headers, body etc.)
 */
export async function fetchResource(store, key, url, options = {}) {

    // Ensure a valid store instance is provided
    if (!store || typeof store.setProperty !== "function") {
        throw new Error("fetchResource: valid store instance is required");
    }

    // Ensure the state key is a valid string
    if (!key || typeof key !== "string") {
        throw new Error("fetchResource: state key must be a string");
    }

    // Initialize loading state before starting the request
    store.setProperty(key, {
        loading: true,
        error: null,
        data: null
    });

    try {
        // Perform the HTTP request using the browser fetch API
        const response = await fetch(url, options);

        // Handle non-success HTTP status codes
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Parse the response body as JSON
        const data = await response.json();

        // Store successful responce data in application state
        store.setProperty(key, {
            loading: false,
            error: null,
            data
        });

        return data;

    } catch (error) {
        // Store error state if request fails
        store.setProperty(key, {
            loading: false,
            error: error.message || "Request failed",
            data: null
            });

        throw error;
    }
}
