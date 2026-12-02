/**
 * E4S International Conference 2027 — Firebase App Check Security Provider
 * Protects Firebase backend resources from abuse, scrapers, and unauthenticated automated traffic.
 */

import { initializeAppCheck, ReCaptchaV3Provider, AppCheck } from "firebase/app-check";
import { getFirebaseApp } from "./app";

let appCheckInstance: AppCheck | null = null;

export function initAppCheck(): AppCheck | null {
  if (typeof window === "undefined") return null;
  if (appCheckInstance) return appCheckInstance;

  try {
    const app = getFirebaseApp();
    if (!app) return null;
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    if (!siteKey) {
      if (process.env.NODE_ENV === "development") {
        // Self-hosted debug token for local emulator/developer testing
        (window as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      }
      return null;
    }

    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });

    return appCheckInstance;
  } catch (err) {
    console.warn("Firebase App Check failed to initialize (graceful fallback):", err);
    return null;
  }
}
