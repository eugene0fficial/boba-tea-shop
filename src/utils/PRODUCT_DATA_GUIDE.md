# Product Data Layer Documentation

## Overview

The product data layer provides a complete, scalable system for managing and displaying boba products throughout the application. It separates data from UI, making the system maintainable and easy to extend.

## Architecture

### Three-Layer System

```
Data Layer (products.js)
    ↓
Service Layer (productService.js)
    ↓
UI Layer (shop.html, product.html, etc.)
```

### Layer Breakdown

#### 1. **Data Layer** (`src/data/products.js`)
- **Purpose**: Single source of truth for all product data
- **Content**: 
  - Product database (20 products across 5 categories)
  - Product categories constant
  - Raw export functions
- **Direct Access**: Used only by service layer
- **Format**: ES6 modules

#### 2. **Service Layer** (`src/utils/productService.js`)
- **Purpose**: Business logic and data manipulation
- **Content**: `ProductService` class with methods
- **Key Responsibility**: All filtering, sorting, searching operations
- **Usage**: Imported by UI components
- **Pattern**: Singleton instance exported as `productService`

#### 3. **UI Layer** (Components)
- **Purpose**: Render products using service data
- **Components**: 
  - Shop page (`src/pages/shop.html`)
  - Product detail page (`src/pages/product.html`)
  - Product cards component
- **Direct Data Access**: Via `productService` only
- **Responsibilities**: Rendering, user interactions, event handling

---

## Product Data Structure

### Product Object Schema

```javascript
{
  id: 'prod_001',                    // Unique identifier
  name: 'Premium Matcha Green Tea',  // Product name
  category: 'Tea Base',              // Category (from PRODUCT_CATEGORIES)
  price: 34.99,                      // Current selling price
  originalPrice: 44.99,              // Original price (null if no discount)
  image: 'https://...',              // Product image URL
  description: '...',                // Full description
  stock: 24,                         // Available quantity
  badge: 'Best Seller',              // Visual badge (null if none)
  rating: 4.8,                       // Average rating (1-5)
  reviews: 328,                      // Total review count
  sku: 'MAT-001',                    // Stock keeping unit
  weight: '100g',                    // Package weight
  origin: 'Japan',                   // Country of origin
  shelf_life: '18 months',           // Expiration timeframe
}
```

### Product Categories

```javascript
PRODUCT_CATEGORIES = {
  TEA_BASE: 'Tea Base',              // Teas, powders, concentrates
  MILK: 'Milk & Creamers',          // Milk powders, creamers
  SYRUP: 'Syrups & Sweeteners',     // Flavoring syrups, sweeteners
  TOPPINGS: 'Toppings',              // Boba, jelly, pudding, etc.
  ACCESSORIES: 'Accessories',        // Tools, straws, containers
}
```

---

## Service Layer API

### Core Methods

#### `getAllProducts()`
Returns all products in database.

```javascript
const allProducts = productService.getAllProducts();
// Returns: Array of 20 products
```

#### `getProduct(id)`
Get single product by ID.

```javascript
const product = productService.getProduct('prod_001');
// Returns: { id: 'prod_001', name: 'Premium Matcha...', ... }
```

#### `getByCategory(category)`
Get all products in specific category.

```javascript
const teaProducts = productService.getByCategory('Tea Base');
// Returns: Array of 4 products
```

#### `getCategories()`
Get all available categories.

```javascript
const categories = productService.getCategories();
// Returns: ['Tea Base', 'Milk & Creamers', ...]
```

### Filtering & Searching

#### `filter(filters)`
Advanced filtering with multiple criteria.

```javascript
// Filter by category and price
const filtered = productService.filter({
  category: 'Tea Base',
  minPrice: 20,
  maxPrice: 50,
  minRating: 4.5,
  inStock: true,
  sortBy: 'price_low'
});
```

**Supported filter options:**
- `category` (string): Filter by category name
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `minRating` (number): Minimum rating (1-5)
- `inStock` (boolean): Only in-stock products
- `search` (string): Search in name/description
- `sortBy` (string): Sort option (see below)

**Sort options:**
- `'price_low'`: Low to high price
- `'price_high'`: High to low price
- `'name_asc'`: A to Z name
- `'name_desc'`: Z to A name
- `'rating_high'`: Highest rating first
- `'reviews'`: Most reviews first
- `'newest'`: New products first

#### `search(query)`
Search products by name or description.

```javascript
const results = productService.search('matcha');
// Returns: Products containing 'matcha' in name or description
```

### Utility Methods

#### `getInStock()`
Get only available products.

```javascript
const available = productService.getInStock();
```

#### `getFeatured()`
Get products with badges.

```javascript
const featured = productService.getFeatured();
// Returns: Products marked with 'New', 'Sale', 'Best Seller', etc.
```

#### `getTopRated(limit)`
Get highest-rated products.

```javascript
const topRated = productService.getTopRated(6);
// Returns: 6 highest-rated products
```

#### `getBestsellers(limit)`
Get most-reviewed products.

```javascript
const bestsellers = productService.getBestsellers(6);
```

#### `getRelated(productId, limit)`
Get related products (same category).

```javascript
const related = productService.getRelated('prod_001', 4);
```

#### `getPriceStats()`
Get price range information.

