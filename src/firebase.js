import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDLGxIiOAsyjXKQRxWrnrChBJWQhAhhw",
  authDomain: "monster-tierlist.firebaseapp.com",
  projectId: "monster-tierlist",
  storageBucket: "monster-tierlist.firebasestorage.app",
  messagingSenderId: "298549967896",
  appId: "1:298549967896:web:3d6de11459b89c2443976d"
};

const app = initializeApp(firebaseConfig);

// Firestore (database)
export const db = getFirestore(app);

// Storage (foto’s)
export const storage = getStorage(app);