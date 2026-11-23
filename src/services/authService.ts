import { UserProfile, UserRole, RegistrationFormData } from "@/types/user";
import { MOCK_USERS } from "./mockData";
import { firebaseAuthService } from "./firebase/authService";

export interface IAuthService {
  getCurrentUser(): Promise<UserProfile | null>;
  signIn(email: string, password?: string): Promise<UserProfile>;
  signUp(data: RegistrationFormData): Promise<UserProfile>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<boolean>;
  resendEmailVerification(): Promise<boolean>;
  switchUser(role: UserRole): Promise<UserProfile>;
  updateCurrentUserProfile(data: Partial<UserProfile>): Promise<UserProfile>;
  checkEmailAvailable(email: string): Promise<{ available: boolean; message?: string }>;
  validateAndPrepareAccount(email: string, password?: string): Promise<{ success: boolean; message?: string }>;
}

const STORAGE_KEY_AUTH = "xmerg_auth_user";
const STORAGE_KEY_USERS = "xmerg_all_users";

export const DEFAULT_MASTER_ADMIN: UserProfile = {
  id: "usr-e4s-admin",
  email: "e4s.xmergllc@gmail.com",
  fullName: "E4S Conference Directorate",
  fullNameArabic: "إدارة مؤتمر E4S الدولي 2027",
  gender: "other",
  dateOfBirth: "1980-01-01",
  nationality: "Jordanian",
  countryOfResidence: "United States",
  city: "Greensboro",
  phoneNumber: "+1 336 555 0100",
  title: "Directorate",
  institution: "North Carolina A&T State University",
  department: "Conference Organizing Committee",
  position: "General Chair & Primary Administrator",
  academicDegree: "Ph.D.",
  participationType: "Speaker",
  idDocument: {
    type: "national_id",
    documentNumber: "E4S-ADMIN-001",
    expiryDate: "2030-12-31",
    fileUrl: "/mock-documents/admin-credentials.pdf",
    fileName: "Directorate_Accreditation.pdf",
    fileSize: 1048576,
    uploadedAt: new Date().toISOString(),
  },
  role: "admin",
  roles: ["admin", "administrator"],
  verificationStatus: "approved",
  statusNotes: "Master Administrator account with unrestricted platform authority.",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isEmailVerified: true,
  termsAccepted: true,
  dataProcessingConsent: true,
};

function getStoredUsers(): UserProfile[] {
  let users: UserProfile[] = MOCK_USERS;
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(STORAGE_KEY_USERS);
    if (raw) {
      try {
        users = JSON.parse(raw);
      } catch {
        users = MOCK_USERS;
      }
    }
  }
  if (!users.some((u) => u.email.toLowerCase() === "e4s.xmergllc@gmail.com")) {
    users = [DEFAULT_MASTER_ADMIN, ...users];
  }
  return users;
}

function saveStoredUsers(users: UserProfile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

export const MASTER_ADMIN_PASSWORD = "E4S2027Admin!#";
export const MASTER_ADMIN_SECRET = "e4s-conference-2027-master-directorate-secret-key-32chars";

export async function createSignedAdminSessionToken(user: UserProfile): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user.id || "usr-e4s-admin",
    email: user.email || "e4s.xmergllc@gmail.com",
    role: "admin",
    roles: ["admin", "administrator"],
    superAdmin: true,
    admin: true,
    name: user.fullName || "E4S Conference Directorate",
    iat: now,
    exp: now + 86400 * 7,
  };

  const b64Url = (str: string) =>
    btoa(str).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const b64Json = (obj: unknown) =>
    b64Url(unescape(encodeURIComponent(JSON.stringify(obj))));

  const headerB64 = b64Json(header);
  const payloadB64 = b64Json(payload);
  const signingInput = `${headerB64}.${payloadB64}`;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(MASTER_ADMIN_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(signingInput));
  const sigBytes = new Uint8Array(sigBuf);
  let binary = "";
  for (let i = 0; i < sigBytes.byteLength; i++) {
    binary += String.fromCharCode(sigBytes[i]);
  }
  const sigB64 = b64Url(binary);
  const token = `${signingInput}.${sigB64}`;

  if (typeof document !== "undefined") {
    const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
    const secureFlag = isHttps ? "; Secure" : "";
    document.cookie = `__session=${token}; path=/; max-age=${86400 * 7}; SameSite=Lax${secureFlag}`;
  }

  return token;
}

function syncMockSessionCookie(user: UserProfile | null) {
  if (typeof document === "undefined") return;
  if (!user) {
    document.cookie = "__session=; path=/; max-age=0; SameSite=Lax";
    return;
  }
  try {
    if ((user.role as string) === "admin" || (user.role as string) === "administrator" || user.email.toLowerCase() === "e4s.xmergllc@gmail.com") {
      createSignedAdminSessionToken(user).catch(() => {});
      return;
    }
    const isAdmin = (user.role as string) === "admin" || (user.role as string) === "administrator";
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      roles: (user as any).roles || [user.role],
      superAdmin: isAdmin,
      admin: isAdmin,
      isMock: true,
      exp: Math.floor(Date.now() / 1000) + 86400,
    };
    const header = { alg: "none", typ: "JWT" };
    const b64 = (obj: any) =>
      btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
    const token = `${b64(header)}.${b64(payload)}.mockSignature`;
    document.cookie = `__session=${token}; path=/; max-age=86400; SameSite=Lax`;
  } catch {}
}