```javascript
const stats = productService.getPriceStats();
// Returns: { min: 6.99, max: 79.99, average: 28.45 }
```

---

## Usage in Components

### Shop Page Implementation

```javascript
import { productService } from '../utils/productService.js';

// Get products
const products = productService.getAllProducts();

// Apply filters
const filtered = productService.filter({
  category: selectedCategory,
  maxPrice: maxPriceValue,
  sortBy: sortOption
});

// Render products
filtered.forEach(product => {
  const card = createProductCard(product);
  gridElement.appendChild(card);
});
```

### Product Detail Page Implementation

```javascript
// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// Load product data
const product = productService.getProduct(productId);

// Display product details
document.querySelector('.product-name').textContent = product.name;
document.querySelector('.product-price').textContent = `$${product.price}`;
document.querySelector('.product-image').src = product.image;

// Load related products
const related = productService.getRelated(productId, 4);
```

---

## Data Flow Example

### Complete Filtering Workflow

```javascript
// 1. User selects filters in UI
// 2. Filter event handler calls:

const filters = {
  category: 'Toppings',
  minPrice: 10,
  maxPrice: 20,
  sortBy: 'price_low'
};

// 3. Service applies filters
const results = productService.filter(filters);

// 4. Results: [
//   { name: 'Measuring Cup', price: 6.99, ... },
//   { name: 'Popping Boba', price: 16.99, ... },
//   { name: 'Rainbow Jelly Cubes', price: 12.99, ... },
// ]

// 5. UI renders filtered products
results.forEach(product => renderCard(product));
```

---

## Adding New Products

### Process

1. **Add to `src/data/products.js`** in `PRODUCTS` array:

```javascript
{
  id: 'prod_021',
  name: 'New Product Name',
  category: PRODUCT_CATEGORIES.TEA_BASE,
  price: 25.99,
  originalPrice: null,
  image: 'https://image-url.jpg',
  description: 'Product description',
  stock: 50,
  badge: 'New',
  rating: 4.5,
  reviews: 0,
  sku: 'NEW-001',
  weight: '100g',
  origin: 'Origin Country',
  shelf_life: '18 months',
}
```

2. **No other changes needed** - service will automatically include it

3. **Automatic features**:
   - Available in all searches/filters
   - Included in category listings
   - Sortable by all criteria
   - Can have badge/discount applied

---

## Performance Optimizations

### Current Implementation
- All filtering done client-side (fast, no server calls)
- Products loaded once on page initialization
- No pagination (all products rendered)

### Future Enhancements
1. **Pagination**: Load 12 products per page, paginate through results
2. **Server-side API**: Switch to REST API for dynamic data
3. **Search debouncing**: Delay search queries 300ms
4. **Product caching**: Store recently viewed products
5. **Lazy loading**: Load product images on demand

---

## Integration Points

### Shop Page (`src/pages/shop.html`)
- ✅ Imports `productService`
- ✅ Uses `filter()` for all filtering
- ✅ Renders dynamic product cards
- ✅ Category filters functional
- ✅ Price range filtering
- ✅ Sorting implemented

### Product Detail Page (`src/pages/product.html`)
- 🔄 To be updated: Use `getProduct()` by URL ID
- 🔄 To be updated: Load related products
- 🔄 To be updated: Dynamic reviews/ratings

### Cart Functionality
- 🔄 To be updated: Integrate `productService`
- 🔄 To be updated: Check availability with `isAvailable()`
- 🔄 To be updated: Update stock with `updateStock()`

---

## File Structure

```
src/
├── data/
│   └── products.js              ← Raw product data
├── utils/
│   └── productService.js        ← Service layer
└── pages/
    ├── shop.html                ← Uses productService
    ├── product.html             ← Uses productService
    └── cart.html                ← Uses productService
```

---

## Migration Path: Static → API

To migrate from static data to API:

1. **Create API endpoint** that returns products (same JSON structure)
2. **Update `src/data/products.js`**:

```javascript
export async function getAllProducts() {
  const response = await fetch('/api/products');
  return response.json();
}
```

3. **Update `ProductService`** to handle async:

```javascript
async getProduct(id) {
  const product = await getProductById(id);
  return product;
}
```

4. **UI components**: Minimal changes needed (same interface)

---

## Troubleshooting

### Products not showing on shop page?
- ✅ Check console for errors
- ✅ Verify `productService` imports correctly
- ✅ Ensure products.js has `id` field (required)
- ✅ Check category names match exactly

### Filtering not working?
- ✅ Verify filter object has correct property names
- ✅ Check `category` value matches `PRODUCT_CATEGORIES`
- ✅ Ensure price values are numbers

### Related products not showing?
- ✅ Call `getRelated(productId, limit)` with valid product ID
- ✅ Verify product exists (use `getProduct()` first)
- ✅ Check category has multiple products

---

## Summary

The product data layer provides:

✅ **20+ structured products** with full attributes
✅ **5 categories** with automatic organization
✅ **15+ query methods** for filtering and searching
✅ **Flexible filtering** by category, price, rating, stock
✅ **Multiple sorting** options
✅ **Easy extensibility** for new products/features
✅ **API-ready architecture** for future backend integration
✅ **Zero hardcoding** in UI - completely dynamic

