import { db } from './firebase.js';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    getDoc,
    runTransaction,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

class OrderService {
    constructor() {
        this.collectionName = 'orders';
        this.collectionRef = collection(db, this.collectionName);
    }

    // Subscribe to real-time updates
    subscribe(callback) {
        const q = query(this.collectionRef, orderBy('createdAt', 'desc'));
        return onSnapshot(q, (snapshot) => {
            const orders = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));
            callback(orders);
        });
    }

    // Get all orders (admin)
    async getAllOrders() {
        try {
            const q = query(this.collectionRef, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                // Convert timestamp to Date object if it exists
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));
        } catch (error) {
            console.error('Error getting orders:', error);
            return [];
        }
    }

    // Create new order with Atomic Transaction for Stock Management
    async createOrder(orderData) {
        try {
            const result = await runTransaction(db, async (transaction) => {
                // 1. Check/Reserve Stock for all items
                for (const item of orderData.items) {
                    const productRef = doc(db, 'products', item.id);
                    const productDoc = await transaction.get(productRef);
                    if (!productDoc.exists()) {
                        throw new Error(`Product ${item.name} does not exist!`);
                    }

                    const currentStock = productDoc.data().stock || 0;
                    if (currentStock < item.quantity) {
                        throw new Error(`Insufficient stock for ${item.name}. Only ${currentStock} left.`);
                    }

                    // 2. Decrement Stock
                    transaction.update(productRef, {
                        stock: currentStock - item.quantity,
                        updatedAt: serverTimestamp()
                    });
                }

                // 3. Create Order
                // Note: addDoc is not available directly on transaction object in v9 modular SDK 
                // but we can compute a new ID and set it using transaction.set
                const newOrderRef = doc(collection(db, 'orders'));
                transaction.set(newOrderRef, {
                    ...orderData,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                    orderStatus: 'pending'
                });

                return newOrderRef.id;
            });

            console.log('Order created successfully with ID:', result);
            return { success: true, id: result };

        } catch (error) {
            console.error('Transaction failed: ', error);
            return { success: false, error: error.message };
        }
    }

    // Update order status
    async updateOrderStatus(id, status) {
        try {
            const docRef = doc(db, this.collectionName, id);
            await updateDoc(docRef, {
                orderStatus: status,
                updatedAt: serverTimestamp()
            });
            return { success: true };
        } catch (error) {
            console.error('Error updating order:', error);
            return { success: false, error: error.message };
        }
    }

    // Get User Orders
    async getUserOrders(userId) {
        try {
            const q = query(this.collectionRef, where('customer_id', '==', userId), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));
        } catch (error) {
            console.error('Error getting user orders:', error);
            return [];
        }
    }
}

const orderService = new OrderService();
export default orderService;
