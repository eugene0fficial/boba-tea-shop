// Route Protection - Redirects to login if user is not authenticated
import authService from './authService.js';

// Protected routes that require authentication
const protectedRoutes = [
  '/src/pages/cart.html',
  '/src/pages/checkout.html',
  '/src/pages/profile.html',
  '/src/pages/admin.html',
  'cart.html',
  'checkout.html',
  'profile.html',
  'admin.html'
];

// Check if current page is protected
function isProtectedRoute() {
  const currentPath = window.location.pathname;
  return protectedRoutes.some(route => currentPath.includes(route));
}

// Protect route - redirect to login if not authenticated
function protectRoute() {
  if (!authService.loading) {
    if (!authService.isAuthenticated() && isProtectedRoute()) {
      const currentUrl = encodeURIComponent(window.location.href);
      const isInPages = window.location.pathname.includes('/src/pages/');
      const authUrl = isInPages ? 'auth.html' : 'src/pages/auth.html';
      window.location.href = `${authUrl}?redirect=${currentUrl}`;
      return;
    }

    if (authService.isAuthenticated() && !authService.isEmailVerified() && isProtectedRoute()) {
      const currentUrl = encodeURIComponent(window.location.href);
      const isInPages = window.location.pathname.includes('/src/pages/');
      const authUrl = isInPages ? 'auth.html' : 'src/pages/auth.html';
      window.location.href = `${authUrl}?redirect=${currentUrl}&verify=1`;
    }
  }
}

// Initialize route protection
function initRouteProtection() {
  authService.subscribe((user, loading) => {
    if (!loading) {
      protectRoute();
    }
  });
}

// Wait for auth to initialize before checking
if (isProtectedRoute()) {
  initRouteProtection();
}

export { protectRoute, isProtectedRoute, initRouteProtection };
