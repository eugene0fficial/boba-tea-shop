/* ========================================
   CONSTANTS
   Centralized constants for the application
   ======================================== */

// ===== COLOR CONSTANTS =====
export const COLORS = {
  PRIMARY: '#ee2b6c',
  PRIMARY_ALT: '#ec9213',
  SUCCESS: '#4CAF50',
  WARNING: '#F59E0B',
  DANGER: '#ef4444',
  INFO: '#3b82f6',
};

// ===== PRODUCT CATEGORIES =====
export const PRODUCT_CATEGORIES = {
  TEA_BASE: 'Tea Base',
  TOPPINGS: 'Toppings',
  POWDERS: 'Powders',
  SYRUPS: 'Syrups',
  ACCESSORIES: 'Accessories',
  KITS: 'Kits',
};

// ===== API ENDPOINTS =====
export const API_ENDPOINTS = {
  PRODUCTS: '/api/products',
  CART: '/api/cart',
  ORDERS: '/api/orders',
  AUTH: '/api/auth',
  USERS: '/api/users',
};

// ===== STORAGE KEYS =====
export const STORAGE_KEYS = {
  CART: 'boba_cart',
  USER: 'boba_user',
  THEME: 'boba_theme',
  PREFERENCES: 'boba_preferences',
};

// ===== MESSAGES =====
export const MESSAGES = {
  SUCCESS: {
    ADDED_TO_CART: 'Item added to cart!',
    ORDER_PLACED: 'Order placed successfully!',
    PROFILE_UPDATED: 'Profile updated successfully!',
  },
  ERROR: {
    GENERIC: 'Something went wrong. Please try again.',
    NETWORK: 'Network error. Please check your connection.',
    NOT_FOUND: 'Item not found.',
    UNAUTHORIZED: 'Please log in to continue.',
  },
  WARNING: {
    LOW_STOCK: 'Low stock - Limited availability',
    OUT_OF_STOCK: 'This item is currently out of stock',
  },
};

// ===== PAGINATION =====
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MIN_PAGE_SIZE: 6,
  MAX_PAGE_SIZE: 50,
};

// ===== REGEX PATTERNS =====
export const PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\d{10,}$/,
  POSTAL_CODE: /^\d{5}(-\d{4})?$/,
};

// ===== BREAKPOINTS =====
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};

// ===== ANIMATION TIMING =====
export const TIMING = {
  FAST: 150,
  BASE: 200,
  SLOW: 300,
  SLOWER: 500,
};

// ===== STATUS CODES =====
export const STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

// ===== ROUTES =====
export const ROUTES = {
  HOME: '/home',
  SHOP: '/shop',
  PRODUCT: '/product',
  CART: '/cart',
  CHECKOUT: '/checkout',
  LOGIN: '/login',
  SIGNUP: '/signup',
  ADMIN: '/admin',
  NOT_FOUND: '/404',
};

// ===== ROUTE DEFINITIONS =====
export const ROUTE_CONFIG = [
  {
    path: '/home',
    name: 'Home',
    component: 'home-page',
    title: 'Premium Boba Tea Ingredients | Boba Royal',
    description: 'Discover premium boba tea ingredients, tapioca pearls, and complete kits for home brewing. Shop the finest selection at Boba Royal.',
    keywords: ['boba tea', 'tapioca pearls', 'premium ingredients', 'boba kits', 'home brewing'],
  },
  {
    path: '/shop',
    name: 'Shop',
    component: 'shop-page',
    title: 'Shop Premium Boba Ingredients | Boba Royal',
    description: 'Browse our full selection of premium boba tea ingredients, toppings, and accessories.',
    keywords: ['boba shop', 'buy boba', 'tea ingredients', 'boba toppings'],
  },
  {
    path: '/product',
    name: 'Product',
    component: 'product-page',
    title: 'Product Details | Boba Royal',
    description: 'Detailed product information, reviews, and specifications.',
    keywords: ['boba product', 'product details', 'reviews'],
  },
  {
    path: '/cart',
    name: 'Cart',
    component: 'cart-page',
    title: 'Shopping Cart | Boba Royal',
    description: 'View and manage your shopping cart.',
    keywords: ['shopping cart', 'boba cart'],
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: 'checkout-page',
    title: 'Checkout | Boba Royal',
    description: 'Complete your purchase securely at Boba Royal.',
    keywords: ['checkout', 'payment', 'order'],
  },
  {
    path: '/login',
    name: 'Login',
    component: 'login-page',
    title: 'Login | Boba Royal',
    description: 'Sign in to your Boba Royal account.',
    keywords: ['login', 'sign in', 'account'],
  },
];

// ===== DEFAULT VALUES =====
export const DEFAULTS = {
  CURRENCY: 'GHS',
  LANGUAGE: 'en',
  ITEMS_PER_PAGE: 12,
  CART_EXPIRY_DAYS: 7,
};
