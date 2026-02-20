# Product Detail Page - Quick Reference

## Getting Started

### Load a Product
```
URL: #/product?id=prod_001
```

The page automatically:
1. Extracts product ID from URL
2. Loads product data from ProductService
3. Renders all product information
4. Sets up event listeners

### If Product Not Found
- Shows user-friendly error message
- Provides "Back to Shop" button
- Logs error to console

---

## How It Works

### 1. URL Detection
```javascript
const productId = this.getProductIdFromURL();
// Extracts 'prod_001' from '#/product?id=prod_001'
```

### 2. Product Loading
```javascript
this.product = productService.getProduct(productId);
```

### 3. Content Rendering
- Image gallery updates with product image
- Title, description, price update
- Ratings display with star count
- Stock status shows availability
- Related products load

### 4. Event Binding
- Quantity buttons connect to handlers
- Add to cart button saves to localStorage
- Wishlist toggle persists data
- Tab switching works

---

## Features

### Image Gallery
- Click thumbnails to change main image
- Responsive grid layout
- Smooth hover effects

### Quantity Selector
```
- Button  [1] + Button
```
- Range: 1 to stock amount
- Disabled if out of stock

### Add to Cart
```javascript
// Creates cart item
{
  id: 'prod_001',
  name: 'Product Name',
  price: 34.99,
  quantity: 2,
  image: 'url...',
  category: 'Category'
}

// Stored in localStorage.cart
// Merges quantities if already in cart
```

### Wishlist
- Click heart icon to toggle
- Saves to localStorage.wishlist
- Array of product IDs

### Related Products
- 4 products from same category
- Click to view product detail
- Excludes current product

---

## LocalStorage Format

### Cart
```javascript
JSON.parse(localStorage.getItem('cart'))
// Returns:
[
  {
    id: 'prod_001',
    name: 'Premium Matcha',
    price: 34.99,
    quantity: 2,
    image: 'https://...',
    category: 'Tea Base'
  },
  {
    id: 'prod_005',
    name: 'Coconut Milk',
    price: 12.99,
    quantity: 1,
    image: 'https://...',
    category: 'Milk'
  }
]
```

### Wishlist
```javascript
JSON.parse(localStorage.getItem('wishlist'))
// Returns:
['prod_001', 'prod_005', 'prod_013']
```

---

## Product Data Structure

```javascript
{
  id: 'prod_001',                    // Unique ID
  name: 'Premium Matcha Green Tea',  // Display name
  category: 'Tea Base',              // Category
  price: 34.99,                      // Current price
  originalPrice: 44.99,              // Sale price (null if no sale)
  image: 'https://...',              // Product image
  description: 'Grade A...',         // Full description
  stock: 24,                         // Available quantity
  badge: 'Best Seller',              // 'New', 'Sale', 'Best Seller'
  rating: 4.8,                       // 1-5 rating
  reviews: 328,                      // Review count
  sku: 'MAT-001',                    // SKU code
  weight: '100g',                    // Package weight
  origin: 'Japan',                   // Origin country
  shelf_life: '18 months'            // Expiration info
}
```

---

## Common Tasks

### Get Cart Total
```javascript
const cart = JSON.parse(localStorage.getItem('cart') || '[]');
const total = cart.reduce((sum, item) => 
  sum + (item.price * item.quantity), 0
);
```

### Check if in Wishlist
```javascript
const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
const isWishlisted = wishlist.includes('prod_001');
```

### Clear Cart
```javascript
localStorage.removeItem('cart');
```

### Clear Wishlist
```javascript
localStorage.removeItem('wishlist');
```

### Navigate to Product
```javascript
window.location.hash = `/product?id=${productId}`;
```

---

## Error Scenarios

### Missing Product ID
- Page shows: "No product specified"
- Error page displays with back button

### Invalid Product ID
- Page shows: "Product not found (ID: prod_999)"
- Suggests going back to shop

### Loading Error
- Page shows: "Failed to load product"
- Provides troubleshooting link

---

## Customization

### Change Success Message
In `showCartNotification()`:
```javascript
notification.innerHTML = `
  <span class="material-symbols-outlined">check_circle</span>
  <span>Custom message here</span>
`;
```

### Add Product Comparison
```javascript
// Navigate with multiple IDs
window.location.hash = 
  `/product?id=${id1}&compare=${id2}`;
```

### Add Inventory Alert
```javascript
if (product.stock < 5) {
  // Show "Limited quantity" warning
}
```

---

## Browser Compatibility

✅ Works in all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

⚠️ Requires:
- localStorage support
- ES6 modules
- Modern CSS (Tailwind)

---

## Debugging

### Check Product Loading
```javascript
console.log('Product:', productDetailController.product);
```

### Check Cart Storage
```javascript
console.log('Cart:', localStorage.getItem('cart'));
```

### Check Wishlist Storage
```javascript
console.log('Wishlist:', localStorage.getItem('wishlist'));
```

### Enable Console Logging
```javascript
// Add to ProductDetailController
console.log('Product loaded:', this.product.name);
console.log('Stock:', this.product.stock);
```

---

## API Integration (Future)

When ready to use backend API:

### Update Cart Save
```javascript
// Instead of localStorage
async addToCart() {
  const response = await fetch('/api/cart/add', {
    method: 'POST',
    body: JSON.stringify({
      productId: this.product.id,
      quantity: this.quantity
    })
  });
}
```

### Update Related Products
```javascript
// Instead of local search
async loadRelatedProducts() {
  const response = await fetch(
    `/api/products/${this.product.id}/related`
  );
  const related = await response.json();
}
```

---

## Performance Tips

1. **Images**: Use optimized images (600x600px)
2. **LocalStorage**: Limit cart to 50 items
3. **Related Products**: Load only when visible
4. **Tab Content**: Lazy load inactive tabs

---

## Troubleshooting

**Q: Product doesn't load**
A: Check URL format - should be `#/product?id=prod_001`

**Q: Cart not persisting**
A: Check localStorage is enabled in browser settings

**Q: Images not showing**
A: Verify image URLs are accessible (CORS)

**Q: Wishlist not updating**
A: Clear browser cache and reload

---

## Summary

✅ Fully dynamic product pages
✅ Works with 20 sample products  
✅ Cart & wishlist persistence
✅ Error handling included
✅ Related products auto-load
✅ Mobile responsive
✅ Production ready

**Start selling now! 🚀**

