# 🚀 BOBA ROYAL - ROUTING SYSTEM GUIDE

## Overview

Boba Royal uses a **client-side hash routing system** for a seamless single-page application (SPA) experience. All navigation happens instantly without page reloads while maintaining browser history and SEO-friendly URLs.

---

## Quick Start

### Open the SPA
```bash
# Navigate to project directory
cd "C:\Users\EUGENE\Downloads\BOBA ROYAL"

# Start local server
python -m http.server 8000

# Open in browser
http://localhost:8000/spa.html
```

The router will:
1. Load navbar and footer once
2. Display Home page initially
3. Update page content on route changes
4. Maintain browser history (back/forward work)
5. Update metadata for SEO on each route

---

## Available Routes

| Route | Path | Page | Purpose |
|-------|------|------|---------|
| **Home** | `#/home` | `src/pages/home.html` | Landing page with hero, features, CTA |
| **Shop** | `#/shop` | `src/pages/shop.html` | Product listing with filters & sorting |
| **Product** | `#/product` | `src/pages/product.html` | Single product detail page |
| **Cart** | `#/cart` | `src/pages/cart.html` | Shopping cart with summary |
| **Checkout** | `#/checkout` | `src/pages/checkout.html` | Multi-step checkout process |

---

## File Structure

```
BOBA ROYAL/
├── spa.html                          # Main SPA entry point
├── src/
│   ├── utils/
│   │   ├── router.js                # Router engine (BobaRouter class)
│   │   └── constants.js             # Route definitions
│   ├── components/
│   │   ├── navbar.html              # Navigation (auto-loaded)
│   │   └── footer.html              # Footer (auto-loaded)
│   └── pages/
│       ├── home.html                # Home page
│       ├── shop.html                # Shop page
│       ├── product.html             # Product details
│       ├── cart.html                # Cart page
│       └── checkout.html            # Checkout page
```

---

## Router Usage Guide

### 1. Creating Links with Routing

Use `data-route` attribute and hash href:

```html
<!-- Correct - Will trigger router -->
<a href="#/shop" data-route="/shop" class="nav-link">
  Shop
</a>

<!-- Navigation links on pages -->
<a href="#/product" data-route="/product">
  View Product
</a>

<a href="#/cart" data-route="/cart">
  Go to Cart
</a>
```

**Why `data-route`?**
- `data-route`: Tells router which page to load
- `href="#/path"`: Updates URL hash (browser history)
- Together: Enables routing with proper browser back/forward

### 2. Programmatic Navigation

From JavaScript:

```javascript
// Navigate to a route
import { router } from './src/utils/router.js';

// Simple navigation
router.navigate('/shop');

// With history replacement (don't add to history)
router.navigate('/product', { replace: true });

// Check if route is active
if (router.isRouteActive('/shop')) {
  console.log('Currently on shop page');
}

// Get current route
const currentRoute = router.getCurrentRoute();
console.log(currentRoute.name); // "Shop"
```

### 3. Route Change Events

Listen for when routes change:

```javascript
// Listen to route changes
window.addEventListener('routeChange', (event) => {
  const route = event.detail;
  console.log(`Navigated to: ${route.name}`);
  console.log(`Title: ${route.title}`);
  // Update analytics, refresh data, etc.
});
```

### 4. Browser Navigation

- **URL bar**: Type `http://localhost:8000/spa.html#/shop`
- **Back/Forward**: Works naturally with browser history
- **Direct links**: Share URLs like `#/product?id=123`

---

## Active Link Styling

Navbar links automatically show active state:

```html
<!-- When on /shop route, this gets "active" class -->
<a data-route="/shop" href="#/shop" class="nav-link">
  Shop
</a>
<!-- Becomes: <a ... class="nav-link active"> -->
```

CSS active state (defined in navbar.html):

```css
a[data-route].active {
  color: #ee2b6c;  /* Primary color */
  font-weight: 600; /* Bold text */
}

a[data-route].active::after {
  content: '';
  width: 100%;
  height: 2px;
  background: currentColor;
}
```

**How it works:**
1. Router detects route change
2. Finds matching `[data-route]` link
3. Adds `active` class + `aria-current="page"`
4. Styling shows user current page

---

## SEO Implementation

### Automatic SEO Updates

Each route has SEO metadata that updates automatically:

```javascript
// From constants.js - Route definitions
{
  path: '/shop',
  name: 'Shop',
  title: 'Shop Premium Boba Ingredients | Boba Royal',
  description: 'Browse our full selection of premium boba...',
  keywords: ['boba shop', 'buy boba', 'tea ingredients']
}
```

**Router automatically updates:**

