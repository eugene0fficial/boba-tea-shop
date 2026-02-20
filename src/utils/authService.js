// Authentication Service - Manages all auth operations and state
import { auth, db } from './firebase.js';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  confirmPasswordReset,
  verifyPasswordResetCode
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

class AuthService {
  constructor() {
    this.currentUser = null;
    this.firebaseUser = null; // Store raw Firebase user for token refresh
    this.loading = true;
    this.listeners = [];
    this.initAuthListener();
  }

  // Initialize auth state listener
  initAuthListener() {
    onAuthStateChanged(auth, async (user) => {
      this.firebaseUser = user; // Store raw Firebase user
      if (user) {
        const userProfile = await this.getUserProfile(user.uid);
        this.currentUser = {
          uid: user.uid,
          email: user.email,
          displayName: userProfile?.displayName || user.email.split('@')[0],
          ...userProfile
        };
      } else {
        this.currentUser = null;
      }
      this.loading = false;
      this.notifyListeners();
    });
  }

  // Subscribe to auth state changes
  subscribe(callback) {
    this.listeners.push(callback);
    callback(this.currentUser, this.loading);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  // Notify all subscribers of auth state change
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentUser, this.loading));
  }

  // Sign up new user
  async signUp(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const profileWrite = setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: email,
        displayName: displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Profile save timed out')), 12000);
      });

      await Promise.race([profileWrite, timeout]);

      return { success: true, user };
    } catch (error) {
      const message = error?.code ? this.getErrorMessage(error.code) : (error?.message || 'An error occurred. Please try again.');
      return { success: false, error: message };
    }
  }

  // Sign in existing user
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  // Sign out current user
  async logout() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  // Get user profile from Firestore
  async getUserProfile(uid) {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Get raw Firebase user (for token refresh and direct auth operations)
  getFirebaseUser() {
    return this.firebaseUser;
  }

  // Send password reset email
  async sendPasswordResetEmail(email, continueUrl) {
    try {
      const actionCodeSettings = continueUrl
        ? {
            url: continueUrl,
            handleCodeInApp: true,
          }
        : undefined;
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      return { success: true, message: `Password reset link sent to ${email}. Check your email!` };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  // Verify password reset code and reset password
  async resetPasswordWithCode(code, newPassword) {
    try {
      // Verify the code is valid
      const email = await verifyPasswordResetCode(auth, code);
      
      // Reset the password
      await confirmPasswordReset(auth, code, newPassword);
      
      return { success: true, message: 'Password reset successfully! You can now sign in with your new password.', email };
    } catch (error) {
      const errorMap = {
        'auth/invalid-action-code': 'The reset code has expired or is invalid. Please request a new password reset.',
        'auth/weak-password': 'Password should be at least 6 characters long.',
        'auth/user-disabled': 'This account has been disabled. Please contact support.'
      };
      return { success: false, error: errorMap[error.code] || this.getErrorMessage(error.code) };
    }
  }

  // Get user-friendly error messages
  getErrorMessage(errorCode) {
    const errorMessages = {
      'auth/email-already-in-use': 'This email is already registered. Please sign in instead.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/operation-not-allowed': 'Email/password accounts are not enabled. Please contact support.',
      'auth/weak-password': 'Password should be at least 6 characters long.',
      'auth/user-disabled': 'This account has been disabled. Please contact support.',
      'auth/user-not-found': 'No account found with this email. Please sign up first.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/invalid-credential': 'Invalid email or password. Please try again.',
      'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Please check your connection.',
      'auth/unauthorized-domain': 'This domain is not authorized for Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.',
    };
    return errorMessages[errorCode] || 'An error occurred. Please try again.';
  }
}

// Create singleton instance
const authService = new AuthService();
export default authService;
