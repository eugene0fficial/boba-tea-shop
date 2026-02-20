/* ========================================
   PRODUCTS DATA
   Structured product database
   ======================================== */

/**
 * Product Categories
 * Used for filtering and organization
 */
export const PRODUCT_CATEGORIES = {
  TEA_BASE: 'Tea Base',
  MILK: 'Milk & Creamers',
  SYRUP: 'Syrups & Sweeteners',
  TOPPINGS: 'Toppings',
  ACCESSORIES: 'Accessories',
};

/**
 * Products Database
 * Complete product catalog with all attributes
 */
export const PRODUCTS = [
  // ===== TEA BASE =====
  {
    id: 'prod_001',
    name: 'Premium Matcha Green Tea',
    category: PRODUCT_CATEGORIES.TEA_BASE,
    price: 34.99,
    originalPrice: 44.99,
    image: 'https://images.unsplash.com/photo-1557803183-3461fcaadaa5?w=600&h=600&fit=crop',
    description: 'Grade A ceremonial matcha from Uji, Japan. Vibrant green powder with naturally sweet, smooth flavor.',
    stock: 24,
    badge: 'Best Seller',
    rating: 4.8,
    reviews: 328,
    sku: 'MAT-001',
    weight: '100g',
    origin: 'Japan',
    shelf_life: '18 months',
  },
  {
    id: 'prod_002',
    name: 'Organic Green Tea Powder',
    category: PRODUCT_CATEGORIES.TEA_BASE,
    price: 24.99,
    originalPrice: 34.99,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Premium organic green tea powder. Light, refreshing flavor with powerful antioxidants.',
    stock: 35,
    badge: 'New',
    rating: 4.6,
    reviews: 156,
    sku: 'GRN-001',
    weight: '200g',
    origin: 'China',
    shelf_life: '24 months',
  },
  {
    id: 'prod_003',
    name: 'Black Tea Concentrate',
    category: PRODUCT_CATEGORIES.TEA_BASE,
    price: 19.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Strong, bold black tea concentrate. Perfect for chai lattes and milk tea.',
    stock: 42,
    badge: null,
    rating: 4.7,
    reviews: 214,
    sku: 'BLK-001',
    weight: '250ml',
    origin: 'India',
    shelf_life: '18 months',
  },
  {
    id: 'prod_004',
    name: 'Oolong Tea Blend',
    category: PRODUCT_CATEGORIES.TEA_BASE,
    price: 28.99,
    originalPrice: 38.99,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Premium oolong blend with fruity notes. Semi-fermented for the perfect balance.',
    stock: 18,
    badge: 'Sale',
    rating: 4.5,
    reviews: 89,
    sku: 'OOL-001',
    weight: '150g',
    origin: 'Taiwan',
    shelf_life: '24 months',
  },

  // ===== MILK & CREAMERS =====
  {
    id: 'prod_005',
    name: 'Creamy Coconut Milk',
    category: PRODUCT_CATEGORIES.MILK,
    price: 12.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1535228313694-4fd50287759d?w=600&h=600&fit=crop',
    description: 'Rich, creamy coconut milk powder. Makes drinks luxuriously smooth and authentic.',
    stock: 56,
    badge: null,
    rating: 4.7,
    reviews: 342,
    sku: 'COC-001',
    weight: '200g',
    origin: 'Thailand',
    shelf_life: '18 months',
  },
  {
    id: 'prod_006',
    name: 'Oat Milk Powder',
    category: PRODUCT_CATEGORIES.MILK,
    price: 15.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Vegan oat milk powder. Creamy, plant-based alternative with subtle vanilla notes.',
    stock: 28,
    badge: 'Organic',
    rating: 4.6,
    reviews: 198,
    sku: 'OAT-001',
    weight: '180g',
    origin: 'USA',
    shelf_life: '12 months',
  },
  {
    id: 'prod_007',
    name: 'Almond Milk Powder',
    category: PRODUCT_CATEGORIES.MILK,
    price: 14.99,
    originalPrice: 19.99,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Smooth almond milk powder. Dairy-free, keto-friendly alternative for your favorite drinks.',
    stock: 31,
    badge: 'Sale',
    rating: 4.4,
    reviews: 127,
    sku: 'ALM-001',
    weight: '170g',
    origin: 'California',
    shelf_life: '12 months',
  },
  {
    id: 'prod_008',
    name: 'Sweetened Condensed Milk',
    category: PRODUCT_CATEGORIES.MILK,
    price: 8.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1557803183-3461fcaadaa5?w=600&h=600&fit=crop',
    description: 'Traditional sweetened condensed milk. Authentic ingredient for Vietnamese-style coffee.',
    stock: 64,
    badge: null,
    rating: 4.8,
    reviews: 456,
    sku: 'SCM-001',
    weight: '300g',
    origin: 'Vietnam',
    shelf_life: '24 months',
  },

  // ===== SYRUPS & SWEETENERS =====
  {
    id: 'prod_009',
    name: 'Brown Sugar Syrup',
    category: PRODUCT_CATEGORIES.SYRUP,
    price: 11.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Rich brown sugar syrup. Essential for classic boba bubble tea flavor.',
    stock: 89,
    badge: 'Best Seller',
    rating: 4.9,
    reviews: 512,
    sku: 'BRN-001',
    weight: '400ml',
    origin: 'Taiwan',
    shelf_life: '12 months',
  },
  {
    id: 'prod_010',
    name: 'Honey Sweetener',
    category: PRODUCT_CATEGORIES.SYRUP,
    price: 13.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Pure natural honey. Perfect for adding natural sweetness and floral notes.',
    stock: 42,
    rating: 4.7,
    reviews: 234,
    sku: 'HON-001',
    weight: '350ml',
    origin: 'New Zealand',
    shelf_life: '24 months',
  },
  {
    id: 'prod_011',
    name: 'Mango Syrup',
    category: PRODUCT_CATEGORIES.SYRUP,
    price: 10.99,
    originalPrice: 14.99,
    image: 'https://images.unsplash.com/photo-1535228313694-4fd50287759d?w=600&h=600&fit=crop',
    description: 'Tropical mango flavoring syrup. Adds vibrant mango taste to any beverage.',
    stock: 35,
    badge: 'Sale',
    rating: 4.5,
    reviews: 167,
    sku: 'MNG-001',
    weight: '300ml',
    origin: 'Philippines',
    shelf_life: '12 months',
  },
  {
    id: 'prod_012',
    name: 'Taro Flavor Powder',
    category: PRODUCT_CATEGORIES.SYRUP,
    price: 16.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1535228313694-4fd50287759d?w=600&h=600&fit=crop',
    description: 'Premium taro root powder. Creates stunning purple drinks with authentic taro flavor.',
    stock: 28,
    badge: 'New',
    rating: 4.6,
    reviews: 145,
    sku: 'TAR-001',
    weight: '200g',
    origin: 'Thailand',
    shelf_life: '18 months',
  },

  // ===== TOPPINGS =====
  {
    id: 'prod_013',
    name: 'Premium Black Tapioca Pearls',
    category: PRODUCT_CATEGORIES.TOPPINGS,
    price: 18.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Classic black boba pearls. Chewy texture, perfect chewy consistency when cooked.',
    stock: 73,
    badge: 'Best Seller',
    rating: 4.9,
    reviews: 628,
    sku: 'BLK-TAPI-001',
    weight: '1kg',
    origin: 'Taiwan',
    shelf_life: '24 months',
  },
  {
    id: 'prod_014',
    name: 'Popping Boba (Passion Fruit)',
    category: PRODUCT_CATEGORIES.TOPPINGS,
    price: 16.99,
    originalPrice: 21.99,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Fruity popping boba with passion fruit flavor. Bursts with flavor in your mouth.',
    stock: 44,
    badge: 'Sale',
    rating: 4.7,
    reviews: 298,
    sku: 'POP-BOBA-001',
    weight: '500g',
    origin: 'Japan',
    shelf_life: '12 months',
  },
  {
    id: 'prod_015',
    name: 'Rainbow Jelly Cubes',
    category: PRODUCT_CATEGORIES.TOPPINGS,
    price: 12.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1535228313694-4fd50287759d?w=600&h=600&fit=crop',
    description: 'Colorful jelly cubes with mixed fruit flavors. Adds visual appeal and fun texture.',
    stock: 37,
    badge: 'New',
    rating: 4.5,
    reviews: 156,
    sku: 'JEL-RB-001',
    weight: '400g',
    origin: 'Taiwan',
    shelf_life: '18 months',
  },
  {
    id: 'prod_016',
    name: 'Pudding Cups',
    category: PRODUCT_CATEGORIES.TOPPINGS,
    price: 14.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Silky smooth pudding cups. Pre-portioned for convenience, creamy texture.',
    stock: 52,
    rating: 4.6,
    reviews: 189,
    sku: 'PUD-001',
    weight: '500g (10 cups)',
    origin: 'Singapore',
    shelf_life: '6 months',
  },

  // ===== ACCESSORIES =====
  {
    id: 'prod_017',
    name: 'Stainless Steel Boba Spoon',
    category: PRODUCT_CATEGORIES.ACCESSORIES,
    price: 7.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'Durable stainless steel spoon with wide, flat bowl for scooping boba.',
    stock: 156,
    badge: null,
    rating: 4.8,
    reviews: 412,
    sku: 'ACC-SPOON-001',
    weight: '50g',
    origin: 'Taiwan',
    shelf_life: 'N/A',
  },
  {
    id: 'prod_018',
    name: 'Wide Reusable Straws',
    category: PRODUCT_CATEGORIES.ACCESSORIES,
    price: 9.99,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1535228313694-4fd50287759d?w=600&h=600&fit=crop',
    description: 'Set of 4 eco-friendly stainless steel straws. Perfect for boba drinks, includes brush.',
    stock: 89,
    badge: 'Eco-Friendly',
    rating: 4.7,
    reviews: 267,
    sku: 'ACC-STRW-001',
    weight: '150g',
    origin: 'USA',
    shelf_life: 'N/A',
  },
  {
    id: 'prod_019',
    name: 'Measuring Cup',
    category: PRODUCT_CATEGORIES.ACCESSORIES,
    price: 6.99,
    originalPrice: 9.99,
    image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33e90?w=600&h=600&fit=crop',
    description: 'Graduated measuring cup with ml and oz markings. Essential for accurate recipes.',
    stock: 124,
    badge: 'Sale',
    rating: 4.6,
    reviews: 198,
    sku: 'ACC-CUP-001',
    weight: '80g',
    origin: 'China',
    shelf_life: 'N/A',
  },
  {
    id: 'prod_020',
    name: 'Complete Boba Brewing Kit',
    category: PRODUCT_CATEGORIES.ACCESSORIES,
    price: 49.99,
    originalPrice: 79.99,
    image: 'https://images.unsplash.com/photo-1597318972784-a5a6d6c18e80?w=600&h=600&fit=crop',
    description: 'All-in-one kit: spoon, straws, measuring cup, recipe guide. Perfect starter kit.',
    stock: 31,
    badge: 'Best Seller',
    rating: 4.9,
    reviews: 534,
    sku: 'KIT-BREW-001',
    weight: '500g',
    origin: 'Taiwan',
    shelf_life: 'N/A',
  },
];

