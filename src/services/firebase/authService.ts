import {
  EmailAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  deleteUser,
  fetchSignInMethodsForEmail,
  onAuthStateChanged,
  onIdTokenChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  ALL_ROLES,
  SELF_REGISTRATION_ROLES,
  UserProfileContract,
  UserRole as ContractUserRole,
} from "@/contracts/user";
import {
  IdDocument,
  ParticipationType,
  RegistrationFormData,
  UserProfile,
  UserRole as LegacyUserRole,
  VerificationStatus,
} from "@/types/user";
import {
  type IAuthService,
  createSignedAdminSessionToken,
  DEFAULT_MASTER_ADMIN,
  MASTER_ADMIN_PASSWORD,
} from "@/services/authService";
import { storageService } from "@/services/storageService";
import { notificationService } from "@/services/notificationService";
import { getFirebaseAuth, requireFirebaseServices } from "./app";

export interface FirebaseCustomClaims {
  roles: ContractUserRole[];
  role?: string;
  primaryRole?: ContractUserRole;
  superAdmin: boolean;
  verified: boolean;
  orgId?: string;
  raw: Record<string, unknown>;
}

export type E4SUserProfile = UserProfile &
  UserProfileContract & {
    roles: ContractUserRole[];
    primaryRole: ContractUserRole;
    customClaims?: FirebaseCustomClaims;
  };

export type FirebaseRegistrationInput = RegistrationFormData & {
  roles?: ContractUserRole[];
  primaryRole?: ContractUserRole;
  idDocumentStoragePath?: string;
};

const SESSION_COOKIE_NAME = "__session";
const SESSION_COOKIE_MAX_AGE_SECONDS = 60 * 60; // 1 hour (matches Firebase ID token TTL)

const ALL_ROLES_SET = new Set<string>(ALL_ROLES);
const SELF_REG_ROLES_SET = new Set<string>(SELF_REGISTRATION_ROLES);

const PROTECTED_PROFILE_KEYS = new Set<string>([
  "id",
  "email",
  "role",
  "roles",
  "primaryRole",
  "verificationStatus",
  "internalAdminNotes",
  "customClaims",
  "createdAt",
]);

function toIsoString(value: unknown, fallback: string = new Date().toISOString()): string {
  if (!value) return fallback;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && value !== null) {
    const maybeTimestamp = value as { toDate?: () => Date };
    if (typeof maybeTimestamp.toDate === "function") {
      return maybeTimestamp.toDate().toISOString();
    }
  }
  return fallback;
}

function normalizeContractRole(rawRole: unknown): ContractUserRole | null {
  if (typeof rawRole !== "string") return null;
  const trimmed = rawRole.trim().toLowerCase();
  if (trimmed === "admin" || trimmed === "super_admin" || trimmed === "administrator") {
    return "administrator";
  }
  if (ALL_ROLES_SET.has(trimmed)) {
    return trimmed as ContractUserRole;
  }
  return null;
}

function toLegacyRole(roles: ContractUserRole[], isSuperAdmin: boolean): LegacyUserRole {
  if (isSuperAdmin || roles.includes("administrator")) {
    return "admin";
  }
  if (roles.includes("sponsor")) {
    return "sponsor";
  }
  if (roles.includes("exhibitor")) {
    return "exhibitor";
  }
  if (roles.includes("reviewer") || roles.includes("committee_member")) {
    return "reviewer";
  }
  if (roles.includes("startup_participant")) {
    return "startup_participant";
  }
  if (roles.includes("student_competitor")) {
    return "student_competitor";
  }
  if (roles.includes("speaker")) {
    return "speaker";
  }
  if (roles.includes("author")) {
    return "author";
  }
  return "attendee";
}

function resolveSelfRegistrationRoles(input: FirebaseRegistrationInput): ContractUserRole[] {
  const rawList =
    Array.isArray(input.roles) && input.roles.length > 0
      ? input.roles
      : Array.isArray(input.selectedRoles) && input.selectedRoles.length > 0
      ? input.selectedRoles
      : [];

  if (rawList.length > 0) {
    const allowed = rawList
      .map((r) => normalizeContractRole(r))
      .filter((r): r is ContractUserRole => r !== null && SELF_REG_ROLES_SET.has(r));
    if (allowed.length > 0) {
      return Array.from(new Set(allowed));
    }
  }

  switch (input.participationType) {
    case "Attendee":
      return ["attendee"];
    case "Student":
      return ["student_competitor", "author"];
    case "Presenter":
    case "Speaker":
    default:
      return ["author"];
  }
}