✅ `<title>` tag  
✅ `<meta name="description">`  
✅ `<meta name="keywords">`  
✅ `<link rel="canonical">`  
✅ Open Graph tags (social sharing)  
✅ Twitter Card meta tags  

**Example - Shop page:**
```html
<!-- Updates to: -->
<title>Shop Premium Boba Ingredients | Boba Royal</title>
<meta name="description" content="Browse our full selection...">
<meta property="og:title" content="Boba Royal - Shop">
<link rel="canonical" href=".../spa.html#/shop">
```

### Adding New Routes with SEO

Update `src/utils/constants.js`:

```javascript
export const ROUTE_CONFIG = [
  // ... existing routes
  {
    path: '/new-page',
    name: 'New Page',
    component: 'new-page',
    title: 'New Page Title | Boba Royal',
    description: 'Compelling description for search engines',
    keywords: ['keyword1', 'keyword2', 'keyword3'],
  }
];
```

---

## Router Architecture

### BobaRouter Class Methods

```javascript
// Navigation
router.navigate(path, options)          // Navigate to route
router.back()                           // Go back in history
router.forward()                        // Go forward
router.goHome()                         // Return to home

// Route Management
router.registerRoute(routeConfig)       // Add new route
router.getRoute(path)                   // Get route info
router.getRoutes()                      // Get all routes
router.getCurrentRoute()                // Get current route
router.isRouteActive(path)              // Check if active

// Metadata Updates
router.updatePageMetadata(route)        // Update SEO tags
router.updateActiveLinks(path)          // Highlight nav links
```

### Router Lifecycle

```
User clicks link with data-route
    ↓
Router intercepts click
    ↓
Route validation (route exists?)
    ↓
beforeLoad hook runs (if defined)
    ↓
URL hash updates
    ↓
Page content loads
    ↓
SEO metadata updates
    ↓
Active links highlighted
    ↓
afterLoad hook runs (if defined)
    ↓
routeChange event fires
```

---

## Advanced Features

### 1. Route Hooks (Before/After)

Execute code when entering/leaving routes:

```javascript
// In constants.js
{
  path: '/checkout',
  name: 'Checkout',
  // ...
  beforeLoad: async () => {
    // Validate user is logged in
    if (!user.isLoggedIn) {
      router.navigate('/login');
      throw new Error('Must be logged in');
    }
    // Fetch cart data
    await fetchCart();
  },
  afterLoad: () => {
    // Initialize checkout form
    initCheckoutForm();
    // Track page view
    analytics.trackPageView('checkout');
  }
}
```

### 2. Query Parameters

Preserve data in URLs:

```javascript
// Navigate with product ID
router.navigate('/product?id=123');

// Retrieve in page
const params = new URLSearchParams(window.location.hash.split('?')[1]);
const productId = params.get('id'); // "123"
```

### 3. Browser State

Pass data through navigation:

```javascript
// Navigate with state
history.pushState({ productId: 123 }, '', '#/product');

// Access state on popstate
window.addEventListener('popstate', (event) => {
  console.log(event.state); // { productId: 123 }
});
```

---

## Adding a New Page

### Step 1: Create Page File
Create `src/pages/my-page.html`:

```html
<div id="my-page" class="min-h-screen">
  <h1>My New Page</h1>
  <a href="#/shop" data-route="/shop">Back to Shop</a>
</div>

<script>
  console.log('My page loaded');
</script>
```

### Step 2: Add Route to Constants
Update `src/utils/constants.js`:

```javascript
export const ROUTES = {
  // ... existing
  MY_PAGE: '/my-page',
};

export const ROUTE_CONFIG = [
  // ... existing routes
  {
    path: '/my-page',
    name: 'My Page',
    component: 'my-page',
    title: 'My Page | Boba Royal',
    description: 'My page description',
    keywords: ['my', 'page', 'keywords'],
  }
];
```

### Step 3: Update SPA Loader
In `spa.html`, add route handling:

```javascript
async function loadPage(routePath) {
  // ... existing cases
  case ROUTES.MY_PAGE:
    pageFile = 'src/pages/my-page.html';
    break;
  // ... rest
}
```

### Step 4: Add Navigation Link
Update navbar or pages:

```html
<a href="#/my-page" data-route="/my-page" class="nav-link">
  My Page
</a>
```

**Done!** Route is live and indexed by router.

---

## Comparison: Hash Routing vs Server Routing

### Hash Routing (Current - ✅ Used)
```
URL: http://localhost:8000/spa.html#/shop
      └─ Server serves spa.html
         └ Router loads page content

✅ No server redeployment needed
✅ Works on static hosting
✅ All routes in one HTML file
✅ Faster development
```

