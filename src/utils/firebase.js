// Firebase Configuration and Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Firebase Configuration (Replace with your actual config)
const firebaseConfig = {
  apiKey: "AIzaSyB_xMA79FXHcd95hUT9PxD7oP-s6JwTfUk",
  authDomain: "boba-royal.firebaseapp.com",
  projectId: "boba-royal",
  storageBucket: "boba-royal.firebasestorage.app",
  messagingSenderId: "529843840307",
  appId: "1:529843840307:web:dc27acdab2471653234a46",
  measurementId: "G-28S67R7XMD"
};

const isFirebaseConfigured = !(
  firebaseConfig.apiKey.startsWith('AIzaSyD4') ||
  firebaseConfig.messagingSenderId === '123456789012'
);

if (typeof window !== 'undefined') {
  window.__firebaseConfigured = isFirebaseConfigured;
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Set persistence to local (survives browser refresh)
setPersistence(auth, browserLocalPersistence).catch(err => {
  console.error('Persistence error:', err);
});

export { auth, db, storage, app };
