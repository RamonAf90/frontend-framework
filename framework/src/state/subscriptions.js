/**
 * Subscription system for reactive state management
 * Implements observer pattern for state changes
 */

export class SubscriptionManager {
  constructor() {
    this.subscribers = new Set();
  }

  /**
   * Subscribe to state changes
   * @param {Function} callback - Function to call when state changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Subscriber must be a function');
    }
    
    this.subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Notify all subscribers of a state change
   * @param {*} newState - The new state
   * @param {*} oldState - The previous state
   */
  notify(newState, oldState) {
    if (!this._frameScheduled) {
      this._frameScheduled = true;
      requestAnimationFrame(() => {
        this._frameScheduled = false;
        this.subscribers.forEach(callback => {
          try {
            callback(newState, oldState);
          } catch (error) {
            console.error('Error in subscriber callback:', error);
          }
        });
      });
    }
  }

  /**
   * Clear all subscribers
   */
  clear() {
    this.subscribers.clear();
  }

  /**
   * Get the number of active subscribers
   * @returns {number}
   */
  getSubscriberCount() {
    return this.subscribers.size;
  }
}
