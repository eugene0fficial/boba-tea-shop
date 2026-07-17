// Authentication Service - Manages all auth operations and state
import { auth, db } from './firebase.js';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  confirmPasswordReset,
  verifyPasswordResetCode,
  sendEmailVerification,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  fetchSignInMethodsForEmail,
  reload,
  linkWithPopup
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
    this.readyResolved = false;
    this.readyPromise = new Promise(resolve => {
      this.resolveReady = resolve;
    });
    this.initAuthListener();
  }

  // Initialize auth state listener
  initAuthListener() {
    onAuthStateChanged(auth, async (user) => {
      this.firebaseUser = user; // Store raw Firebase user
      if (user) {
        await this.refreshFirebaseUser();
        const userProfile = await this.getUserProfile(user.uid);
        this.currentUser = {
          uid: user.uid,
          email: user.email,
          emailVerified: !!user.emailVerified,
          displayName: userProfile?.displayName || user.displayName || user.email.split('@')[0],
          photoURL: userProfile?.avatarUrl || user.photoURL || null,
          ...userProfile
        };
      } else {
        this.currentUser = null;
      }
      this.loading = false;
      if (!this.readyResolved) {
        this.readyResolved = true;
        this.resolveReady?.();
      }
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
  async signUp(email, password, displayName, continueUrl, phoneNumber = '') {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const existingMethods = await fetchSignInMethodsForEmail(auth, normalizedEmail);
      if (existingMethods.length > 0) {
        return { success: false, error: 'An account already exists for this email. Please sign in instead.' };
      }

      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const user = userCredential.user;

      if (displayName) {
        await updateProfile(user, { displayName });
      }

      await this.sendEmailVerificationWithFallback(user, continueUrl);

      const profileWrite = setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: normalizedEmail,
        displayName: displayName,
        phoneNumber: phoneNumber || null,
        phoneVerified: false,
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
      return { success: false, error: message, code: error?.code || null };
    }
  }

  // Sign in existing user
  async signIn(email, password, continueUrl) {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        await this.sendEmailVerificationWithFallback(user, continueUrl);
        return { success: false, requiresEmailVerification: true, user, error: 'Please verify your email. We just sent you a new verification link.' };
      }

      return { success: true, user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  // Sign in with Google
  async signInWithGoogle(continueUrl) {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      if (user && !user.emailVerified) {
        await this.sendEmailVerificationWithFallback(user, continueUrl);
      }
      await this.ensureUserProfile(user);
      return { success: true, user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code, error) };
    }
  }

  // Sign in with Apple
  async signInWithApple(continueUrl) {
    try {
      const provider = new OAuthProvider('apple.com');
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      if (user && !user.emailVerified) {
        await this.sendEmailVerificationWithFallback(user, continueUrl);
      }
      await this.ensureUserProfile(user);
      return { success: true, user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code, error) };
    }
  }

  async linkWithGoogle() {
    const user = this.getFirebaseUser();
    if (!user) {
      return { success: false, error: 'Please sign in first.' };
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await linkWithPopup(user, provider);
      this.firebaseUser = result.user;
      await this.ensureUserProfile(result.user);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code, error) };
    }
  }

  async linkWithApple() {
    const user = this.getFirebaseUser();
    if (!user) {
      return { success: false, error: 'Please sign in first.' };
    }

    try {
      const provider = new OAuthProvider('apple.com');
      const result = await linkWithPopup(user, provider);
      this.firebaseUser = result.user;
      await this.ensureUserProfile(result.user);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code, error) };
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

  // Wait for the initial auth state to resolve
  whenReady() {
    return this.readyPromise;
  }

  // Get raw Firebase user (for token refresh and direct auth operations)
  getFirebaseUser() {
    return this.firebaseUser;
  }

  // Refresh firebase user to capture email verification changes
  async refreshFirebaseUser() {
    if (!this.firebaseUser) return;
    try {
      await reload(this.firebaseUser);
    } catch (error) {
      console.warn('Unable to refresh auth state:', error);
    }
  }

  isEmailVerified() {
    return !!this.firebaseUser?.emailVerified;
  }

  getLinkedProviders() {
    return this.firebaseUser?.providerData?.map(provider => provider.providerId) || [];
  }

  isFullyAuthenticated() {
    return this.isAuthenticated() && this.isEmailVerified();
  }

  async sendVerificationEmail(continueUrl) {
    const user = this.getFirebaseUser();
    if (!user) {
      return { success: false, error: 'No signed-in user found.' };
    }
    try {
      await this.sendEmailVerificationWithFallback(user, continueUrl);
      return { success: true, message: 'Verification email sent. Please check your inbox.' };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  async refreshEmailVerificationStatus() {
    await this.refreshFirebaseUser();
    return this.isEmailVerified();
  }

  async sendEmailVerificationWithFallback(user, continueUrl) {
    const actionCodeSettings = this.getSafeActionCodeSettings(continueUrl, false);

    try {
      await sendEmailVerification(user, actionCodeSettings);
      return true;
    } catch (error) {
      if (error?.code === 'auth/unauthorized-continue-uri') {
        await sendEmailVerification(user);
        return true;
      }
      throw error;
    }
  }

  async sendPasswordResetEmailWithFallback(email, continueUrl) {
    const actionCodeSettings = this.getSafeActionCodeSettings(continueUrl, true);

    try {
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      return true;
    } catch (error) {
      if (error?.code === 'auth/unauthorized-continue-uri') {
        await sendPasswordResetEmail(auth, email);
        return true;
      }
      throw error;
    }
  }

  async ensureUserProfile(user) {
    if (!user) return;
    const existing = await this.getUserProfile(user.uid);
    if (existing) return;

    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0] || 'Boba Royal',
      avatarUrl: user.photoURL || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  async updateUserProfile({ displayName, avatarUrl }) {
    const user = this.getFirebaseUser();
    if (!user) {
      return { success: false, error: 'No signed-in user found.' };
    }

    try {
      const profileUpdates = {};
      const docUpdates = {};

      if (typeof displayName === 'string' && displayName.trim()) {
        profileUpdates.displayName = displayName.trim();
        docUpdates.displayName = displayName.trim();
      }

      if (avatarUrl === null) {
        profileUpdates.photoURL = null;
        docUpdates.avatarUrl = null;
      } else if (typeof avatarUrl === 'string' && avatarUrl.trim()) {
        profileUpdates.photoURL = avatarUrl.trim();
        docUpdates.avatarUrl = avatarUrl.trim();
      }

      if (Object.keys(profileUpdates).length) {
        await updateProfile(user, profileUpdates);
      }

      if (Object.keys(docUpdates).length) {
        await setDoc(doc(db, 'users', user.uid), {
          ...docUpdates,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      await this.refreshFirebaseUser();
      this.currentUser = {
        ...this.currentUser,
        ...docUpdates,
        displayName: docUpdates.displayName || this.currentUser?.displayName || user.displayName,
        photoURL: avatarUrl === null ? null : (docUpdates.avatarUrl || user.photoURL || this.currentUser?.photoURL || null),
      };
      this.notifyListeners();

      return { success: true };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code, error) };
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email, continueUrl) {
    try {
      await this.sendPasswordResetEmailWithFallback(email, continueUrl);
      return { success: true, message: `Password reset link sent to ${email}. Check your email!` };
    } catch (error) {
      return { success: false, error: this.getErrorMessage(error.code) };
    }
  }

  getSafeActionCodeSettings(continueUrl, handleCodeInApp) {
    if (!continueUrl || !this.isSafeContinueUrl(continueUrl)) {
      return undefined;
    }

    return {
      url: continueUrl,
      handleCodeInApp,
    };
  }

  isSafeContinueUrl(continueUrl) {
    try {
      const url = new URL(continueUrl, window.location.href);
      const safeHosts = new Set([
        'localhost',
        '127.0.0.1',
        'boba-royal.web.app',
        'bobaroyalgh.com',
        'www.bobaroyalgh.com'
      ]);

      return safeHosts.has(url.hostname);
    } catch (error) {
      return false;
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
  getErrorMessage(errorCode, error = null) {
    const errorMessages = {
      'auth/email-already-in-use': 'This email is already registered. Please sign in instead.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/operation-not-allowed': 'This auth operation is disabled or unavailable. Check Email/Password and Phone providers, SMS region policy, and project billing status.',
      'auth/weak-password': 'Password should be at least 6 characters long.',
      'auth/user-disabled': 'This account has been disabled. Please contact support.',
      'auth/user-not-found': 'No account found with this email. Please sign up first.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/invalid-credential': 'Invalid email or password. Please try again.',
      'auth/unauthorized-continue-uri': 'This email link could not use the requested return URL. The system will fall back to a safe default.',
      'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Please check your connection.',
      'auth/unauthorized-domain': 'This domain is not authorized for Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.',
      'auth/account-exists-with-different-credential': 'An account already exists with this email. Sign in using the original method, then link your provider in profile settings.',
      'auth/provider-already-linked': 'This provider is already linked to your account.',
      'auth/credential-already-in-use': 'This provider is already linked to another account. Please sign in with that provider.',
      'auth/popup-closed-by-user': 'Sign-in popup was closed before completing. Please try again.',
      'auth/popup-blocked': 'Popup was blocked by the browser. Please allow popups and try again.',
      'auth/password-does-not-meet-requirements': 'Password must include at least one uppercase letter.',
      'auth/invalid-phone-number': 'Please enter a valid phone number.',
      'auth/missing-phone-number': 'Please enter your phone number.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/quota-exceeded': 'SMS quota exceeded. Please try again later.',
      'auth/invalid-verification-code': 'Invalid verification code. Please check the SMS and try again.',
      'auth/captcha-check-failed': 'reCAPTCHA verification failed. Please try again.',
    };
    if (errorCode) {
      return errorMessages[errorCode] || 'An error occurred. Please try again.';
    }

    const message = error?.message || '';
    if (message.includes('PASSWORD_DOES_NOT_MEET_REQUIREMENTS')) {
      return 'Password must include at least one uppercase letter.';
    }
    if (message.includes('account-exists-with-different-credential')) {
      return errorMessages['auth/account-exists-with-different-credential'];
    }
    return 'An error occurred. Please try again.';
  }
}

// Create singleton instance
const authService = new AuthService();
export default authService;
