# BOBA ROYAL - AI Agent Instructions

## Architecture Overview

**Vanilla JS SPA** with Firebase backend - no frameworks, zero build tools. Client-side routing via `router.js`, real-time Firestore sync, Ghana-based e-commerce (GH₵ currency).

**Key Pattern**: Service-based architecture with real-time subscriptions
- `productService`, `cartService`, `authService`, `orderService` are ES6 modules in `src/utils/`
- All services use **Firestore real-time listeners** (`onSnapshot`) - never manually refresh data
- Cart persists to `localStorage`, products/orders to Firestore

## Critical Firebase Setup

**Region**: `europe-west1` (Belgium) - optimized for Ghana
**Rules**: Authenticated writes, public reads for products
**Storage**: Base64 images stored in Firestore (CORS workaround) - max 500KB per image

Admin user: `admin@bobaroyal.com` (hardcoded in rules)

## File Structure Rules

```
src/
├── pages/           # Standalone HTML pages (admin.html, shop.html, cart.html)
├── utils/           # Services - ALWAYS use ES6 imports: import service from './service.js'
├── data/            # Static product data (deprecated - use Firestore)
└── styles/          # variables.css for Tailwind customization
```

**Never** create `.jsx/.tsx` files - this is pure HTML/JS/CSS.

## Dev Workflow

**Start server**:
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve.ps1 -Port 5501
```

**Test URLs**:
- Admin: `http://localhost:5501/src/pages/admin.html`
- Shop: `http://localhost:5501/src/pages/shop.html`

**No build step** - edit → save → refresh browser.

## Code Patterns

### 1. Real-Time Data Sync (DO THIS)
```javascript
// ✅ Subscribe to Firestore changes
productService.subscribe((products) => {
  console.log('Products updated:', products.length);
  renderProducts(products);
});
```

```javascript
// ❌ NEVER do manual polling or one-time fetches for display data
const products = await productService.getAllProducts(); // Only for one-off operations
```

### 2. Currency Formatting
**Always use Ghana Cedis (GH₵)**:
```javascript
new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(price);
// Displays: GH₵9.99
```

### 3. Admin Product Upload
- **Image handling**: Use Base64 encoding (CORS bypass), stored directly in Firestore
- **Max size**: 500KB - validate before save
- **Modal behavior**: Close immediately after save, real-time listener updates table

### 4. Auth State Management
```javascript
authService.subscribe((user, loading) => {
  if (!loading && !user) window.location.href = 'auth.html';
});
```

**Never** check `authService.getCurrentUser()` synchronously on page load - always subscribe.

## Common Tasks

**Add new product field**:
1. Update `productService.addProduct()` data object
2. Add form input in `admin.html` modal
3. Update table render in `renderTable()`
4. Update shop card in `shop.html` render function

**Add new page**:
1. Create in `src/pages/`
2. Register route in `router.js` if using SPA routing
3. Import required services at top: `<script type="module">`

## Testing Checklist

- [ ] Test in **Mobile Preview** extension (already installed)
- [ ] Verify Firestore writes appear in Firebase Console
- [ ] Check browser console for subscription logs (`📦`, `✅`, `❌` emoji markers)
- [ ] Sign out/in to verify data persistence
- [ ] Test with slow 3G network (Dev Tools throttling)

## Firestore Rules Template
```javascript
match /products/{productId} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

## Don't Do This
- ❌ Add npm/webpack/build tools - defeats zero-dependency goal
- ❌ Use `fetch()` to re-query Firestore - subscriptions handle updates
- ❌ Store cart in Firestore - use `localStorage` (guest checkout support)
- ❌ Use USD currency - this is a Ghana-based shop (GH₵ only)
- ❌ Create API routes - this is client-side only

## Key Files to Reference
- `src/utils/productService.js` - Firestore subscription pattern
- `src/pages/admin.html` - Complex form handling, real-time table updates
- `src/pages/shop.html` - Product rendering, cart integration
- `firestore.rules` - Security model
- `scripts/serve.ps1` - Local dev server (PowerShell)
