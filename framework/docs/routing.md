# Routing

The dot-js framework provides a powerful routing system that enables you to build single-page applications (SPAs) with URL-based navigation, route parameters, and programmatic navigation. The router integrates seamlessly with the state management system to keep your application state in sync with the URL.

## Architecture and Design Principles

The routing system is built on the browser's History API and provides a declarative way to define routes and handle navigation.

### Key Design Principles

1. **Declarative Route Configuration**: Routes are defined declaratively using a simple configuration object, making it easy to understand and maintain your application's navigation structure.

2. **Parameter Extraction**: Routes support dynamic parameters using the `:param` syntax, allowing you to extract values from the URL.

3. **History Integration**: The router uses the browser's History API (`pushState`, `replaceState`, `popstate`) to manage navigation without page reloads.

4. **Reactive Subscriptions**: Components can subscribe to route changes and automatically update when the URL changes (including browser back/forward buttons).

5. **State Synchronization**: The router can be integrated with the state management system to synchronize application state with the URL.

## Creating a Router

Create a router instance using the `createRouter` function:

```javascript
import { createRouter } from '../framework/src/index.js';

const router = createRouter([
  {
    path: '/',
    component: HomePage
  },
  {
    path: '/about',
    component: AboutPage
  },
  {
    path: '/user/:id',
    component: UserPage,
    name: 'user'  // Optional: named route for programmatic navigation
  }
]);
```

### Route Configuration

Each route is defined as an object with the following properties:

- **`path`** (string, required): The route path pattern. Supports:
  - Static paths: `'/about'`
  - Dynamic parameters: `'/user/:id'`, `'/posts/:postId/comments/:commentId'`
  - Wildcards: `'/files/*'` (matches any path starting with `/files/`)
- **`component`** (*, optional): The component or handler function for the route; the router does not use this — it is for your application when rendering from `getCurrentRoute().route.component`
- **`name`** (string, optional): A name for the route, useful for programmatic navigation

Routes need at least `path`; `name` and `component` are optional. The example app uses `{ path, name }` without `component`.

**Route Configuration Examples:**

```javascript
const router = createRouter([
  // Static route
  { path: '/', component: HomePage },
  
  // Route with single parameter
  { path: '/user/:id', component: UserPage, name: 'user' },
  
  // Route with multiple parameters
  { path: '/posts/:postId/comments/:commentId', component: CommentPage },
  
  // Named route
  { path: '/settings', component: SettingsPage, name: 'settings' },
  
  // Wildcard route (matches /files/anything)
  { path: '/files/*', component: FileBrowser }
]);
```

### Alternative Configuration Format

You can also pass an object with a `routes` array:

```javascript
const router = createRouter({
  routes: [
    { path: '/', component: HomePage },
    { path: '/about', component: AboutPage }
  ]
});
```

## Router API

### `navigate(target, options)`

Navigate to a route programmatically. Supports multiple formats:

```javascript
// Navigate by path
router.navigate('/about');

// Navigate by route name (no params)
router.navigate('settings');

// Navigate with object (path)
router.navigate({ path: '/settings' });

// Navigate with object (named route with params) — use this form when passing params
router.navigate({ name: 'user', params: { id: '123' } });

// Replace current history entry (don't add to history)
router.navigate('/login', { replace: true });
```

**Parameters:**
- `target` (string | Object): 
  - String: Route name or path (params are **not** substituted; for params use the object form)
  - Object: `{ name: 'routeName', params: {...} }` or `{ path: '/path' }`
- `options` (Object, optional):
  - `replace` (boolean): If `true`, replaces current history entry instead of adding a new one

**Behavior:**
- Updates the browser URL without page reload
- Matches routes and extracts parameters
- Notifies all subscribers of the route change

### `getCurrentRoute()`

Get the current route match, including the route configuration, parameters, and matched path.

```javascript
const currentRoute = router.getCurrentRoute();

if (currentRoute) {
  console.log('Route:', currentRoute.route.path);
  console.log('Params:', currentRoute.params);
  console.log('Path:', currentRoute.path);
}
```

**Returns:** RouteMatch object or `null` if no route matches:
```javascript
{
  route: { path: '/user/:id', component: UserPage, name: 'user' },
  params: { id: '123' },
  path: '/user/123'
}
```

