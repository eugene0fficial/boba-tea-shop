/* ========================================
   ROUTER - Client-side routing system
   Handles SPA navigation with hash routing
   SEO-friendly with proper history management
   ======================================== */

/**
 * Boba Router - Lightweight SPA router with active state management
 * Uses hash-based routing for client-side navigation
 * Maintains browser history and active link states
 */
class BobaRouter {
  /**
   * Initialize the router with route definitions
   * @param {Object} config - Router configuration
   * @param {Array<Object>} config.routes - Array of route definitions
   * @param {string} config.defaultRoute - Default route if hash is empty
   * @param {Function} config.onRouteChange - Callback when route changes
   */
  constructor(config = {}) {
    this.routes = new Map();
    this.currentRoute = null;
    this.defaultRoute = config.defaultRoute || '/home';
    this.onRouteChange = config.onRouteChange || (() => {});

    // Register routes from config
    if (config.routes && Array.isArray(config.routes)) {
      config.routes.forEach(route => this.registerRoute(route));
    }

    // Setup event listeners
    this.setupListeners();
    
    // Load initial route
    this.loadCurrentRoute();
  }

  /**
   * Register a new route
   * @param {Object} route - Route configuration
   * @param {string} route.path - Route path (e.g., '/home')
   * @param {string} route.name - Route name for display
   * @param {string} route.component - Component ID to load
   * @param {string} route.title - Page title for SEO
   * @param {string} route.description - Meta description for SEO
   * @param {Array<string>} route.keywords - Meta keywords for SEO
   * @param {Function} route.beforeLoad - Hook before loading route
   * @param {Function} route.afterLoad - Hook after loading route
   */
  registerRoute(route) {
    if (!route.path || !route.name) {
      console.warn('Invalid route configuration:', route);
      return;
    }

    this.routes.set(route.path.toLowerCase(), {
      path: route.path.toLowerCase(),
      name: route.name,
      component: route.component || route.path.substring(1),
      title: route.title || 'Boba Royal',
      description: route.description || '',
      keywords: route.keywords || [],
      beforeLoad: route.beforeLoad || (() => Promise.resolve()),
      afterLoad: route.afterLoad || (() => {}),
    });
  }

  /**
   * Setup browser event listeners
   */
  setupListeners() {
    // Listen to hash changes
    window.addEventListener('hashchange', () => this.loadCurrentRoute());

    // Listen to navigation clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-route]');
      if (link) {
        e.preventDefault();
        const route = link.getAttribute('data-route');
        this.navigate(route);
      }
    });

    // Handle browser back/forward
    window.addEventListener('popstate', () => this.loadCurrentRoute());
  }

  /**
   * Navigate to a route
   * @param {string} path - Route path
   * @param {Object} options - Navigation options
   * @param {boolean} options.replace - Replace history instead of push
   * @param {boolean} options.skipHistory - Don't add to history
   * @param {Object} options.state - State object for route
   */
  async navigate(path, options = {}) {
    const route = this.getRoute(path);

    if (!route) {
      console.warn(`Route not found: ${path}`);
      return false;
    }

    try {
      // Call before hook
      await route.beforeLoad();

      // Update URL hash
      const hash = `#${route.path}`;
      if (options.replace) {
        history.replaceState({ path: route.path }, '', hash);
      } else {
        history.pushState({ path: route.path }, '', hash);
      }

      // Load the route
      this.loadRoute(route);

      // Call after hook
      route.afterLoad();

      // Trigger callback
      this.onRouteChange(route);

      return true;
    } catch (error) {
      console.error(`Error navigating to ${path}:`, error);
      return false;
    }
  }

  /**
   * Get route configuration
   * @param {string} path - Route path
   * @returns {Object|null} Route configuration or null
   */
  getRoute(path) {
    const normalizedPath = path.toLowerCase().replace(/^#/, '');
    return this.routes.get(normalizedPath);
  }

  /**
   * Load current route based on URL hash
   */
  loadCurrentRoute() {
    const hash = window.location.hash.substring(1) || this.defaultRoute;
    const route = this.getRoute(hash);

    if (route) {
      this.loadRoute(route);
      this.onRouteChange(route);
    } else {
      this.navigate(this.defaultRoute, { replace: true });
    }
  }

  /**
   * Load and display route content
   * @param {Object} route - Route configuration
   */
  loadRoute(route) {
    // Update page metadata for SEO
    this.updatePageMetadata(route);

    // Update active link states
    this.updateActiveLinks(route.path);

    // Store current route
    this.currentRoute = route;

    // Emit route change event
    window.dispatchEvent(new CustomEvent('routeChange', { detail: route }));
  }

  /**
   * Update page metadata for SEO
   * @param {Object} route - Route configuration
   */
  updatePageMetadata(route) {
    // Update title
    document.title = route.title + ' | Boba Royal';

    // Update description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = 'description';
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = route.description;

    // Update keywords
    if (route.keywords && route.keywords.length > 0) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.name = 'keywords';
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.content = route.keywords.join(', ');
    }

    // Update canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${window.location.pathname}#${route.path}`;

    // Update Open Graph tags
    this.updateOpenGraphTags(route);

    // Scroll to top
    window.scrollTo(0, 0);
  }

  /**
   * Update Open Graph meta tags for social sharing
   * @param {Object} route - Route configuration
   */
  updateOpenGraphTags(route) {
    const ogTitle = `Boba Royal - ${route.name}`;
    const ogDescription = route.description || 'Premium boba tea ingredients and kits';

    this.setMetaTag('property', 'og:title', ogTitle);
    this.setMetaTag('property', 'og:description', ogDescription);
    this.setMetaTag('property', 'og:url', `${window.location.origin}${window.location.pathname}#${route.path}`);
    this.setMetaTag('name', 'twitter:title', ogTitle);
    this.setMetaTag('name', 'twitter:description', ogDescription);
  }

  /**
   * Set or create a meta tag
   * @param {string} attr - Attribute name ('property' or 'name')
   * @param {string} value - Attribute value
   * @param {string} content - Tag content
   */
  setMetaTag(attr, value, content) {
    let tag = document.querySelector(`meta[${attr}="${value}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attr, value);
      document.head.appendChild(tag);
    }
    tag.content = content;
  }

  /**
   * Update active link states in navigation
   * @param {string} currentPath - Current route path
   */
  updateActiveLinks(currentPath) {
    // Remove active class from all nav links
    document.querySelectorAll('a[data-route]').forEach(link => {
      link.classList.remove('active');
      link.setAttribute('aria-current', 'false');
    });

    // Add active class to current route link
    const activeLink = document.querySelector(`a[data-route="${currentPath}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
      activeLink.setAttribute('aria-current', 'page');
    }
  }

  /**
   * Get all registered routes
   * @returns {Array<Object>} Array of route objects
   */
  getRoutes() {
    return Array.from(this.routes.values());
  }

  /**
   * Get current route
   * @returns {Object|null} Current route or null
   */
  getCurrentRoute() {
    return this.currentRoute;
  }

  /**
   * Check if a route is currently active
   * @param {string} path - Route path to check
   * @returns {boolean} True if route is active
   */
  isRouteActive(path) {
    return this.currentRoute && this.currentRoute.path === path.toLowerCase();
  }

  /**
   * Go back in history
   */
  back() {
    window.history.back();
  }

  /**
   * Go forward in history
   */
  forward() {
    window.history.forward();
  }

  /**
   * Navigate to home
   */
  goHome() {
    this.navigate(this.defaultRoute);
  }
}

// Export as singleton
export const router = new BobaRouter();

// Also export the class for custom instances
export default BobaRouter;