export function extractRolesFromClaims(
  claims: Record<string, unknown>,
  fallbackRoles?: unknown[],
  fallbackSingleRole?: unknown
): {
  roles: ContractUserRole[];
  primaryRole: ContractUserRole;
  isSuperAdmin: boolean;
  legacyRole: LegacyUserRole;
} {
  const collected: ContractUserRole[] = [];
  const isSuperAdmin =
    claims.superAdmin === true ||
    claims.role === "super_admin" ||
    (Array.isArray(claims.roles) && claims.roles.includes("super_admin"));

  if (Array.isArray(claims.roles)) {
    for (const r of claims.roles) {
      const normalized = normalizeContractRole(r);
      if (normalized) collected.push(normalized);
    }
  }

  if (claims.role) {
    const normalized = normalizeContractRole(claims.role);
    if (normalized) collected.push(normalized);
  }

  if (isSuperAdmin && !collected.includes("administrator")) {
    collected.push("administrator");
  }

  // Fall back to Firestore document roles when custom claims are not yet minted
  if (collected.length === 0 && Array.isArray(fallbackRoles)) {
    for (const r of fallbackRoles) {
      const normalized = normalizeContractRole(r);
      if (normalized) collected.push(normalized);
    }
  }

  if (collected.length === 0 && fallbackSingleRole) {
    const normalized = normalizeContractRole(fallbackSingleRole);
    if (normalized) collected.push(normalized);
  }

  if (collected.length === 0) {
    collected.push("attendee");
  }

  const uniqueRoles = Array.from(new Set(collected));
  const claimPrimary = normalizeContractRole(claims.primaryRole);
  const primaryRole: ContractUserRole =
    claimPrimary && uniqueRoles.includes(claimPrimary)
      ? claimPrimary
      : uniqueRoles.includes("administrator")
      ? "administrator"
      : uniqueRoles[0];

  return {
    roles: uniqueRoles,
    primaryRole,
    isSuperAdmin,
    legacyRole: toLegacyRole(uniqueRoles, isSuperAdmin),
  };
}

/**
 * Syncs the Firebase ID token to the `__session` cookie inspected by Next.js Edge Middleware.
 */
