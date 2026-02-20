# Quick Start: Using Products in Your Pages

## 🚀 For Developers

### Import the Service
```javascript
import { productService } from '../utils/productService.js';
```

### Get All Products
```javascript
const products = productService.getAllProducts();
// Returns array of 20 products
```

### Filter Products
```javascript
// Single category
const teaProducts = productService.getByCategory('Tea Base');

// Advanced filtering
const filtered = productService.filter({
  category: 'Toppings',
  minPrice: 10,
  maxPrice: 20,
  inStock: true,
  sortBy: 'price_low'
});
```

### Get Single Product
```javascript
const product = productService.getProduct('prod_001');
console.log(product.name);      // 'Premium Matcha Green Tea'
console.log(product.price);     // 34.99
console.log(product.category);  // 'Tea Base'
```

### Search
```javascript
const results = productService.search('matcha');
// Returns products with 'matcha' in name or description
```

---

## 📊 Product Data Available

Every product has these properties:
```javascript
{
  id: 'prod_001',              // Unique ID
  name: 'Product Name',        // Display name
  category: 'Tea Base',        // Category
  price: 34.99,                // Current price
  originalPrice: 44.99,        // Sale price (null if no sale)
  image: 'https://...',        // Image URL
  description: 'Full desc...'  // Long description
  stock: 24,                   // Available qty
  badge: 'Best Seller',        // 'New', 'Sale', 'Best Seller' (null if none)
  rating: 4.8,                 // 1-5 stars
  reviews: 328,                // Review count
  sku: 'MAT-001',              // Stock keeping unit
  weight: '100g',              // Package size
  origin: 'Japan',             // Origin country
  shelf_life: '18 months'      // Expiration info
}
```

---

## 🎯 Common Patterns

### Display Product List
```javascript
const products = productService.getAllProducts();
const html = products.map(p => `
  <div class="product">
    <img src="${p.image}" />
    <h3>${p.name}</h3>
    <p>$${p.price}</p>
    ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
    ${p.stock > 0 ? '<button>Add to Cart</button>' : '<span>Out of Stock</span>'}
  </div>
`).join('');
```

### Build Category List
```javascript
const categories = productService.getCategories();
// Returns: ['Tea Base', 'Milk & Creamers', 'Syrups & Sweeteners', 'Toppings', 'Accessories']

categories.forEach(cat => {
  const count = productService.getByCategory(cat).length;
  console.log(`${cat}: ${count} products`);
});
```

### Show Related Products
```javascript
const productId = 'prod_001';
const related = productService.getRelated(productId, 4);
// Returns 4 products from same category
```

---

## 📁 File Locations

| File | Purpose | Import |
|------|---------|--------|
| `src/data/products.js` | Product database | Use service instead |
| `src/utils/productService.js` | Query service | `import { productService }` |
| `src/pages/shop.html` | Live demo | Already integrated |
| `src/utils/PRODUCT_DATA_GUIDE.md` | Full API docs | Read for details |

---

## ✨ Shop Page Features (Already Working!)

✅ Dynamic product grid (responsive 1-4 columns)
✅ Category filter (checkboxes)
✅ Price range slider
✅ Sort by price/name/rating
✅ Search (client-side)
✅ Stock indicators
✅ Discount badges
✅ Product ratings/reviews
✅ Add to cart button
✅ "No results" message
✅ Reset filters button

---

## 🔧 Common Tasks

### Add Product to Store
Edit `src/data/products.js`, add to `PRODUCTS` array:
```javascript
{
  id: 'prod_021',
  name: 'New Product',
  category: PRODUCT_CATEGORIES.TEA_BASE,
  price: 25.99,
  // ... other fields
}
```

### Get Best Sellers
```javascript
const bestsellers = productService.getBestsellers(6);
// Returns top 6 by review count
```

### Get Top Rated
```javascript
const topRated = productService.getTopRated(6);
// Returns top 6 by rating
```

### Get Featured (has badge)
```javascript
const featured = productService.getFeatured();
// Returns products with badge
```

### Get In Stock Only
```javascript
const available = productService.getInStock();
// Returns products with stock > 0
```

### Get Price Stats
```javascript
const stats = productService.getPriceStats();
console.log(stats.min);     // 6.99
console.log(stats.max);     // 79.99
console.log(stats.average); // 28.45
```

---

## 🚨 Troubleshooting

**Products not showing?**
- Check browser console for errors
- Verify import path is correct: `'../utils/productService.js'`
- Ensure script type is `module`: `<script type="module">`

**Filter not working?**
- Check category name matches exactly (e.g., 'Tea Base' not 'tea base')
- Verify checkboxes have data-category attribute
- Check price values are numbers

**Search not finding products?**
- It searches in name AND description
- Search is case-insensitive
- Try shorter search terms

---

## 📚 Full API

Call these methods on `productService`:

```javascript
// Get products
getAllProducts()                    // All 20
getProduct(id)                      // Single by ID
getByCategory(category)             // By category
getCategories()                     // All categories
search(query)                       // Full-text search
getInStock()                        // In-stock only
getFeatured()                       // Has badge
getTopRated(limit)                  // Top rated
getBestsellers(limit)               // Most reviewed

// Filter & sort
filter(criteria)                    // Advanced filter
getPriceStats()                     // Min/max/avg price

// Relationships
getRelated(productId, limit)        // Same category
getRecommendations(limit)           // Top products

// Utility
getCategoriesWithCounts()           // Count per category
isAvailable(productId)              // In stock?
updateStock(productId, qty)         // Reduce stock
```

---

## 🎓 Examples by Use Case

### Shopping Cart Page
```javascript
// Get all products in cart
const cartIds = ['prod_001', 'prod_005', 'prod_013'];
const cartItems = cartIds.map(id => productService.getProduct(id));

// Calculate total
const total = cartItems.reduce((sum, p) => sum + (p.price * p.quantity), 0);
```

### Product Detail Page
```javascript
// Get ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// Load product
const product = productService.getProduct(productId);

// Show related
const related = productService.getRelated(productId, 4);
```

### Homepage Featured Section
```javascript
// Get recommendations
const featured = productService.getRecommendations(6);

// Get by specific category
const accessories = productService.getByCategory('Accessories');

// Get top deals
const sales = productService.getFeatured().filter(p => p.badge === 'Sale');
```

---

## 🔄 Migration to Backend API

When ready to use backend:

1. Update `src/data/products.js`:
```javascript
export async function getAllProducts() {
  const res = await fetch('/api/products');
  return res.json();
}
```

2. Update `ProductService` methods to use `await`
3. Rest of app works unchanged ✨

---

## 📞 Support

- See `PRODUCT_DATA_GUIDE.md` for complete API
- See `PRODUCT_DATA_IMPLEMENTATION.md` for architecture
- Check `shop.html` for working example
- 20 sample products included

**Everything is ready to use!** 🎉

