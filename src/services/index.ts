/**
 * Service Layer Switchboard
 *
 * Currently running on mock/in-memory/localStorage implementation.
 * To activate live Firebase services:
 * 1. Set environment variable NEXT_PUBLIC_USE_FIREBASE=true
 * 2. Populate Firebase config in .env.local
 * 3. Swap the exported instances below to the Firebase implementations.
 */

export const USE_FIREBASE = process.env.NEXT_PUBLIC_USE_FIREBASE === "true";

export * from "./authService";
export * from "./userService";
export * from "./paperService";
export * from "./reviewService";
export * from "./storageService";
export * from "./notificationService";
export * from "./auditService";
export * from "./settingsService";

// Future Firebase Implementation Stubs
/*
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const firebaseAuth = getAuth(firebaseApp);
export const firestore = getFirestore(firebaseApp);
export const firebaseStorage = getStorage(firebaseApp);
*/