### `subscribe(callback)`

Subscribe to route changes. The callback receives the current route match whenever the route changes.

```javascript
const unsubscribe = router.subscribe((routeMatch) => {
  if (routeMatch) {
    console.log('Current route:', routeMatch.route.path);
    console.log('Parameters:', routeMatch.params);
    
    // Update UI based on route
    renderComponent(routeMatch.route.component, routeMatch.params);
  } else {
    console.log('No route matched');
  }
});

// Later, unsubscribe
unsubscribe();
```

**Parameters:**
- `callback` (Function): Function called with `RouteMatch` when route changes

**Returns:** Unsubscribe function

**Important:** The callback is called immediately with the current route when you subscribe.

### `getRoutes()`

Get all registered routes.

```javascript
const routes = router.getRoutes();
console.log(routes); // Array of route configuration objects
```

**Returns:** Array of route configuration objects

### `back()`

Navigate back in browser history (equivalent to browser back button).

```javascript
router.back();
```

### `forward()`

Navigate forward in browser history (equivalent to browser forward button).

```javascript
router.forward();
```

## Route Parameters

Routes can include dynamic parameters using the `:paramName` syntax. Parameters are extracted from the URL and made available in the route match:

```javascript
const router = createRouter([
  {
    path: '/user/:id',
    component: UserPage,
    name: 'user'
  },
  {
    path: '/posts/:postId/comments/:commentId',
    component: CommentPage
  }
]);

router.subscribe((match) => {
  if (match && match.route.path === '/user/:id') {
    const userId = match.params.id;
    console.log('User ID:', userId);
  }
  
  if (match && match.route.path === '/posts/:postId/comments/:commentId') {
    console.log('Post ID:', match.params.postId);
    console.log('Comment ID:', match.params.commentId);
  }
});
```

### Navigating with Parameters

When navigating to a named route with parameters:

```javascript
// Navigate to /user/123
router.navigate({ name: 'user', params: { id: '123' } });

// Or directly by path
router.navigate('/user/123');
```

## Integration with State Management

The router can be integrated with the state management system to synchronize application state with the URL:

```javascript
import { createStore, createRouter } from '../framework/src/index.js';

const store = createStore({
  currentPage: 'home',
  userId: null,
  view: 'list'
});

const router = createRouter([
  { path: '/', component: HomePage },
  { path: '/user/:id', component: UserPage, name: 'user' },
  { path: '/settings', component: SettingsPage }
]);

// Update state when route changes
router.subscribe((match) => {
  if (match) {
    store.setState(currentState => ({
      ...currentState,
      currentPage: match.route.path,
      userId: match.params.id || null
    }));
  }
});

// Navigate when state changes (if needed)
store.subscribe((newState) => {
  if (newState.userId && !window.location.pathname.includes(`/user/${newState.userId}`)) {
    router.navigate({ name: 'user', params: { id: newState.userId } });
  }
});
```

## Integration with Rendering

To create a reactive routing application, subscribe to route changes and re-render your app:

```javascript
import { createRouter, renderApp, h } from '../framework/src/index.js';

const router = createRouter([
  { path: '/', component: HomePage },
  { path: '/about', component: AboutPage },
  { path: '/user/:id', component: UserPage }
]);

function App() {
  const route = router.getCurrentRoute();
  
  if (!route) {
    return h('div', {}, '404 - Page not found');
  }
  
  const Component = route.route.component;
  return Component(route.params);
}

function HomePage() {
  return h('div', {},
    h('h1', {}, 'Home'),
    h('a', {
      href: '#',
      onClick: (e) => {
        e.preventDefault();
        router.navigate('/about');
      }
    }, 'Go to About')
  );
}

function AboutPage() {
  return h('div', {},
    h('h1', {}, 'About'),
    h('a', {
      href: '#',
      onClick: (e) => {
        e.preventDefault();
        router.navigate('/');
      }
    }, 'Go to Home')
  );
}

function UserPage(params) {
  return h('div', {},
    h('h1', {}, `User: ${params.id}`),
    h('button', {
      onClick: () => router.back()
    }, 'Go Back')
  );
}

// Subscribe to route changes and re-render
router.subscribe(() => {
  renderApp("#app", App, { store });
});

// Initial render
renderApp("#app", App, { store });

```

## URL Changes Affecting Application State

