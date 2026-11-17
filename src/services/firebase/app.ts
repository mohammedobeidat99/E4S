import { FirebaseApp, FirebaseOptions, getApp, getApps, initializeApp } from "firebase/app";
import { Auth, connectAuthEmulator, getAuth } from "firebase/auth";
import { Firestore, connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { FirebaseStorage, connectStorageEmulator, getStorage } from "firebase/storage";

export interface FirebaseClientServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

const USE_EMULATOR = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true";

/**
 * Static NEXT_PUBLIC_ lookups so Next.js inlines client env vars at build time.
 */
const firebaseConfig: FirebaseOptions = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyBSCsr45_HLlgpyti7VpnQU4ov2DcKFuoQ",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "e4s-website.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    "e4s-website",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "e4s-website.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    "250889090123",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:250889090123:web:eac42a27dfd3b1f16449ce",
};

const EMULATOR_FALLBACK_CONFIG: FirebaseOptions = {
  apiKey: "demo-e4s-emulator-api-key",
  authDomain: "e4s-2027-demo.firebaseapp.com",
  projectId: "e4s-2027-demo",
  storageBucket: "e4s-2027-demo.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:e4s2027emulator",
};

/**
 * Returns true when the required Firebase client environment variables are present
 * (or emulator mode is explicitly enabled with at least a project ID or demo fallback).
 */
export function isFirebaseConfigured(): boolean {
  if (USE_EMULATOR) {
    return true;
  }
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

function getEffectiveConfig(): FirebaseOptions | null {
  if (
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  ) {
    return firebaseConfig;
  }

  if (USE_EMULATOR) {
    return {
      apiKey: firebaseConfig.apiKey || EMULATOR_FALLBACK_CONFIG.apiKey,
      authDomain: firebaseConfig.authDomain || EMULATOR_FALLBACK_CONFIG.authDomain,
      projectId: firebaseConfig.projectId || EMULATOR_FALLBACK_CONFIG.projectId,
      storageBucket: firebaseConfig.storageBucket || EMULATOR_FALLBACK_CONFIG.storageBucket,
      messagingSenderId:
        firebaseConfig.messagingSenderId || EMULATOR_FALLBACK_CONFIG.messagingSenderId,
      appId: firebaseConfig.appId || EMULATOR_FALLBACK_CONFIG.appId,
    };
  }

  return null;
}

const globalForFirebase = globalThis as typeof globalThis & {
  __e4sEmulatorsConnected?: boolean;
};

let cachedServices: FirebaseClientServices | null = null;

function connectEmulatorsOnce(auth: Auth, db: Firestore, storage: FirebaseStorage): void {
  if (!USE_EMULATOR || globalForFirebase.__e4sEmulatorsConnected) {
    return;
  }

  const host = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST || "127.0.0.1";

  try {
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
    connectStorageEmulator(storage, host, 9199);
    globalForFirebase.__e4sEmulatorsConnected = true;
  } catch (error) {
    // Ignore duplicate connection attempts during Next.js HMR
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Firebase] Emulator connection skipped or already active:", error);
    }
  }
}

/**
 * Lazily initializes and returns Firebase Client SDK instances.
 * Returns null safely during Next.js build / SSR or when env vars are missing.
 */
export function initFirebaseClient(): FirebaseClientServices | null {
  if (cachedServices) {
    return cachedServices;
  }

  const effectiveConfig = getEffectiveConfig();
  if (!effectiveConfig) {
    return null;
  }

  try {
    const app = getApps().length === 0 ? initializeApp(effectiveConfig) : getApp();
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);

    connectEmulatorsOnce(auth, db, storage);

    cachedServices = { app, auth, db, storage };
    return cachedServices;
  } catch (error) {
    // Never crash static build or unconfigured environments during import
    console.warn("[Firebase] Initialization skipped due to missing or invalid config:", error);
    return null;
  }
}

export function getFirebaseApp(): FirebaseApp | null {
  return initFirebaseClient()?.app ?? null;
}

export function getFirebaseAuth(): Auth | null {
  return initFirebaseClient()?.auth ?? null;
}

export function getFirebaseFirestore(): Firestore | null {
  return initFirebaseClient()?.db ?? null;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  return initFirebaseClient()?.storage ?? null;
}

/**
 * Strict getter for runtime Firebase service methods.
 * Throws a clear error if called when Firebase env vars are not configured.
 */
export function requireFirebaseServices(): FirebaseClientServices {
  const services = initFirebaseClient();
  if (!services) {
    throw new Error(
      "Firebase client is not configured. Please set NEXT_PUBLIC_FIREBASE_* environment variables or enable NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true."
    );
  }
  return services;
}

// Convenience guarded singleton exports (safe during SSR/build: null when unconfigured)
const initial = initFirebaseClient();
export const firebaseApp: FirebaseApp | null = initial?.app ?? null;
export const firebaseAuth: Auth | null = initial?.auth ?? null;
export const firestore: Firestore | null = initial?.db ?? null;
export const firebaseStorage: FirebaseStorage | null = initial?.storage ?? null;