/**
 * Get all products
 */
export function getAllProducts() {
  return PRODUCTS;
}

/**
 * Get products by category
 */
export function getProductsByCategory(category) {
  return PRODUCTS.filter(product => product.category === category);
}

/**
 * Get product by ID
 */
export function getProductById(id) {
  return PRODUCTS.find(product => product.id === id);
}

/**
 * Get all unique categories
 */
export function getAllCategories() {
  return Object.values(PRODUCT_CATEGORIES);
}

/**
 * Search products by name or description
 */
export function searchProducts(query) {
  const lowercaseQuery = query.toLowerCase();
  return PRODUCTS.filter(product => 
    product.name.toLowerCase().includes(lowercaseQuery) ||
    product.description.toLowerCase().includes(lowercaseQuery)
  );
}

/**
 * Get products by price range
 */
export function getProductsByPriceRange(minPrice, maxPrice) {
  return PRODUCTS.filter(product => product.price >= minPrice && product.price <= maxPrice);
}

/**
 * Get in-stock products only
 */
export function getInStockProducts() {
  return PRODUCTS.filter(product => product.stock > 0);
}

/**
 * Get featured products (with badges)
 */
export function getFeaturedProducts() {
  return PRODUCTS.filter(product => product.badge !== null && product.badge !== undefined);
}

/**
 * Get top-rated products
 */
export function getTopRatedProducts(limit = 6) {
  return [...PRODUCTS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

/**
 * Get bestselling products (by review count)
 */
export function getBestsellingProducts(limit = 6) {
  return [...PRODUCTS]
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, limit);
}

/**
 * Export for module systems
 */
export default {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  getAllProducts,
  getProductsByCategory,
  getProductById,
  getAllCategories,
  searchProducts,
  getProductsByPriceRange,
  getInStockProducts,
  getFeaturedProducts,
  getTopRatedProducts,
  getBestsellingProducts,
};
