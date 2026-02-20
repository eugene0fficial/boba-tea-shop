import { db } from './firebase.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import authService from './authService.js';

class AuditLogService {
    constructor() {
        this.collectionName = 'audit_logs';
        this.collectionRef = collection(db, this.collectionName);
    }

    /**
     * Log an admin action
     * @param {string} action - Action type (e.g., CREATE_PRODUCT, DELETE_ORDER)
     * @param {string} targetId - ID of the object being acted upon
     * @param {Object} details - Additional details about the action
     */
    async log(action, targetId, details = {}) {
        try {
            const user = authService.getCurrentUser();
            const userEmail = user ? user.email : 'unknown';

            await addDoc(this.collectionRef, {
                action,
                targetId,
                details,
                performedBy: userEmail,
                timestamp: serverTimestamp()
            });
            console.log(`[AuditLog] ${action}: ${targetId}`);
        } catch (error) {
            console.error('Failed to write audit log:', error);
        }
    }
}

const auditLogService = new AuditLogService();
export default auditLogService;
