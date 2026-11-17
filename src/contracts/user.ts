/**
 * E4S 2027 Conference Platform — User & Role Shared Contracts
 * Owned by: Solution Architect
 */

export const SELF_REGISTRATION_ROLES = [
  "attendee",
  "author",
  "reviewer",
  "startup_participant",
  "student_competitor",
  "sponsor",
  "exhibitor",
] as const;

export const ADMIN_ASSIGNED_ROLES = [
  "speaker",
  "session_chair",
  "committee_member",
  "administrator",
  "admin",
] as const;

export const ALL_ROLES = [...SELF_REGISTRATION_ROLES, ...ADMIN_ASSIGNED_ROLES] as const;

export type SelfRegistrationRole = typeof SELF_REGISTRATION_ROLES[number];
export type AdminAssignedRole = typeof ADMIN_ASSIGNED_ROLES[number];
export type UserRole = typeof ALL_ROLES[number];

export type VerificationStatus =
  | "pending_verification"
  | "approved"
  | "rejected"
  | "needs_correction";

export type DocumentType = "national_id" | "passport" | "student_id" | "enrollment_proof";

export interface IdDocumentRecord {
  type: DocumentType;
  documentNumber?: string;
  expiryDate?: string;
  storagePath: string; // gs:// private bucket path
  downloadUrl?: string; // Short-lived signed URL
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  rejectionReason?: string;
}

export interface UserProfileContract {
  id: string; // Firebase Auth UID
  email: string;
  fullName: string;
  fullNameArabic?: string;
  gender?: "male" | "female" | "other" | "prefer_not_to_say";
  dateOfBirth?: string;
  nationality?: string;
  countryOfResidence?: string;
  city?: string;
  phoneNumber?: string;
  title?: string;
  institution: string;
  department?: string;
  position?: string;
  academicDegree?: string;
  orcid?: string;
  linkedin?: string;
  personalPhotoUrl?: string;
  roles: UserRole[]; // Multi-role support
  primaryRole: UserRole;
  verificationStatus: VerificationStatus;
  statusNotes?: string;
  internalAdminNotes?: string; // Restricted to admin via Security Rules
  assignedTracks?: string[];
  maxReviewWorkload?: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  isEmailVerified: boolean;
  termsAccepted: boolean;
  dataProcessingConsent: boolean;
}
