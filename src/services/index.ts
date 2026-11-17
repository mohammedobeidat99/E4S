/**
 * Service Layer Switchboard
 *
 * Set NEXT_PUBLIC_USE_FIREBASE=true (and NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true for local emulators)
 * to route Auth and Settings services through the Firebase Client SDK implementations.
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

export * from "./firebase/app";
export {
  FirebaseAuthService,
  extractRolesFromClaims,
  syncSessionCookie,
  toUserProfileContract,
  type E4SUserProfile,
  type FirebaseCustomClaims,
  type FirebaseRegistrationInput,
} from "./firebase/authService";
export {
  FirebaseSettingsService,
  DEFAULT_E4S_SITE_CONFIG,
  DEFAULT_E4S_TRACKS,
  DEFAULT_E4S_TIMELINES,
  DEFAULT_E4S_SPECIAL_PROGRAMS,
  DEFAULT_E4S_EMAIL_TEMPLATES,
  type SiteConfigDocument,
} from "./firebase/settingsService";
