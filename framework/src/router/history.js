/**
 * History management for routing
 * Handles browser history API and popstate events
 */

export class HistoryManager {
  constructor() {
    this.listeners = new Set();
    this.currentPath = this.getPath();
    
    // Listen to browser back/forward buttons
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', () => {
        this.currentPath = this.getPath();
        this.notify(this.currentPath);
      });
    }
  }

  /**
   * Get current path from URL
   * @returns {string} Current path
   */
  getPath() {
    if (typeof window === 'undefined') {
      return '/';
    }
    return window.location.pathname + window.location.search + window.location.hash;
  }

  /**
   * Navigate to a new path
   * @param {string} path - Path to navigate to
   * @param {Object} options - Navigation options
   * @param {boolean} options.replace - If true, replace current history entry instead of pushing
   */
  navigate(path, options = {}) {
    if (typeof window === 'undefined') {
      return;
    }

    const { replace = false } = options;

    if (replace) {
      window.history.replaceState(null, '', path);
    } else {
      window.history.pushState(null, '', path);
    }

    this.currentPath = this.getPath();
    this.notify(this.currentPath);
  }

  /**
   * Subscribe to path changes
   * @param {Function} callback - Function called with new path when it changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Listener must be a function');
    }

    this.listeners.add(callback);
    
    // Immediately call with current path
    callback(this.currentPath);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify all listeners of path change
   * @param {string} path - New path
   */
  notify(path) {
    this.listeners.forEach(callback => {
      try {
        callback(path);
      } catch (error) {
        console.error('Error in history listener:', error);
      }
    });
  }

  /**
   * Go back in history
   */
  back() {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  }

  /**
   * Go forward in history
   */
  forward() {
    if (typeof window !== 'undefined') {
      window.history.forward();
    }
  }

  /**
   * Get current pathname (without search and hash)
   * @returns {string}
   */
  getPathname() {
    if (typeof window === 'undefined') {
      return '/';
    }
    return window.location.pathname;
  }

  /**
   * Clear all listeners
   */
  clear() {
    this.listeners.clear();
  }
}
