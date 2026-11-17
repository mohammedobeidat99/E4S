import { UserProfile, UserRole, RegistrationFormData } from "@/types/user";
import { MOCK_USERS } from "./mockData";
import { firebaseAuthService } from "./firebase/authService";

export interface IAuthService {
  getCurrentUser(): Promise<UserProfile | null>;
  signIn(email: string, password?: string): Promise<UserProfile>;
  signUp(data: RegistrationFormData): Promise<UserProfile>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<boolean>;
  switchUser(role: UserRole): Promise<UserProfile>;
  updateCurrentUserProfile(data: Partial<UserProfile>): Promise<UserProfile>;
}

const STORAGE_KEY_AUTH = "xmerg_auth_user";
const STORAGE_KEY_USERS = "xmerg_all_users";

function getStoredUsers(): UserProfile[] {
  if (typeof window === "undefined") return MOCK_USERS;
  const raw = localStorage.getItem(STORAGE_KEY_USERS);
  let users: UserProfile[] = MOCK_USERS;
  if (raw) {
    try {
      users = JSON.parse(raw);
    } catch {
      users = MOCK_USERS;
    }
  }
  // Guarantee master admin account always exists
  const masterAdmin = MOCK_USERS[0];
  if (!users.some((u) => u.email.toLowerCase() === masterAdmin.email.toLowerCase())) {
    users = [masterAdmin, ...users];
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }
  return users;
}

function saveStoredUsers(users: UserProfile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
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

  async signIn(email: string): Promise<UserProfile> {
    const users = getStoredUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error("No account found with this email address.");
    }
    const updated = { ...user, lastLoginAt: new Date().toISOString() };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updated));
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
    }

    return newUser;
  }

  async signOut(): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    }
  }

  async resetPassword(email: string): Promise<boolean> {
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
}

export const USE_FIREBASE_AUTH = process.env.NEXT_PUBLIC_USE_FIREBASE === "true";

export const mockAuthService: IAuthService = new MockAuthService();
export { firebaseAuthService };

export const authService: IAuthService = USE_FIREBASE_AUTH
  ? firebaseAuthService
  : mockAuthService;
