import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDLPKm4ytW8lPKmz8qj7SFSZYC-yvUG4tg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "artgallery-6f3c4.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "artgallery-6f3c4",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "artgallery-6f3c4.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "213296779026",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:213296779026:web:9e3ba0e949cdbefa5d2dcb",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export default app;