The router automatically handles browser back/forward buttons and programmatic navigation. When the URL changes, all subscribers are notified:

```javascript
const router = createRouter([
  { path: '/', component: HomePage },
  { path: '/products/:category', component: ProductsPage, name: 'products' }
]);

const store = createStore({
  currentCategory: 'all',
  products: []
});

// Update state when URL changes (including browser back/forward)
router.subscribe((match) => {
  if (match && match.params.category) {
    store.setProperty('currentCategory', match.params.category);
    // Load products for this category
    loadProducts(match.params.category);
  } else {
    store.setProperty('currentCategory', 'all');
  }
});
```

## Best Practices

### 1. Define Routes Declaratively

Keep your route configuration clear and organized:

```javascript
const routes = [
  { path: '/', component: HomePage, name: 'home' },
  { path: '/products', component: ProductsPage, name: 'products' },
  { path: '/products/:id', component: ProductDetailPage, name: 'product-detail' },
  { path: '/cart', component: CartPage, name: 'cart' },
  { path: '/checkout', component: CheckoutPage, name: 'checkout' }
];

const router = createRouter(routes);
```

### 2. Use Named Routes for Navigation

Named routes make your code more maintainable:

```javascript
// Good - using named route
router.navigate({ name: 'product-detail', params: { id: '123' } });

// Less maintainable - using path directly
router.navigate('/products/123');
```

### 3. Handle Missing Routes

Always check if a route match exists:

```javascript
router.subscribe((match) => {
  if (match) {
    renderComponent(match.route.component, match.params);
  } else {
    renderNotFound();
  }
});
```

### 4. Clean Up Subscriptions

Unsubscribe from route changes when components are unmounted:

```javascript
let unsubscribe;

function setupRouter() {
  unsubscribe = router.subscribe((match) => {
    handleRouteChange(match);
  });
}

function cleanupRouter() {
  if (unsubscribe) {
    unsubscribe();
  }
}
```

### 5. Use Route Parameters for Dynamic Content

Extract parameters from URLs instead of storing them in global state when they should be part of the URL:

```javascript
// Good - user ID in URL
router.navigate({ name: 'user', params: { id: userId } });
const route = router.getCurrentRoute();
const userId = route ? route.params.id : null;

// Avoid - user ID only in state (not bookmarkable)
store.setProperty('currentUserId', userId);
```

### 6. Synchronize State with URL

Keep important application state in sync with the URL:

```javascript
// Update state when route changes
router.subscribe((match) => {
  if (match) {
    store.setState(state => ({
      ...state,
      currentView: match.route.path,
      routeParams: match.params
    }));
  }
});
```

### 7. Use Replace for Redirects

Use `replace: true` when redirecting to avoid cluttering history:

```javascript
// After login, replace current history entry
router.navigate('/dashboard', { replace: true });

// Normal navigation adds to history
router.navigate('/products');
```

### 8. Handle Query Strings and Hashes

The router extracts the pathname for matching, but preserves query strings and hashes in the URL. Access them separately if needed:

```javascript
// Route: /search?q=test#results
const route = router.getCurrentRoute();
console.log(route.path); // '/search'

// Access query string and hash from window.location if needed
const queryParams = new URLSearchParams(window.location.search);
const query = queryParams.get('q'); // 'test'
const hash = window.location.hash; // '#results'
```

## Examples

### Basic Navigation

```javascript
import { createRouter, renderApp, h } from '../framework/src/index.js';

const router = createRouter([
  { path: '/', component: HomePage },
  { path: '/about', component: AboutPage },
  { path: '/contact', component: ContactPage }
]);

function App() {
  const route = router.getCurrentRoute();
  if (!route) return h('div', {}, '404');
  
  return route.route.component();
}

function HomePage() {
  return h('div', {},
    h('h1', {}, 'Home'),
    h('nav', {},
      h('a', {
        href: '#',
        onClick: (e) => { e.preventDefault(); router.navigate('/about'); }
      }, 'About'),
      h('a', {
        href: '#',
        onClick: (e) => { e.preventDefault(); router.navigate('/contact'); }
      }, 'Contact')
    )
  );
}

function AboutPage() {
  return h('div', {},
    h('h1', {}, 'About'),
    h('button', { onClick: () => router.back() }, 'Back')
  );
}

function ContactPage() {
  return h('div', {},
    h('h1', {}, 'Contact'),
    h('button', { onClick: () => router.back() }, 'Back')
  );
}

router.subscribe(() => {
 renderApp("#app", App, { store });
});

renderApp("#app", App, { store });

```

