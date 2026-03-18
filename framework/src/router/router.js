import { HistoryManager } from './history.js';

/**
 * Route configuration object
 * @typedef {Object} Route
 * @property {string} path - Route path pattern (supports :param syntax)
 * @property {*} component - Component or handler function for the route
 * @property {string} [name] - Optional route name for programmatic navigation
 */

/**
 * Matched route result
 * @typedef {Object} RouteMatch
 * @property {Route} route - The matched route configuration
 * @property {Object} params - Extracted route parameters
 * @property {string} path - The matched path
 */

/**
 * Creates a router instance
 * @param {Route[]|Object} config - Route configuration (array of routes or object with routes array)
 * @returns {Object} Router instance
 */
export function createRouter(config) {
  // Support both array and object config
  const routes = Array.isArray(config) ? config : (config.routes || []);
  
  if (!Array.isArray(routes) || routes.length === 0) {
    throw new Error('Router config must include a non-empty routes array');
  }

  const history = new HistoryManager();
  let currentMatch = null;
  const subscribers = new Set();

  /**
   * Convert route path pattern to regex
   * Supports :param syntax (e.g., '/user/:id' matches '/user/123' with params: { id: '123' })
   * @param {string} pattern - Route pattern
   * @returns {RegExp} Regular expression for matching
   */
  function patternToRegex(pattern) {
    const paramNames = [];
    const regexPattern = pattern
      .replace(/:(\w+)/g, (_, paramName) => {
        paramNames.push(paramName);
        return '([^/]+)';
      })
      .replace(/\*/g, '.*'); // Support wildcard
    
    return {
      regex: new RegExp(`^${regexPattern}$`),
      paramNames
    };
  }

  /**
   * Match a path against routes
   * @param {string} path - Path to match (pathname only, no query/hash)
   * @returns {RouteMatch|null} Match result or null if no match
   */
  function matchRoute(path) {
    // Extract pathname (ignore query string and hash for matching)
    const pathname = path.split('?')[0].split('#')[0];

    for (const route of routes) {
      const { regex, paramNames } = patternToRegex(route.path);
      const match = pathname.match(regex);

      if (match) {
        const params = {};
        paramNames.forEach((name, index) => {
          params[name] = match[index + 1];
        });

        return {
          route,
          params,
          path: pathname
        };
      }
    }

    // No match found
    return null;
  }

  /**
   * Notify all subscribers of route change
   */
  function notifySubscribers() {
    subscribers.forEach(callback => {
      try {
        callback(currentMatch);
      } catch (error) {
        console.error('Error in router subscriber:', error);
      }
    });
  }

  /**
   * Handle path changes from history
   */
  function handlePathChange(path) {
    const match = matchRoute(path);
    const previousMatch = currentMatch;
    currentMatch = match;
    
    // Only notify if route actually changed
    const routeChanged = 
      !previousMatch || 
      !match || 
      previousMatch.route !== match.route ||
      JSON.stringify(previousMatch.params) !== JSON.stringify(match.params);
    
    if (routeChanged) {
      notifySubscribers();
    }
  }

  // Subscribe to history changes
  history.subscribe(handlePathChange);

  return {
    /**
     * Navigate to a route
     * @param {string|Object} target - Path string, route name, or object with path/name and options
     * @param {Object} options - Navigation options
     * @param {boolean} options.replace - Replace current history entry
     */
    navigate(target, options = {}) {
      let path;

      if (typeof target === 'string') {
        // Check if it's a route name
        const namedRoute = routes.find(r => r.name === target);
        if (namedRoute) {
          path = namedRoute.path;
        } else {
          path = target;
        }
      } else if (target && typeof target === 'object') {
        // Support { name: 'routeName', params: { id: '123' } } or { path: '/path' }
        if (target.name) {
          const namedRoute = routes.find(r => r.name === target.name);
          if (namedRoute) {
            path = namedRoute.path;
            // Replace params in path
            if (target.params) {
              Object.entries(target.params).forEach(([key, value]) => {
                path = path.replace(`:${key}`, String(value));
              });
            }
          } else {
            throw new Error(`Route with name "${target.name}" not found`);
          }
        } else if (target.path) {
          path = target.path;
        } else {
          throw new Error('Navigation target must have "name" or "path" property');
        }
      } else {
        throw new Error('Navigation target must be a string or object');
      }

      history.navigate(path, options);
    },

    /**
     * Get current route match
     * @returns {RouteMatch|null} Current match or null
     */
    getCurrentRoute() {
      return currentMatch ? { ...currentMatch } : null;
    },

    /**
     * Subscribe to route changes
     * @param {Function} callback - Function called with RouteMatch when route changes
     * @returns {Function} Unsubscribe function
     */
    subscribe(callback) {
      if (typeof callback !== 'function') {
        throw new Error('Subscriber must be a function');
      }

      subscribers.add(callback);
      
      // Immediately call with current route
      if (currentMatch) {
        callback({ ...currentMatch });
      }

      return () => {
        subscribers.delete(callback);
      };
    },

    /**
     * Get all registered routes
     * @returns {Route[]}
     */
    getRoutes() {
      return [...routes];
    },

    /**
     * Go back in history
     */
    back() {
      history.back();
    },

    /**
     * Go forward in history
     */
    forward() {
      history.forward();
    }
  };
}