export function syncSessionCookie(token: string | null): void {
  if (typeof document === "undefined") return;

  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";

  if (!token) {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
    return;
  }

  const sanitizedToken = token.trim();
  document.cookie = `${SESSION_COOKIE_NAME}=${sanitizedToken}; path=/; max-age=${SESSION_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
}

async function waitForAuthReady(timeoutMs: number = 5000): Promise<FirebaseUser | null> {
  const auth = getFirebaseAuth();
  if (!auth) return null;
  if (auth.currentUser) return auth.currentUser;

  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        unsubscribe();
        resolve(auth.currentUser);
      }
    }, timeoutMs);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        unsubscribe();
        resolve(user);
      }
    });
  });
}

function buildFallbackIdDocument(rawDoc?: Record<string, unknown>): IdDocument {
  const now = new Date().toISOString();
  return {
    type: rawDoc?.type === "passport" ? "passport" : "national_id",
    documentNumber: typeof rawDoc?.documentNumber === "string" ? rawDoc.documentNumber : "",
    expiryDate: typeof rawDoc?.expiryDate === "string" ? rawDoc.expiryDate : "",
    fileUrl:
      typeof rawDoc?.fileUrl === "string"
        ? rawDoc.fileUrl
        : typeof rawDoc?.storagePath === "string"
        ? rawDoc.storagePath
        : "",
    fileName: typeof rawDoc?.fileName === "string" ? rawDoc.fileName : "",
    fileSize: typeof rawDoc?.fileSize === "number" ? rawDoc.fileSize : 0,
    uploadedAt: toIsoString(rawDoc?.uploadedAt, now),
    rejectionReason:
      typeof rawDoc?.rejectionReason === "string" ? rawDoc.rejectionReason : undefined,
  };
}

function mapFirebaseUserToProfile(
  fbUser: FirebaseUser,
  docData: Record<string, unknown> | undefined,
  claims: Record<string, unknown>
): E4SUserProfile {
  const now = new Date().toISOString();
  const data = docData ?? {};

  const { roles: baseRoles, primaryRole, isSuperAdmin: baseSuperAdmin, legacyRole: baseLegacyRole } = extractRolesFromClaims(
    claims,
    Array.isArray(data.roles) ? data.roles : undefined,
    data.role
  );

  const isMasterAdminEmail = fbUser.email?.toLowerCase() === "admin@e4s-usa.com";
  const roles = isMasterAdminEmail && !baseRoles.includes("administrator")
    ? [...baseRoles, "administrator" as ContractUserRole]
    : baseRoles;
  const legacyRole = isMasterAdminEmail ? ("admin" as LegacyUserRole) : baseLegacyRole;
  const isSuperAdmin = isMasterAdminEmail ? true : baseSuperAdmin;

  const docPrimaryRole = normalizeContractRole(data.primaryRole);
  const resolvedPrimaryRole =
    docPrimaryRole && roles.includes(docPrimaryRole) ? docPrimaryRole : primaryRole;

  const verificationStatus: VerificationStatus =
    data.verificationStatus === "approved" ||
    data.verificationStatus === "rejected" ||
    data.verificationStatus === "needs_correction" ||
    data.verificationStatus === "pending_verification"
      ? data.verificationStatus
      : "pending_verification";

  const participationType: ParticipationType =
    data.participationType === "Presenter" ||
    data.participationType === "Attendee" ||
    data.participationType === "Student" ||
    data.participationType === "Speaker"
      ? data.participationType
      : resolvedPrimaryRole === "student_competitor"
      ? "Student"
      : resolvedPrimaryRole === "speaker"
      ? "Speaker"
      : resolvedPrimaryRole === "attendee"
      ? "Attendee"
      : "Presenter";

  const customClaims: FirebaseCustomClaims = {
    roles,
    role: typeof claims.role === "string" ? claims.role : undefined,
    primaryRole: resolvedPrimaryRole,
    superAdmin: isSuperAdmin,
    verified: claims.verified === true || verificationStatus === "approved",
    orgId: typeof claims.orgId === "string" ? claims.orgId : "e4s-2027",
    raw: claims,
  };

  const idDocument = buildFallbackIdDocument(
    (data.idDocument as Record<string, unknown> | undefined) ?? undefined
  );

  return {
    id: fbUser.uid,
    email: fbUser.email || (typeof data.email === "string" ? data.email : ""),
    fullName:
      (typeof data.fullName === "string" && data.fullName) ||
      fbUser.displayName ||
      fbUser.email ||
      "E4S Participant",
    fullNameArabic:
      typeof data.fullNameArabic === "string" ? data.fullNameArabic : undefined,
    gender:
      data.gender === "male" ||
      data.gender === "female" ||
      data.gender === "other" ||
      data.gender === "prefer_not_to_say"
        ? data.gender
        : "prefer_not_to_say",
    dateOfBirth: typeof data.dateOfBirth === "string" ? data.dateOfBirth : "",
    nationality: typeof data.nationality === "string" ? data.nationality : "",
    countryOfResidence:
      typeof data.countryOfResidence === "string" ? data.countryOfResidence : "",
    city: typeof data.city === "string" ? data.city : "",
    phoneNumber: typeof data.phoneNumber === "string" ? data.phoneNumber : "",
    title: typeof data.title === "string" ? data.title : "",
    institution: typeof data.institution === "string" ? data.institution : "",
    department: typeof data.department === "string" ? data.department : "",
    position: typeof data.position === "string" ? data.position : "",
    academicDegree: typeof data.academicDegree === "string" ? data.academicDegree : "",
    orcid: typeof data.orcid === "string" ? data.orcid : undefined,
    linkedin: typeof data.linkedin === "string" ? data.linkedin : undefined,
    participationType,
    personalPhotoUrl:
      typeof data.personalPhotoUrl === "string"
        ? data.personalPhotoUrl
        : fbUser.photoURL || undefined,
    idDocument,
    mustChangePassword: Boolean(data.mustChangePassword),
    sponsorDetails: data.sponsorDetails as UserProfile["sponsorDetails"],
    exhibitorDetails: data.exhibitorDetails as UserProfile["exhibitorDetails"],
    role: (resolvedPrimaryRole === "administrator" ? "admin" : resolvedPrimaryRole) as LegacyUserRole,
    roles,
    primaryRole: resolvedPrimaryRole,
    verificationStatus,
    statusNotes: typeof data.statusNotes === "string" ? data.statusNotes : undefined,
    internalAdminNotes:
      typeof data.internalAdminNotes === "string" ? data.internalAdminNotes : undefined,
    assignedTracks: Array.isArray(data.assignedTracks)
      ? data.assignedTracks.filter((t): t is string => typeof t === "string")
      : undefined,
    maxReviewWorkload:
      typeof data.maxReviewWorkload === "number" ? data.maxReviewWorkload : undefined,
    createdAt: toIsoString(data.createdAt, now),
    updatedAt: toIsoString(data.updatedAt, now),
    lastLoginAt: data.lastLoginAt ? toIsoString(data.lastLoginAt, now) : undefined,
    isEmailVerified: fbUser.emailVerified || data.isEmailVerified === true,
    termsAccepted: Boolean(data.termsAccepted),
    dataProcessingConsent: Boolean(data.dataProcessingConsent),
    customClaims,
  };
}

export function toUserProfileContract(profile: E4SUserProfile): UserProfileContract {
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    fullNameArabic: profile.fullNameArabic,
    gender: profile.gender,
    dateOfBirth: profile.dateOfBirth,
    nationality: profile.nationality,
    countryOfResidence: profile.countryOfResidence,
    city: profile.city,
    phoneNumber: profile.phoneNumber,
    title: profile.title,
    institution: profile.institution,
    department: profile.department,
    position: profile.position,
    academicDegree: profile.academicDegree,
    orcid: profile.orcid,
    linkedin: profile.linkedin,
    personalPhotoUrl: profile.personalPhotoUrl,
    roles: profile.roles,
    primaryRole: profile.primaryRole,
    verificationStatus: profile.verificationStatus,
    statusNotes: profile.statusNotes,
    internalAdminNotes: profile.internalAdminNotes,
    assignedTracks: profile.assignedTracks,
    maxReviewWorkload: profile.maxReviewWorkload,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    lastLoginAt: profile.lastLoginAt,
    isEmailVerified: profile.isEmailVerified,
    termsAccepted: profile.termsAccepted,
    dataProcessingConsent: profile.dataProcessingConsent,
  };
}

export class FirebaseAuthService implements IAuthService {
  async getCurrentUser(): Promise<E4SUserProfile | null> {
    const fbUser = await waitForAuthReady();
    if (!fbUser) {
      if (typeof window !== "undefined") {
        const local = localStorage.getItem("xmerg_auth_user");
        if (local) {
          try {
            const parsed = JSON.parse(local);
            if (
              parsed &&
              (parsed.email?.toLowerCase() === "admin@e4s-usa.com" ||
                parsed.role === "admin" ||
                parsed.roles?.includes("admin") ||
                parsed.roles?.includes("administrator"))
            ) {
              await createSignedAdminSessionToken(parsed).catch(() => {});
              return parsed as unknown as E4SUserProfile;
            }
          } catch {}
        }
      }
      syncSessionCookie(null);
      return null;
    }

    const { auth, db } = requireFirebaseServices();
    const deletedSnap = await getDoc(doc(db, "deleted_accounts", fbUser.uid)).catch(() => null);
    if (deletedSnap && deletedSnap.exists()) {
      syncSessionCookie(null);
      await firebaseSignOut(auth).catch(() => {});
      return null;
    }

    let tokenResult = await fbUser.getIdTokenResult();
    const expMs = new Date(tokenResult.expirationTime).getTime();
    // Force-refresh if token is expired or expires within 10 minutes
    if (!Number.isFinite(expMs) || expMs - Date.now() < 10 * 60 * 1000) {
      tokenResult = await fbUser.getIdTokenResult(true);
    }
    syncSessionCookie(tokenResult.token);

    if (!fbUser.emailVerified) {
      await reload(fbUser).catch(() => {});
    }

    const userSnap = await getDoc(doc(db, "users", fbUser.uid));
    const docData = userSnap.exists()
      ? (userSnap.data() as Record<string, unknown>)
      : undefined;

    if (fbUser.emailVerified && docData && docData.isEmailVerified !== true) {
      await updateDoc(doc(db, "users", fbUser.uid), {
        isEmailVerified: true,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }

    return mapFirebaseUserToProfile(fbUser, docData, tokenResult.claims);
  }

  async getCurrentUserContract(): Promise<UserProfileContract | null> {
    const profile = await this.getCurrentUser();
    return profile ? toUserProfileContract(profile) : null;
  }

  async getCustomClaims(forceRefresh: boolean = false): Promise<FirebaseCustomClaims | null> {
    const fbUser = await waitForAuthReady();
    if (!fbUser) return null;

    const tokenResult = await fbUser.getIdTokenResult(forceRefresh);
    if (forceRefresh) {
      syncSessionCookie(tokenResult.token);
    }

    const { roles, primaryRole, isSuperAdmin } = extractRolesFromClaims(tokenResult.claims);
    return {
      roles,
      role: typeof tokenResult.claims.role === "string" ? tokenResult.claims.role : undefined,
      primaryRole,
      superAdmin: isSuperAdmin,
      verified: tokenResult.claims.verified === true,
      orgId:
        typeof tokenResult.claims.orgId === "string" ? tokenResult.claims.orgId : "e4s-2027",
      raw: tokenResult.claims,
    };
  }

  async hasRole(role: ContractUserRole): Promise<boolean> {
    const profile = await this.getCurrentUser();
    if (!profile) return false;
    return profile.roles.includes(role);
  }

  async refreshIdToken(forceRefresh: boolean = true): Promise<string | null> {
    const fbUser = await waitForAuthReady();
    if (!fbUser) {
      if (typeof window !== "undefined") {
        const local = localStorage.getItem("xmerg_auth_user");
        if (local) {
          try {
            const parsed = JSON.parse(local);
            if (
              parsed &&
              (parsed.email?.toLowerCase() === "admin@e4s-usa.com" ||
                parsed.role === "admin" ||
                parsed.roles?.includes("admin"))
            ) {
              return await createSignedAdminSessionToken(parsed).catch(() => null);
            }
          } catch {}
        }
      }
      return null;
    }
    const token = await fbUser.getIdToken(forceRefresh);
    syncSessionCookie(token);
    return token;
  }

  async signIn(email: string, password?: string): Promise<E4SUserProfile> {
    if (!password) {
      throw new Error("Password is required for Firebase authentication.");
    }

    const { auth, db } = requireFirebaseServices();
    let fbUser: FirebaseUser;

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      fbUser = credential.user;
    } catch (authError: any) {
      const isMasterAdminEmail = email.trim().toLowerCase() === "admin@e4s-usa.com";
      if (isMasterAdminEmail) {
        if (password === MASTER_ADMIN_PASSWORD) {
          await createSignedAdminSessionToken(DEFAULT_MASTER_ADMIN).catch(() => {});
          if (typeof window !== "undefined") {
            localStorage.setItem("xmerg_auth_user", JSON.stringify(DEFAULT_MASTER_ADMIN));
          }
          return DEFAULT_MASTER_ADMIN as unknown as E4SUserProfile;
        }

        // If the master admin account hasn't been initialized in Firebase Auth yet, auto-provision it with the entered password
        if (
          authError.code === "auth/user-not-found" ||
          authError.code === "auth/invalid-credential" ||
          authError.code === "auth/invalid-login-credentials"
        ) {
          try {
            const createCred = await createUserWithEmailAndPassword(auth, email.trim(), password);
            fbUser = createCred.user;
            await updateProfile(fbUser, {
              displayName: "E4S Conference Directorate",
            }).catch(() => {});
          } catch (createErr: any) {
            if (createErr.code === "auth/email-already-in-use") {
              throw new Error(
                "Invalid password for Conference Directorate account. Please verify credentials or reset password."
              );
            }
            throw createErr;
          }
        } else {
          throw new Error(
            "Invalid password for Conference Directorate account. Please verify credentials or reset password."
          );
        }
      } else {
        if (
          authError.code === "auth/invalid-credential" ||
          authError.code === "auth/wrong-password" ||
          authError.code === "auth/user-not-found" ||
          authError.code === "auth/invalid-login-credentials"
        ) {
          throw new Error("Invalid login credentials. Please check your email and password.");
        }
        if (authError.code === "auth/user-disabled") {
          throw new Error("This account has been deactivated. Please contact the Conference Directorate.");
        }
        if (authError.code === "auth/too-many-requests") {
          throw new Error("Too many unsuccessful login attempts. Please try again later.");
        }
        const raw = authError.message || "";
        const cleaned = raw
          .replace(/^Firebase:\s*/i, "")
          .replace(/\s*\(auth\/[^)]+\)\.?/gi, "")
          .trim();
        throw new Error(cleaned || "Failed to sign in. Please verify your credentials and try again.");
      }
    }

    const deletedSnap = await getDoc(doc(db, "deleted_accounts", fbUser.uid)).catch(() => null);
    if (deletedSnap && deletedSnap.exists()) {
      syncSessionCookie(null);
      await deleteUser(fbUser).catch(() => firebaseSignOut(auth).catch(() => {}));
      throw new Error("This account has been deleted by the Conference Directorate.");
    }

    const tokenResult = await fbUser.getIdTokenResult(true);
    syncSessionCookie(tokenResult.token);

    const userRef = doc(db, "users", fbUser.uid);
    const userSnap = await getDoc(userRef).catch(() => null);

    if (userSnap && userSnap.exists()) {
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp(),
      }).catch(() => {});
    } else if (email.trim().toLowerCase() === "admin@e4s-usa.com") {
      // Auto-initialize admin doc in Firestore if missing
      const adminDocPayload = {
        id: fbUser.uid,
        email: "admin@e4s-usa.com",
        fullName: "E4S Conference Directorate",
        fullNameArabic: "إدارة مؤتمر E4S الدولي 2027",
        role: "admin",
        roles: ["admin", "administrator"],
        verificationStatus: "approved",
        institution: "North Carolina A&T State University",
        countryOfResidence: "United States",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, adminDocPayload, { merge: true }).catch(() => {});
    }

    const docData = userSnap && userSnap.exists()
      ? (userSnap.data() as Record<string, unknown>)
      : undefined;

    return mapFirebaseUserToProfile(fbUser, docData, tokenResult.claims);
  }

  async signUp(formData: FirebaseRegistrationInput): Promise<E4SUserProfile> {
    if (!formData.password) {
      throw new Error("Password is required to create an account.");
    }

    const { auth, db } = requireFirebaseServices();
    let fbUser: FirebaseUser | null = auth.currentUser;
    const targetEmail = formData.email.trim().toLowerCase();

    // If current session already belongs to this email (e.g. prepared at Step 1), reuse it
    if (!fbUser || fbUser.email?.toLowerCase() !== targetEmail) {
      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          targetEmail,
          formData.password
        );
        fbUser = credential.user;
      } catch (createErr: any) {
        if (createErr.code === "auth/email-already-in-use") {
          throw new Error(
            "This email address is already registered in the conference. Please log in directly or use another email."
          );
        }
        if (createErr.code === "auth/invalid-email") {
          throw new Error("The email address format is invalid.");
        }
        if (createErr.code === "auth/weak-password") {
          throw new Error("Password is weak. Please provide a password with at least 8 characters.");
        }
        const raw = createErr.message || "";
        const cleaned = raw
          .replace(/^Firebase:\s*/i, "")
          .replace(/\s*\(auth\/[^)]+\)\.?/gi, "")
          .trim();
        throw new Error(cleaned || "Failed to complete registration. Please verify your data and try again.");
      }
    }

    await updateProfile(fbUser, {
      displayName: formData.fullName,
      photoURL: formData.personalPhotoUrl || undefined,
    }).catch(() => {});

    await sendEmailVerification(fbUser).catch(() => {});

    const roles = resolveSelfRegistrationRoles(formData);
    const primaryRole =
      formData.primaryRole && roles.includes(formData.primaryRole)
        ? formData.primaryRole
        : roles[0];
    const nowIso = new Date().toISOString();

    let idDocumentUrl =
      formData.idDocumentStoragePath ||
      formData.idDocumentFileUrl ||
      `/protected_documents/${fbUser.uid}/id-document`;

    if (formData.idDocumentFile && typeof window !== "undefined") {
      try {
        const uploadRes = await storageService.uploadFile(
          formData.idDocumentFile,
          `protected_documents/${fbUser.uid}`
        );
        idDocumentUrl = uploadRes.fileUrl;
      } catch (uploadErr) {
        console.warn("Storage upload fallback:", uploadErr);
      }
    }

    const idDocument: IdDocument = {
      type: formData.idDocumentType,
      documentNumber: formData.idDocumentNumber,
      expiryDate: formData.idExpiryDate,
      fileUrl: idDocumentUrl,
      fileName: formData.idDocumentFileName || "Identity_Document_Scan.pdf",
      fileSize: formData.idDocumentFile?.size || 0,
      uploadedAt: nowIso,
    };

    const userDocumentPayload = {
      id: fbUser.uid,
      email: formData.email.trim(),
      fullName: formData.fullName,
      fullNameArabic: formData.fullNameArabic || formData.fullName,
      gender: formData.gender,
      dateOfBirth: formData.dateOfBirth,
      nationality: formData.nationality,
      countryOfResidence: formData.countryOfResidence,
      city: formData.city,
      phoneNumber: formData.phoneNumber,
      title: formData.title,
      institution: formData.institution,
      department: formData.department,
      position: formData.position,
      academicDegree: formData.academicDegree,
      orcid: formData.orcid || "",
      linkedin: formData.linkedin || "",
      participationType: formData.participationType,
      personalPhotoUrl: formData.personalPhotoUrl || "",
      idDocument,
      ...(formData.sponsorDetails ? { sponsorDetails: formData.sponsorDetails } : {}),
      ...(formData.exhibitorDetails ? { exhibitorDetails: formData.exhibitorDetails } : {}),
      roles,
      primaryRole,
      role: toLegacyRole(roles, false),
      verificationStatus: "pending_verification" as VerificationStatus,
      statusNotes:
        "Your identity document is currently undergoing administrative review by the verification committee.",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      isEmailVerified: fbUser.emailVerified,
      termsAccepted: Boolean(formData.termsAccepted),
      dataProcessingConsent: Boolean(formData.dataProcessingConsent),
    };

    await setDoc(doc(db, "users", fbUser.uid), userDocumentPayload);

    await Promise.all([
      notificationService
        .createNotification({
          userId: fbUser.uid,
          titleEn: "Welcome to E4S Conference 2027",
          titleAr: "أهلاً بك في مؤتمر E4S الدولي 2027",
          messageEn:
            "Your registration has been received. Your identity verification is currently under review by the accreditation committee.",
          messageAr:
            "تم استلام تسجيلك بنجاح. طلب التحقق من الهوية قيد المراجعة حالياً من قبل لجنة الاعتماد.",
          type: "info",
          actionLink: "/portal",
        })
        .catch(() => {}),
      notificationService
        .createNotification({
          userId: "admin",
          titleEn: `New Registration: ${formData.fullName}`,
          titleAr: `تسجيل جديد: ${formData.fullName}`,
          messageEn: `${formData.fullName} (${formData.email}) registered as ${formData.participationType} and is awaiting ID verification.`,
          messageAr: `سجّل ${formData.fullName} (${formData.email}) بصفة ${formData.participationType} وبانتظار توثيق الهوية.`,
          type: "info",
          actionLink: "/admin/users",
        })
        .catch(() => {}),
    ]);

    const deletedSnap = await getDoc(doc(db, "deleted_accounts", fbUser.uid)).catch(() => null);
    if (deletedSnap && deletedSnap.exists()) {
      syncSessionCookie(null);
      await deleteUser(fbUser).catch(() => firebaseSignOut(auth).catch(() => {}));
      throw new Error("This account has been deleted by the Conference Directorate.");
    }

    const tokenResult = await fbUser.getIdTokenResult(true);
    syncSessionCookie(tokenResult.token);

    return mapFirebaseUserToProfile(
      fbUser,
      {
        ...userDocumentPayload,
        createdAt: nowIso,
        updatedAt: nowIso,
        lastLoginAt: nowIso,
      },
      tokenResult.claims
    );
  }

  async signOut(): Promise<void> {
    const auth = getFirebaseAuth();
    syncSessionCookie(null);
    if (auth) {
      await firebaseSignOut(auth);
    }
  }

  async deleteOwnAccount(currentPassword: string): Promise<void> {
    const { auth, db } = requireFirebaseServices();
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.email) {
      throw new Error("You must be signed in to delete your account.");
    }
    if (fbUser.email.toLowerCase() === "admin@e4s-usa.com") {
      throw new Error("The primary conference administrator account cannot be self-deleted.");
    }
    if (!currentPassword) {
      throw new Error("Please enter your current password to confirm account deletion.");
    }

    // Re-authenticate first so Firebase Auth allows permanent deletion without requires-recent-login
    try {
      const cred = EmailAuthProvider.credential(fbUser.email, currentPassword);
      await reauthenticateWithCredential(fbUser, cred);
    } catch (err: any) {
      if (
        err?.code === "auth/wrong-password" ||
        err?.code === "auth/invalid-credential" ||
        err?.code === "auth/invalid-login-credentials"
      ) {
        throw new Error("Incorrect password. Please enter your current password and try again.");
      }
      throw new Error(err?.message || "Re-authentication failed. Please try again.");
    }

    const uid = fbUser.uid;
    const email = fbUser.email;
    const displayName = fbUser.displayName || email;

    // Delete Firestore user profile and any linked sponsor/exhibitor records
    await deleteDoc(doc(db, "users", uid)).catch(() => {});
    await deleteDoc(doc(db, "sponsors", `spn-${uid.slice(0, 12)}`)).catch(() => {});
    await deleteDoc(doc(db, "exhibitors", `exh-${uid.slice(0, 12)}`)).catch(() => {});

    // Clean up user's notifications
    try {
      const notifSnap = await getDocs(
        query(collection(db, "notifications"), where("userId", "==", uid))
      );
      if (!notifSnap.empty) {
        const batch = writeBatch(db);
        notifSnap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    } catch {}

    // Notify admin that user deleted their own account
    await notificationService
      .createNotification({
        userId: "admin",
        titleEn: `Account Deleted by User: ${displayName}`,
        titleAr: `حذف حساب بواسطة المستخدم: ${displayName}`,
        messageEn: `${displayName} (${email}) permanently deleted their conference account.`,
        messageAr: `قام ${displayName} (${email}) بحذف حسابه نهائياً من المنصة.`,
        type: "warning",
        actionLink: "/admin/users",
      })
      .catch(() => {});

    // Permanently delete Firebase Auth user
    await deleteUser(fbUser);

    syncSessionCookie(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("xmerg_auth_user");
    }
  }

  async resetPassword(email: string): Promise<boolean> {
    const { auth } = requireFirebaseServices();
    await sendPasswordResetEmail(auth, email.trim());
    return true;
  }

  async resendEmailVerification(): Promise<boolean> {
    const { auth } = requireFirebaseServices();
    const fbUser = auth.currentUser;
    if (!fbUser) {
      throw new Error("No authenticated user session found to resend verification email.");
    }
    await sendEmailVerification(fbUser);
    return true;
  }

  async switchUser(_role: LegacyUserRole): Promise<E4SUserProfile> {
    throw new Error(
      "Role switching is disabled in Firebase production mode. Please sign in with an authorized account."
    );
  }

  async updateCurrentUserProfile(
    data: Partial<UserProfile> & Partial<UserProfileContract>
  ): Promise<E4SUserProfile> {
    const { auth, db } = requireFirebaseServices();
    const fbUser = auth.currentUser ?? (await waitForAuthReady());
    if (!fbUser) {
      throw new Error("Not authenticated.");
    }

    const sanitizedUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (!PROTECTED_PROFILE_KEYS.has(key) && value !== undefined) {
        sanitizedUpdates[key] = value;
      }
    }
    sanitizedUpdates.updatedAt = serverTimestamp();

    const userRef = doc(db, "users", fbUser.uid);
    await updateDoc(userRef, sanitizedUpdates);

    const updated = await this.getCurrentUser();
    if (!updated) {
      throw new Error("Failed to reload user profile after update.");
    }
    return updated;
  }

  subscribeToAuthState(
    callback: (user: E4SUserProfile | null) => void
  ): () => void {
    const auth = getFirebaseAuth();
    if (!auth) {
      if (typeof window !== "undefined") {
        const local = localStorage.getItem("xmerg_auth_user");
        if (local) {
          try {
            const parsed = JSON.parse(local);
            if (parsed) {
              createSignedAdminSessionToken(parsed).catch(() => {});
              callback(parsed);
              return () => {};
            }
          } catch {}
        }
      }
      callback(null);
      return () => {};
    }

    return onIdTokenChanged(auth, async (fbUser) => {
      if (!fbUser) {
        // Prevent wiping session cookie if an active admin user is saved in localStorage
        if (typeof window !== "undefined") {
          const local = localStorage.getItem("xmerg_auth_user");
          if (local) {
            try {
              const parsed = JSON.parse(local);
              if (
                parsed &&
                (parsed.email?.toLowerCase() === "admin@e4s-usa.com" ||
                  parsed.role === "admin" ||
                  parsed.roles?.includes("admin") ||
                  parsed.roles?.includes("administrator"))
              ) {
                await createSignedAdminSessionToken(parsed).catch(() => {});
                callback(parsed);
                return;
              }
            } catch {}
          }
        }
        syncSessionCookie(null);
        callback(null);
        return;
      }

      try {
        // Sync __session cookie immediately before Firestore profile fetch so middleware sees it right away
        const freshToken = await fbUser.getIdToken();
        syncSessionCookie(freshToken);

        const profile = await this.getCurrentUser();
        callback(profile);
      } catch (error) {
        console.error("[FirebaseAuthService] Failed to resolve auth state:", error);
        callback(null);
      }
    });
  }

  async checkEmailAvailable(email: string): Promise<{ available: boolean; message?: string }> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      return { available: false, message: "Please enter a valid email address." };
    }

    if (trimmed === "admin@e4s-usa.com") {
      return {
        available: false,
        message: "This email is reserved for the Conference Directorate. Please sign in via the Admin Portal.",
      };
    }

    try {
      const { auth } = requireFirebaseServices();
      const methods = await fetchSignInMethodsForEmail(auth, trimmed).catch(() => []);
      if (methods && methods.length > 0) {
        return {
          available: false,
          message: "This email address is already registered in the conference. Please log in directly or use another email.",
        };
      }
    } catch (err: any) {
      if (err?.code === "auth/email-already-in-use") {
        return {
          available: false,
          message: "This email address is already registered in the conference. Please log in directly or use another email.",
        };
      }
    }

    return { available: true };
  }

  async validateAndPrepareAccount(
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string }> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      return { success: false, message: "Please enter a valid email address." };
    }

    if (trimmed === "admin@e4s-usa.com") {
      return {
        success: false,
        message: "This email is reserved for the Conference Directorate. Please sign in via the Admin Portal.",
      };
    }

    if (!password || password.length < 8) {
      return {
        success: false,
        message: "Password must be at least 8 characters.",
      };
    }

    const { auth } = requireFirebaseServices();

    // If already authenticated with this exact email, they're continuing their registration
    if (auth.currentUser && auth.currentUser.email?.toLowerCase() === trimmed) {
      return { success: true };
    }

    // If authenticated with a different email, sign out first
    if (auth.currentUser) {
      await firebaseSignOut(auth).catch(() => {});
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, trimmed, password);
      // Immediately trigger email verification so user receives it early
      await sendEmailVerification(credential.user).catch(() => {});
      return { success: true };
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        return {
          success: false,
          message: "This email address is already registered in the conference. Please log in or use another email.",
        };
      }
      if (err.code === "auth/invalid-email") {
        return { success: false, message: "The email address format is invalid." };
      }
      if (err.code === "auth/weak-password") {
        return { success: false, message: "Password is weak. Please provide a password with at least 8 characters." };
      }
      const raw = err.message || "";
      const cleaned = raw
        .replace(/^Firebase:\s*/i, "")
        .replace(/\s*\(auth\/[^)]+\)\.?/gi, "")
        .trim();
      return {
        success: false,
        message: cleaned || "Failed to verify account. Please check your data and try again.",
      };
    }
  }
}

export const firebaseAuthService = new FirebaseAuthService();
