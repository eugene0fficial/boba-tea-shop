/**
 * ========================================
 * CART SERVICE
 * Manages all shopping cart operations
 * Handles localStorage persistence
 * ========================================
 */

class CartService {
  constructor() {
    this.cartKey = 'boba_royal_cart';
    this.taxRate = 0.08; // 8% tax
    this.freeShippingThreshold = 50; // Free shipping over ₵50
    this.listeners = []; // For real-time updates
  }

  /**
   * Get entire cart from localStorage
   * @returns {Array} Cart items array
   */
  getCart() {
    try {
      const cart = localStorage.getItem(this.cartKey);
      return cart ? JSON.parse(cart) : [];
    } catch (error) {
      console.error('Error retrieving cart:', error);
      return [];
    }
  }

  /**
   * Add item to cart or increase quantity if exists
   * @param {Object} product - Product to add
   * @param {number} quantity - Quantity to add
   * @returns {Object} Updated cart item
   */
  addToCart(product, quantity = 1) {
    if (!product || !product.id) {
      console.error('Invalid product:', product);
      return null;
    }

    let cart = this.getCart();
    // Find by id and buyType (unit/carton) to allow both in cart
    const existingItem = cart.find(item => item.id === product.id && item.buyType === product.buyType);

    if (existingItem) {
      // Product with same type already in cart - increase quantity
      existingItem.quantity += quantity;
    } else {
      // New product or new type - add to cart
      const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: quantity,
        image: product.image,
        category: product.category,
        sku: product.sku,
        stock: product.stock,
        buyType: product.buyType || 'unit',
        cartonSize: product.cartonSize || 1,
        unitPrice: product.unitPrice || 0
      };
      cart.push(cartItem);
    }

    this.saveCart(cart);
    this.notifyListeners();
    return existingItem || cart[cart.length - 1];
  }

  /**
   * Remove item from cart by ID
   * @param {string} productId - Product ID to remove
   * @returns {boolean} Success status
   */
  removeFromCart(productId) {
    let cart = this.getCart();
    const initialLength = cart.length;
    cart = cart.filter(item => item.id !== productId);

    if (cart.length < initialLength) {
      this.saveCart(cart);
      this.notifyListeners();
      return true;
    }
    return false;
  }

  /**
   * Update item quantity in cart
   * @param {string} productId - Product ID
   * @param {number} quantity - New quantity
   * @returns {Object|null} Updated item or null
   */
  updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      return this.removeFromCart(productId);
    }

    let cart = this.getCart();
    const item = cart.find(item => item.id === productId);

    if (item) {
      item.quantity = Math.min(quantity, item.stock); // Don't exceed stock
      this.saveCart(cart);
      this.notifyListeners();
      return item;
    }
    return null;
  }

  /**
   * Increase quantity of item by 1
   * @param {string} productId - Product ID
   * @returns {Object|null} Updated item or null
   */
  increaseQuantity(productId) {
    const cart = this.getCart();
    const item = cart.find(item => item.id === productId);
    if (item && item.quantity < item.stock) {
      return this.updateQuantity(productId, item.quantity + 1);
    }
    return null;
  }

  /**
   * Decrease quantity of item by 1
   * @param {string} productId - Product ID
   * @returns {Object|null} Updated item or null
   */
  decreaseQuantity(productId) {
    const cart = this.getCart();
    const item = cart.find(item => item.id === productId);
    if (item && item.quantity > 1) {
      return this.updateQuantity(productId, item.quantity - 1);
    } else if (item && item.quantity === 1) {
      this.removeFromCart(productId);
      return null;
    }
    return null;
  }

  /**
   * Clear entire cart
   * @returns {boolean} Success status
   */
  clearCart() {
    this.saveCart([]);
    this.notifyListeners();
    return true;
  }

  /**
   * Get cart item count
   * @returns {number} Total number of items
   */
  getItemCount() {
    return this.getCart().reduce((total, item) => total + item.quantity, 0);
  }

  /**
   * Get cart item quantity
   * @returns {number} Count of unique items
   */
  getUniqueItemCount() {
    return this.getCart().length;
  }

  /**
   * Calculate subtotal (before tax and shipping)
   * @returns {number} Subtotal amount
   */
  calculateSubtotal() {
    return this.getCart().reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  /**
   * Calculate tax amount
   * @param {number} subtotal - Subtotal amount
   * @returns {number} Tax amount
   */
  calculateTax(subtotal = null) {
    const amount = subtotal !== null ? subtotal : this.calculateSubtotal();
    return amount * this.taxRate;
  }

  /**
   * Calculate shipping cost
   * @param {number} subtotal - Subtotal amount
   * @returns {number} Shipping cost (0 if free shipping applies)
   */
  calculateShipping(subtotal = null) {
    const amount = subtotal !== null ? subtotal : this.calculateSubtotal();

    if (amount >= this.freeShippingThreshold) {
      return 0; // Free shipping
    }

    // Tiered shipping
    if (amount < 25) return 9.99;
    if (amount < 50) return 6.99;
    return 0;
  }

  /**
   * Calculate total (subtotal + tax + shipping)
   * @returns {Object} Complete order totals
   */
  calculateTotals() {
    const subtotal = this.calculateSubtotal();
    const shipping = this.calculateShipping(subtotal);
    const tax = this.calculateTax(subtotal);
    const total = subtotal + shipping + tax;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      itemCount: this.getItemCount(),
      uniqueItemCount: this.getUniqueItemCount()
    };
  }

  /**
   * Get cart summary
   * @returns {Object} Complete cart data
   */
  getCartSummary() {
    const cart = this.getCart();
    const totals = this.calculateTotals();
    return {
      items: cart,
      ...totals
    };
  }

  /**
   * Check if product is in cart
   * @param {string} productId - Product ID
   * @returns {boolean} Is in cart
   */
  isInCart(productId) {
    return this.getCart().some(item => item.id === productId);
  }

  /**
   * Get specific cart item
   * @param {string} productId - Product ID
   * @returns {Object|null} Cart item or null
   */
  getCartItem(productId) {
    return this.getCart().find(item => item.id === productId) || null;
  }

  /**
   * Apply promo code (stub for future implementation)
   * @param {string} code - Promo code
   * @returns {Object} Discount information
   */
  applyPromoCode(code) {
    // Stub implementation
    const validCodes = {
      'WELCOME10': { discount: 0.10, type: 'percentage', message: '10% off your order!' },
      'SUMMER20': { discount: 0.20, type: 'percentage', message: '20% off your order!' },
      'SHIP5': { discount: 5, type: 'fixed', message: '₵5 off shipping!' }
    };

    if (validCodes[code]) {
      return { success: true, ...validCodes[code] };
    }

    return { success: false, message: 'Invalid promo code' };
  }

  /**
   * Save cart to localStorage
   * @private
   */
  saveCart(cart) {
    try {
      localStorage.setItem(this.cartKey, JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  /**
   * Subscribe to cart changes
   * @param {Function} callback - Function to call on cart update
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    this.listeners.push(callback);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  /**
   * Notify all listeners of cart changes
   * @private
   */
  notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.getCartSummary());
      } catch (error) {
        console.error('Error in cart listener:', error);
      }
    });
  }
}

// Create global instance and attach to window
const cartService = new CartService();
if (typeof window !== 'undefined') {
  window.cartService = cartService;
  console.log('🛒 CartService initialized and attached to window');
} else {
  console.error('❌ Window object not available - CartService not attached');
}
