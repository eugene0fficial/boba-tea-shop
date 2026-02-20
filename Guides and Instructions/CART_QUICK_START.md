# 🛒 Shopping Cart System - Quick Start Guide

**Get Started in 5 Minutes**

---

## 📦 WHAT'S INCLUDED

Your shopping cart system has:
- ✅ Full product management (add, update, remove, quantities)
- ✅ Real-time calculations (subtotal, tax, shipping, total)
- ✅ localStorage persistence (data survives browser restart)
- ✅ Dynamic navbar badge (shows item count)
- ✅ Free shipping thresholds ($50+)
- ✅ Promo code support (WELCOME10, SUMMER20, SHIP5)
- ✅ Empty cart state handling
- ✅ Responsive mobile/tablet/desktop design

---

## 🚀 HOW IT WORKS

### 1. **Adding Items to Cart**

From product detail page, user clicks "Add to Cart":
```javascript
// Behind the scenes:
const product = productService.getProduct('prod_001');
cartService.addToCart(product, 2);  // Add 2 items
```

**Result**:
- Item appears in cart
- Navbar badge updates
- If item already in cart, quantity increases
- Data saved to localStorage

### 2. **Viewing the Cart**

Navigate to `/src/pages/cart.html`

**Shows**:
- All items with images, prices, quantities
- Item totals
- Free shipping notice (if $50+)
- Shipping threshold progress (if < $50)
- Order summary with totals

### 3. **Updating Quantities**

Click +/- buttons or type quantity:
```javascript
// Behind the scenes:
cartService.increaseQuantity('prod_001');
cartService.decreaseQuantity('prod_001');
cartService.updateQuantity('prod_001', 5);
```

**Result**:
- Quantity updates immediately
- Totals recalculate
- Navbar badge updates
- Data persists

### 4. **Removing Items**

Click delete button:
```javascript
// Behind the scenes:
cartService.removeFromCart('prod_001');
```

**Result**:
- Item removed from cart
- Totals recalculate
- Navbar updates
- If last item, empty cart message shows

---

## 💻 QUICK REFERENCE

### Add to Cart (from Product Page)
```javascript
cartService.addToCart(product, quantity);

// Example:
const product = {
  id: 'prod_001',
  name: 'Premium Matcha',
  price: 34.99,
  image: 'url',
  category: 'Tea Base',
  stock: 100,
  sku: 'MATCHA-100G'
};
cartService.addToCart(product, 2);
```

### Get Cart Data
```javascript
const cart = cartService.getCart();
// Returns: [{ id, name, price, quantity, ... }, ...]

const totals = cartService.calculateTotals();
// Returns: { subtotal, shipping, tax, total, itemCount }

const itemCount = cartService.getItemCount();
// Returns: 5 (total quantity)
```

### Update/Remove Items
```javascript
// Increase quantity by 1
cartService.increaseQuantity('prod_001');

// Decrease quantity by 1 (removes if reaches 0)
cartService.decreaseQuantity('prod_001');

// Set specific quantity
cartService.updateQuantity('prod_001', 3);

// Remove completely
cartService.removeFromCart('prod_001');

// Clear entire cart
cartService.clearCart();
```

### Listen for Changes
```javascript
// Subscribe to updates
const unsubscribe = cartService.subscribe((cartSummary) => {
  console.log('Cart updated:', cartSummary);
  // Update UI here
});

// Unsubscribe when done
unsubscribe();
```

### Apply Promo Code
```javascript
cartService.applyPromoCode('WELCOME10');
// Result: { success: true, discount: 0.10, message: '10% off!' }

// Valid codes:
// WELCOME10 - 10% discount
// SUMMER20 - 20% discount
// SHIP5 - $5 off shipping
```

---

## 📊 PRICING BREAKDOWN

### Example Cart
```
Product 1: Premium Matcha ($34.99) × 2 = $69.98
Product 2: Tapioca Pearls ($18.99) × 1 = $18.99
Product 3: Green Tea ($24.99) × 2 = $49.98
                              Subtotal: $138.95

Shipping: FREE (subtotal > $50) = $0.00
Tax (8%):                        = $11.12
                              
TOTAL:                           = $150.07
```

### Shipping Tiers
```
Subtotal < $25:     $9.99 (Express)
Subtotal $25-$49:   $6.99 (Standard)
Subtotal ≥ $50:     FREE (Free Shipping)
```

### Tax Rate
```
Tax = Subtotal × 0.08 (8%)
```

---

## 🎯 COMMON TASKS

### Task: Add Item to Cart
```javascript
// From product detail page
const product = productService.getProduct('prod_001');
const quantity = parseInt(document.getElementById('quantity').value);
cartService.addToCart(product, quantity);
```

### Task: Show Cart Item Count
```javascript
const count = cartService.getItemCount();
document.querySelector('.navbar-cart-badge').textContent = count;
```

### Task: Calculate Order Total
```javascript
const totals = cartService.calculateTotals();
console.log(`Order Total: $${totals.total.toFixed(2)}`);
```

