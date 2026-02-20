/* ========================================
   PRODUCT SERVICE
   Real Firestore database implementation
   ======================================== */

import { db, storage } from './firebase.js';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
import auditLogService from './auditLogService.js';

class ProductService {
  constructor() {
    this.collectionName = 'products';
    this.collectionRef = collection(db, this.collectionName);
  }

  // Subscribe to real-time updates
  subscribe(callback) {
    console.log('🔔 Setting up real-time product subscription...');
    try {
      // Use simple collection reference without orderBy to avoid index requirement
      return onSnapshot(this.collectionRef, (snapshot) => {
        console.log(`📡 Snapshot received: ${snapshot.docs.length} documents`);
        const docs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        // Filter out soft deleted items and sort client-side
        const activeProducts = docs
          .filter(p => !p.deleted)
          .sort((a, b) => {
            // Sort by createdAt descending (newest first)
            const aTime = a.createdAt?.toMillis?.() || a.createdAt?.seconds * 1000 || 0;
            const bTime = b.createdAt?.toMillis?.() || b.createdAt?.seconds * 1000 || 0;
            return bTime - aTime;
          });
        console.log(`✅ Sending ${activeProducts.length} active products to listeners`);
        callback(activeProducts);
      }, (error) => {
        console.error('❌ Firestore subscription error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        // If there's a permission error, try without auth requirement
        if (error.code === 'permission-denied') {
          console.log('🔄 Retrying with public read...');
        }
      });
    } catch (err) {
      console.error('❌ Failed to set up subscription:', err);
      throw err;
    }
  }

  /**
   * Get all products from Firestore and filter client-side for "deleted!=true"
   * @returns {Promise<Array>} Array of all products
   */
  async getAllProducts() {
    try {
      // Simple query without orderBy to avoid index requirement
      const querySnapshot = await getDocs(this.collectionRef);
      const docs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Filter out soft deleted items and sort client-side
      return docs
        .filter(p => !p.deleted)
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || a.createdAt?.seconds * 1000 || 0;
          const bTime = b.createdAt?.toMillis?.() || b.createdAt?.seconds * 1000 || 0;
          return bTime - aTime;
        });
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  }

  /**
   * Get product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Object|null>} Product object or null
   */
  async getProduct(id) {
    try {
      const docRef = doc(db, this.collectionName, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.deleted) return null; // Treat as not found if deleted
        return { id: docSnap.id, ...data };
      }
      return null;
    } catch (error) {
      console.error('Error getting product:', error);
      return null;
    }
  }

  /**
   * Check if SKU exists
   * @param {string} sku 
   * @returns {Promise<boolean>}
   */
  async checkSkuExists(sku) {
    if (!sku) return false;
    const q = query(this.collectionRef, where('sku', '==', sku));
    const querySnapshot = await getDocs(q);

    // Check if any matching doc is NOT deleted
    // Effectively allows reusing SKU if the old one is soft deleted
    const activeDocs = querySnapshot.docs.filter(d => !d.data().deleted);
    return activeDocs.length > 0;
  }

  /**
   * Add new product to Firestore
   * @param {Object} productData - Product details
   * @returns {Promise<Object>} Success status and new ID
   */
  async addProduct(productData) {
    try {
      console.log('📦 ProductService: Adding product to Firestore...');
      
      // Auto-generate SKU if not provided
      const sku = productData.sku || `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // Validate Unique SKU
      const exists = await this.checkSkuExists(sku);
      if (exists) {
        console.error('SKU already exists:', sku);
        return { success: false, error: `SKU '${sku}' already exists.` };
      }

      const data = {
        ...productData,
        sku,
        deleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        stock: parseInt(productData.stock) || 0,
        price: parseFloat(productData.price) || 0,
        rating: productData.rating || 4.5,
        reviews: productData.reviews || 0
      };

      console.log('Writing to Firestore collection:', this.collectionName, 'Data:', data);
      const docRef = await addDoc(this.collectionRef, data);
      console.log('✅ Product saved to Firestore with ID:', docRef.id);

      // Audit
      try {
        await auditLogService.log('CREATE_PRODUCT', docRef.id, { name: data.name });
      } catch (auditErr) {
        console.warn('Audit log failed (non-critical):', auditErr);
      }

      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('❌ Error adding product to Firestore:', error);
      console.error('Error details:', error.code, error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update existing product
   * @param {string} id - Product ID
   * @param {Object} productData - Updated fields
   */
  async updateProduct(id, productData) {
    try {
      const docRef = doc(db, this.collectionName, id);
      const currentSnap = await getDoc(docRef);
      const currentData = currentSnap.data();

      // Price History
      if (currentData.price !== productData.price) {
        const historyRef = collection(docRef, 'price_history');
        await addDoc(historyRef, {
          oldPrice: currentData.price,
          newPrice: productData.price,
          changedAt: serverTimestamp(),
          changedBy: 'admin' // In real app, get user ID
        });
      }

      await updateDoc(docRef, {
        ...productData,
        updatedAt: serverTimestamp()
      });

      // Audit
      await auditLogService.log('UPDATE_PRODUCT', id, { changes: Object.keys(productData) });

      return { success: true };
    } catch (error) {
      console.error('Error updating product:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete product (Soft Delete)
   * @param {string} id - Product ID
   */
  async deleteProduct(id) {
    try {
      const docRef = doc(db, this.collectionName, id);
      // Soft delete
      await updateDoc(docRef, {
        deleted: true,
        deletedAt: serverTimestamp()
      });

      // Audit
      await auditLogService.log('DELETE_PRODUCT', id, { type: 'soft_delete' });

      return { success: true };
    } catch (error) {
      console.error('Error deleting product:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Upload image to Firebase Storage
   * @param {File} file - The file object to upload
   * @returns {Promise<Object>} Success status and download URL
   */
  async uploadImage(file) {
    try {
      if (!storage) {
        console.error("Firebase Storage is NOT initialized. Check firebase.js export.");
        throw new Error("Storage service not available");
      }
      console.log("Uploading file:", file.name, "Size:", file.size);
      const storageRef = ref(storage, 'products/' + Date.now() + '_' + file.name);

      // Upload
      let snapshot;
      try {
        snapshot = await uploadBytes(storageRef, file);
      } catch (uploadError) {
        console.error("Firebase Storage Upload Error:", uploadError);
        // Common errors: unauthorized (rules), cors, quota
        if (uploadError.code === 'storage/unauthorized') {
          throw new Error("Permission denied. You must be an admin to upload.");
        }
        throw uploadError;
      }

      // Get URL
      const url = await getDownloadURL(snapshot.ref);
      return { success: true, url };
    } catch (error) {
      console.error('Error uploading image:', error);
      return { success: false, error: error.code || error.message };
    }
  }

  /**
   * Search products (client-side for now to avoid complex queries)
   */
  async search(searchTerm) {
    const products = await this.getAllProducts();
    const query = searchTerm.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }

  /**
   * Filter products
   */
  async filter(category) {
    const products = await this.getAllProducts();
    if (!category || category === 'All') return products;
    return products.filter(p => p.category === category);
  }

  /**
   * Get categories (static list matching the design)
   */
  getCategories() {
    return ['Tea Base', 'Topping', 'Syrup', 'Powder', 'Equipment'];
  }
}

const productService = new ProductService();
export default productService;
