import { SubscriptionManager } from './subscriptions.js';

/**
 * Creates a global state store with reactivity and optional persistence
 * @param {*} initialState - Initial state value
 * @param {Object} options - Configuration options
 * @param {boolean|string} options.persist - If true, persist to localStorage with default key. If string, use as key.
 * @param {string} options.persistKey - Key for localStorage (defaults to 'dotjs-store')
 * @returns {Object} Store instance with getState, setState, subscribe methods
 */
export function createStore(initialState = {}, options = {}) {
  const {
    persist = false,
    persistKey = 'dotjs-store'
  } = options;

  const storageKey = typeof persist === 'string' ? persist : persistKey;
  
  // Load initial state from localStorage if persistence is enabled
  let state = initialState;
  if (persist) {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null) {
        state = JSON.parse(stored);
        // Merge with initial state to handle new properties
        state = { ...initialState, ...state };
      }
    } catch (error) {
      console.warn('Failed to load state from localStorage:', error);
    }
  }

  const subscriptionManager = new SubscriptionManager();

  /**
   * Save state to localStorage if persistence is enabled
   */
  function saveToStorage() {
    if (persist) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (error) {
        console.warn('Failed to save state to localStorage:', error);
      }
    }
  }

  /**
   * Deep clone state to prevent external mutations
   */
  function cloneState(currentState) {
    try {
      return JSON.parse(JSON.stringify(currentState));
    } catch (error) {
      // Fallback for non-serializable values
      return currentState;
    }
  }

  return {
    /**
     * Get current state (returns a clone to prevent direct mutations)
     * @returns {*} Current state
     */
    getState() {
      return cloneState(state);
    },

    /**
     * Update state and notify subscribers
     * @param {*|Function} update - New state value or function that receives current state and returns new state
     */
    setState(update) {
      const oldState = cloneState(state);
      
      if (typeof update === 'function') {
        state = update(state);
      } else {
        state = update;
      }

      // Deep comparison to avoid unnecessary notifications
      // (simple comparison for now, could be enhanced)
      const stateChanged = JSON.stringify(oldState) !== JSON.stringify(state);
      
      if (stateChanged) {
        saveToStorage();
        subscriptionManager.notify(cloneState(state), oldState);
      }
    },

    /**
     * Subscribe to state changes
     * @param {Function} callback - Function called with (newState, oldState) when state changes
     * @returns {Function} Unsubscribe function
     */
    subscribe(callback) {
      return subscriptionManager.subscribe(callback);
    },

    /**
     * Update a specific property in the state
     * @param {string} key - Property key (supports dot notation like 'user.name')
     * @param {*} value - New value
     */
    setProperty(key, value) {
      const keys = key.split('.');
      const newState = cloneState(state);
      let current = newState;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!(keys[i] in current) || typeof current[keys[i]] !== 'object') {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      this.setState(newState);
    },

    /**
     * Get a specific property from the state
     * @param {string} key - Property key (supports dot notation)
     * @returns {*} Property value or undefined
     */
    getProperty(key) {
      const keys = key.split('.');
      let current = state;
      
      for (const k of keys) {
        if (current == null || typeof current !== 'object') {
          return undefined;
        }
        current = current[k];
      }
      
      return current;
    },

    /**
     * Clear all subscriptions (useful for cleanup)
     */
    clearSubscriptions() {
      subscriptionManager.clear();
    }
  };
}