### Task: Check if Product in Cart
```javascript
const inCart = cartService.isInCart('prod_001');
if (inCart) {
  console.log('Already in cart');
}
```

### Task: Get All Cart Items
```javascript
const items = cartService.getCart();
items.forEach(item => {
  console.log(`${item.name}: ${item.quantity}x $${item.price}`);
});
```

### Task: Clear Cart (Checkout)
```javascript
// After order placed
cartService.clearCart();
// Cart is now empty
```

---

## 🔗 FILE LOCATIONS

| Feature | File | Key Component |
|---------|------|---------------|
| Cart Logic | `src/utils/cartService.js` | CartService class |
| Cart Page UI | `src/pages/cart.html` | CartPageController class |
| Navbar Badge | `index.html` | initializeCartBadge() function |
| Product Integration | `src/pages/product.html` | ProductDetailController.addToCart() |

---

## 🧪 TESTING

### Test Add to Cart
1. Go to product page
2. Select quantity
3. Click "Add to Cart"
4. Check navbar badge (should show count)
5. Go to cart page (should see item)

### Test Update Quantity
1. Go to cart page
2. Click +/- on any item
3. Quantity updates immediately
4. Order summary recalculates
5. Navbar badge updates

### Test Remove Item
1. Go to cart page
2. Hover over item
3. Click delete icon
4. Item removed
5. Totals update

### Test Free Shipping
1. Add items totaling $50+
2. Go to cart page
3. Should see "You get free shipping!" message
4. Shipping should be "Free"

### Test Promo Code
1. Go to cart page
2. Enter "WELCOME10"
3. Click Apply
4. Should see success message

### Test Empty Cart
1. Remove all items from cart
2. Should see "Your cart is empty" message
3. "Continue Shopping" button visible

---

## 🐛 DEBUGGING TIPS

### View Cart in Console
```javascript
// Open browser console (F12) and type:
cartService.getCart()              // View all items
cartService.calculateTotals()      // View calculations
JSON.parse(localStorage.getItem('boba_royal_cart'))  // View raw data
```

### Check Navbar Badge
```javascript
// In console:
document.querySelector('.navbar-cart-badge').textContent
// Should show item count
```

### Monitor Changes
```javascript
// Subscribe and log all changes
cartService.subscribe(summary => {
  console.log('Cart changed:', summary);
});
```

### Test Promo Code
```javascript
// In console:
cartService.applyPromoCode('WELCOME10')
// Should return: { success: true, discount: 0.10, ... }
```

---

## ✨ KEY FEATURES

### ✅ Real-Time Sync
- Navbar updates instantly when cart changes
- Works while navigating between pages
- No page refresh needed

### ✅ Smart Quantity
- Automatically merges duplicate products
- Respects product stock limits
- Prevents invalid quantities

### ✅ Persistent Data
- Cart survives page refresh
- Cart survives browser restart
- Uses browser localStorage

### ✅ Responsive Design
- Mobile: Vertical stack with side actions
- Tablet: Two-column with sticky sidebar
- Desktop: Full-featured with sticky elements

### ✅ User Friendly
- Clear pricing breakdown
- Free shipping incentives
- Friendly error messages
- Empty state guidance

---

## 📱 RESPONSIVE BREAKPOINTS

| Device | Width | Layout |
|--------|-------|--------|
| Mobile | < 768px | Full-width items, stacked |
| Tablet | 768px - 1024px | 2-column with sidebar |
| Desktop | > 1024px | Full layout with sticky sidebar |

---

## 🎓 LEARNING RESOURCES

### Understand CartService
- Read `src/utils/cartService.js` comments
- Review class methods and parameters
- Check calculateTotals() logic

### Understand Cart Page
- Read `src/pages/cart.html` JavaScript section
- Review CartPageController class
- Check renderCart() and updateSummary()

### Understand Navbar Integration
- Read `index.html` script section
- Review initializeCartBadge() function
- Check subscription pattern

---

## 🚀 NEXT STEPS

1. **Test Add to Cart** - Go to product page and test adding items
2. **View Cart** - Navigate to /src/pages/cart.html
3. **Update Quantities** - Try +/- buttons
4. **Test Navbar** - Check badge updates as you shop
5. **Try Promo Codes** - Enter WELCOME10
6. **Build Checkout** - Next phase: checkout page

---

## 📞 QUICK HELP

**Q: Where is the cart data stored?**
A: In browser's localStorage under key `boba_royal_cart`

**Q: Does cart work across pages?**
A: Yes! CartService syncs everywhere via subscriptions

**Q: Can I customize shipping rates?**
A: Yes! Edit CartService.calculateShipping() method

**Q: How do I add new promo codes?**
A: Add to validCodes object in CartService.applyPromoCode()

**Q: What if localStorage is disabled?**
A: Cart won't persist, but page will still work

---

*Shopping Cart System - Ready to Use! 🚀*
