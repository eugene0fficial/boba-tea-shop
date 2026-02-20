import { db } from './firebase.js';
import {
    collection,
    getDocs,
    doc,
    getDoc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

class CustomerService {
    constructor() {
        this.collectionName = 'users';
        this.collectionRef = collection(db, this.collectionName);
    }

    // Get all customers (admin)
    async getAllCustomers() {
        try {
            const q = query(this.collectionRef, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));
        } catch (error) {
            console.error('Error getting customers:', error);
            return [];
        }
    }

    // Get customer details
    async getCustomer(id) {
        try {
            const docRef = doc(db, this.collectionName, id);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            }
            return null;
        } catch (error) {
            console.error('Error getting customer:', error);
            return null;
        }
    }
}

const customerService = new CustomerService();
export default customerService;