### Server Routing (Alternative)
```
URL: http://localhost:8000/shop
      └ Server routes to shop.php/jsp/etc
         └ Server renders page

✅ Cleaner URLs
✅ Better for traditional servers
❌ Requires server configuration
❌ Slower deployments
```

**For your case: Hash routing is ideal** ✓

---

## Performance Tips

### 1. Lazy Load Components
```javascript
// Only load heavy components when needed
async function loadCheckoutLibrary() {
  if (!window.Checkout) {
    const module = await import('./checkout-lib.js');
    window.Checkout = module.default;
  }
}
```

### 2. Cache Pages
```javascript
const pageCache = new Map();

async function loadPageCached(route) {
  if (pageCache.has(route.path)) {
    return pageCache.get(route.path);
  }
  const content = await fetch(route.component);
  pageCache.set(route.path, content);
  return content;
}
```

### 3. Preload Likely Next Pages
```javascript
// Preload shop page if on home
function prefetchPages() {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = 'src/pages/shop.html';
  document.head.appendChild(link);
}
```

---

## Troubleshooting

### Routes not working?

**Issue**: Clicking links does nothing
**Solution**: 
- Check links have `data-route` attribute
- Verify href starts with `#/`
- Check router is initialized (console for errors)

```html
<!-- ✅ Correct -->
<a href="#/shop" data-route="/shop">Shop</a>

<!-- ❌ Wrong -->
<a href="/shop">Shop</a>  <!-- Missing # -->
<a href="shop">Shop</a>    <!-- Wrong format -->
```

### Back button not working?

**Issue**: Browser back doesn't go to previous page
**Solution**: 
- Use hash URLs consistently
- Don't use `history.replaceState` unless needed
- Check router.navigate is called (not direct location change)

### Active link not highlighting?

**Issue**: `active` class not being added
**Solution**:
- Ensure `data-route` matches ROUTES constant exactly (case sensitive)
- Check data-route="/shop" (lowercase with leading slash)
- Inspect element to verify active class in browser DevTools

### Page content blank?

**Issue**: Page loads but shows nothing
**Solution**:
- Check page file exists in correct location
- Open browser console for fetch errors
- Verify page HTML has valid structure

---

## Best Practices

### ✅ DO

1. **Use `data-route` for all navigation**
   ```html
   <a href="#/shop" data-route="/shop">Shop</a>
   ```

2. **Update constants when adding routes**
   ```javascript
   export const ROUTES = { MY_PAGE: '/my-page' };
   ```

3. **Include SEO metadata in route config**
   ```javascript
   { title: 'Page | Boba Royal', description: '...' }
   ```

4. **Use router for programmatic navigation**
   ```javascript
   router.navigate('/shop');
   ```

5. **Test all routes work** (home, shop, product, cart, checkout)

### ❌ DON'T

1. **Hardcode URLs without routes**
   ```javascript
   // Bad
   window.location = '#/shop';
   
   // Good
   router.navigate('/shop');
   ```

2. **Mix routing methods**
   ```javascript
   // Bad - inconsistent
   <a href="/shop">vs</a>
   <a href="#/shop">
   ```

3. **Forget SEO for new pages**
   ```javascript
   // Bad - missing SEO
   { path: '/page', name: 'Page' }
   
   // Good
   { path: '/page', name: 'Page', title: '...', description: '...' }
   ```

4. **Use direct `location.hash` changes**
   ```javascript
   // Bad
   location.hash = '#/shop';
   
   // Good
   router.navigate('/shop');
   ```

---

## Summary

| Feature | Status | Details |
|---------|--------|---------|
| **Hash Routing** | ✅ Implemented | URL format: `#/route` |
| **Navigation Links** | ✅ Implemented | Use `data-route` + hash href |
| **Active States** | ✅ Implemented | Auto-highlights current nav link |
| **SEO Friendly** | ✅ Implemented | Auto-updates metadata on route change |
| **Browser History** | ✅ Implemented | Back/forward buttons work |
| **Route Guards** | ✅ Ready | beforeLoad/afterLoad hooks |
| **Page Transitions** | ✅ Implemented | Fade-in animation |
| **Load Indicators** | ✅ Implemented | Loading spinner while fetching |

---

## Resources

- **Router File**: [src/utils/router.js](src/utils/router.js)
- **Routes Config**: [src/utils/constants.js](src/utils/constants.js#L101)
- **SPA Entry**: [spa.html](spa.html)
- **Navbar with Routes**: [src/components/navbar.html](src/components/navbar.html)

---

**Your routing system is production-ready! 🚀**

All pages are connected, navigation is seamless, URLs are SEO-friendly, and the SPA feels like a native app while being completely static-hostable.