### Blog with Route Parameters

```javascript
import { createRouter, renderApp, h } from '../framework/src/index.js';

const router = createRouter([
  { path: '/', component: BlogListPage, name: 'blog-list' },
  { path: '/post/:id', component: BlogPostPage, name: 'blog-post' },
  { path: '/author/:authorId', component: AuthorPage, name: 'author' }
]);

function App() {
  const route = router.getCurrentRoute();
  if (!route) return h('div', {}, '404 - Page not found');
  
  const Component = route.route.component;
  return Component(route.params);
}

function BlogListPage() {
  const posts = [
    { id: 1, title: 'First Post', authorId: 1 },
    { id: 2, title: 'Second Post', authorId: 2 }
  ];
  
  return h('div', {},
    h('h1', {}, 'Blog Posts'),
    ...posts.map(post =>
      h('div', { key: post.id },
        h('h2', {},
          h('a', {
            href: '#',
            onClick: (e) => {
              e.preventDefault();
              router.navigate({ name: 'blog-post', params: { id: post.id } });
            }
          }, post.title)
        ),
        h('a', {
          href: '#',
          onClick: (e) => {
            e.preventDefault();
            router.navigate({ name: 'author', params: { authorId: post.authorId } });
          }
        }, `Author ${post.authorId}`)
      )
    )
  );
}

function BlogPostPage(params) {
  return h('div', {},
    h('h1', {}, `Post ${params.id}`),
    h('p', {}, `Content for post ${params.id}`),
    h('button', { onClick: () => router.back() }, 'Back to List')
  );
}

function AuthorPage(params) {
  return h('div', {},
    h('h1', {}, `Author ${params.authorId}`),
    h('p', {}, `Posts by author ${params.authorId}`),
    h('button', { onClick: () => router.navigate('/') }, 'Home')
  );
}

router.subscribe(() => {
  renderApp("#app", App, { store });
});

renderApp("#app", App, { store });

```

### Router with State Integration

```javascript
import { createStore, createRouter, renderApp, h } from '../framework/src/index.js';

const store = createStore({
  currentPage: 'home',
  userId: null,
  user: null
});

const router = createRouter([
  { path: '/', component: HomePage, name: 'home' },
  { path: '/user/:id', component: UserPage, name: 'user' },
  { path: '/settings', component: SettingsPage, name: 'settings' }
]);

// Sync state with route
router.subscribe((match) => {
  if (match) {
    store.setState(state => ({
      ...state,
      currentPage: match.route.path,
      userId: match.params.id || null
    }));
    
    // Load user data if user page
    if (match.route.path === '/user/:id' && match.params.id) {
      loadUser(match.params.id);
    }
  }
});

function App() {
  const route = router.getCurrentRoute();
  const state = store.getState();
  
  if (!route) return h('div', {}, '404');
  
  const Component = route.route.component;
  return Component(route.params);
}

function HomePage() {
  return h('div', {},
    h('h1', {}, 'Home'),
    h('button', {
      onClick: () => router.navigate({ name: 'user', params: { id: '123' } })
    }, 'View User 123')
  );
}

function UserPage(params) {
  const state = store.getState();
  
  return h('div', {},
    h('h1', {}, `User ${params.id}`),
    state.user ? h('p', {}, `Name: ${state.user.name}`) : h('p', {}, 'Loading...'),
    h('button', {
      onClick: () => router.navigate('settings')
    }, 'Settings'),
    h('button', { onClick: () => router.back() }, 'Back')
  );
}

function SettingsPage() {
  return h('div', {},
    h('h1', {}, 'Settings'),
    h('button', { onClick: () => router.navigate('/') }, 'Home')
  );
}

async function loadUser(id) {
  // Simulate API call
  setTimeout(() => {
    store.setProperty('user', { id, name: `User ${id}` });
  }, 500);
}

router.subscribe(() => {
  renderApp("#app", App, { store });

});

store.subscribe(() => {
  renderApp("#app", App, { store });

});

renderApp("#app", App, { store });

```