class MockAuthService implements IAuthService {
  async getCurrentUser(): Promise<UserProfile | null> {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async signIn(email: string, password?: string): Promise<UserProfile> {
    const isMasterAdmin = email.trim().toLowerCase() === "e4s.xmergllc@gmail.com";
    if (isMasterAdmin) {
      if (password && password !== MASTER_ADMIN_PASSWORD) {
        throw new Error("كلمة المرور المدخلة غير صحيحة لحساب مدير المؤتمر.");
      }
      const updated = { ...DEFAULT_MASTER_ADMIN, lastLoginAt: new Date().toISOString() };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updated));
        await createSignedAdminSessionToken(updated).catch(() => syncMockSessionCookie(updated));
      }
      return updated;
    }

    const users = getStoredUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error("No account found with this email address.");
    }
    const updated = { ...user, lastLoginAt: new Date().toISOString() };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updated));
      if (updated.role === "admin" || (Array.isArray((updated as any).roles) && (updated as any).roles.includes("admin"))) {
        await createSignedAdminSessionToken(updated).catch(() => syncMockSessionCookie(updated));
      } else {
        syncMockSessionCookie(updated);
      }
    }
    return updated;
  }

  async signUp(formData: RegistrationFormData): Promise<UserProfile> {
    const users = getStoredUsers();
    const existing = users.find((u) => u.email.toLowerCase() === formData.email.toLowerCase());
    if (existing) {
      throw new Error("An account with this email is already registered.");
    }

    // Check duplicate document number
    const dupDoc = users.find(
      (u) =>
        u.idDocument?.documentNumber &&
        formData.idDocumentNumber &&
        u.idDocument.documentNumber.toLowerCase() === formData.idDocumentNumber.toLowerCase()
    );
    if (dupDoc) {
      throw new Error("A user account with this National ID / Passport number is already registered.");
    }

    const selectedRoles = (formData.selectedRoles && formData.selectedRoles.length > 0)
      ? formData.selectedRoles
      : (["author"] as UserRole[]);
    const primaryRole = selectedRoles[0];

    const newUser: UserProfile = {
      id: `usr-${Date.now().toString(36)}`,
      email: formData.email,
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
      orcid: formData.orcid,
      linkedin: formData.linkedin,
      participationType: formData.participationType,
      personalPhotoUrl: formData.personalPhotoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      idDocument: {
        type: formData.idDocumentType,
        documentNumber: formData.idDocumentNumber,
        expiryDate: formData.idExpiryDate,
        fileUrl: formData.idDocumentFileUrl || "/mock-documents/id-scan-pending.pdf",
        fileName: formData.idDocumentFileName || "Identity_Document_Scan.pdf",
        fileSize: 1048576,
        uploadedAt: new Date().toISOString(),
      },
      role: primaryRole,
      roles: selectedRoles,
      studentDetails: formData.studentDetails,
      startupDetails: formData.startupDetails,
      sponsorDetails: formData.sponsorDetails,
      exhibitorDetails: formData.exhibitorDetails,
      attendanceMode: formData.attendanceMode || "in_person",
      dietaryPreferences: formData.dietaryPreferences,
      verificationStatus: "pending_verification",
      statusNotes: "Your credentials and registration documents are currently queued for administrative review by the committee.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isEmailVerified: true,
      termsAccepted: formData.termsAccepted,
      dataProcessingConsent: formData.dataProcessingConsent,
    };

    users.unshift(newUser);
    saveStoredUsers(users);

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(newUser));
      syncMockSessionCookie(newUser);
    }

    return newUser;
  }

  async signOut(): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY_AUTH);
      syncMockSessionCookie(null);
    }
  }

  async resetPassword(email: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 400));
    return true;
  }

  async resendEmailVerification(): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 400));
    return true;
  }

  async switchUser(role: UserRole): Promise<UserProfile> {
    const users = getStoredUsers();
    let target = users.find((u) => u.role === role);
    if (!target) {
      if (role === "admin") {
        target = users.find((u) => u.email === "admin@demo.com") || users[0];
      } else if (role === "reviewer") {
        target = users.find((u) => u.email === "reviewer@demo.com") || users[1];
      } else {
        target = users.find((u) => u.email === "author@demo.com") || users[2];
      }
    }
    if (target && typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(target));
    }
    return target || users[0];
  }

  async updateCurrentUserProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    const current = await this.getCurrentUser();
    if (!current) throw new Error("Not logged in");

    const users = getStoredUsers();
    const updated = {
      ...current,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    const idx = users.findIndex((u) => u.id === current.id);
    if (idx !== -1) {
      users[idx] = updated;
      saveStoredUsers(users);
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updated));
    }
    return updated;
  }

  async checkEmailAvailable(email: string): Promise<{ available: boolean; message?: string }> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      return { available: false, message: "Please enter a valid email address." };
    }
    const users = getStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === trimmed)) {
      return {
        available: false,
        message: "This email address is already registered in the conference. Please log in or use another email.",
      };
    }
    return { available: true };
  }

  async validateAndPrepareAccount(email: string, password?: string): Promise<{ success: boolean; message?: string }> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      return { success: false, message: "Please enter a valid email address." };
    }
    if (trimmed === "e4s.xmergllc@gmail.com") {
      return {
        success: false,
        message: "This email is reserved for the Conference Directorate. Please sign in via the Admin Portal.",
      };
    }
    const users = getStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === trimmed)) {
      return {
        success: false,
        message: "This email address is already registered in the conference. Please log in or use another email.",
      };
    }
    return { success: true };
  }
}

export const USE_FIREBASE_AUTH = process.env.NEXT_PUBLIC_USE_FIREBASE === "true";

export const mockAuthService: IAuthService = new MockAuthService();
export { firebaseAuthService };

export const authService: IAuthService = USE_FIREBASE_AUTH
  ? firebaseAuthService
  : mockAuthService;
