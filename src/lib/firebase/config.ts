
'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Function to check if all required config values are present
const areConfigValuesPresent = () => {
  return Object.values(firebaseConfig).every(value => value);
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

// Initialize Firebase only if config is valid and on the client side
if (typeof window !== 'undefined' && areConfigValuesPresent()) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    // If initialization fails, keep app and auth as null
    app = null;
    auth = null;
  }
} else if (typeof window !== 'undefined') {
    console.warn("Firebase config is missing. Please check your .env file.");
}


export { app, auth };
