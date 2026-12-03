/**
 * @file user.ts
 * E4S 2027 Conference Platform — User & Profile Types
 * Integrates with shared contracts from @/contracts/user
 */

import {
  ALL_ROLES,
  SELF_REGISTRATION_ROLES,
  ADMIN_ASSIGNED_ROLES,
  UserRole as ContractUserRole,
  VerificationStatus as ContractVerificationStatus,
  DocumentType as ContractDocumentType,
  IdDocumentRecord,
} from "@/contracts/user";

export { ALL_ROLES, SELF_REGISTRATION_ROLES, ADMIN_ASSIGNED_ROLES };

export type UserRole = ContractUserRole;
export type VerificationStatus = ContractVerificationStatus;
export type DocumentType = ContractDocumentType;

export type ParticipationType =
  | "Presenter"
  | "Attendee"
  | "Student"
  | "Speaker"
  | "Startup"
  | "Sponsor"
  | "Exhibitor";

export interface IdDocument {
  type: DocumentType;
  documentNumber: string;
  expiryDate?: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  rejectionReason?: string;
}

export interface StudentProfileDetails {
  universityName: string;
  degreeLevel: "undergraduate" | "masters" | "phd";
  expectedGraduation?: string;
  advisorName?: string;
}

export interface StartupProfileDetails {
  startupName: string;
  website?: string;
  targetTrack?: string;
  prototypeStage?: "idea" | "prototype" | "mvp" | "commercialized";
}

export interface SponsorProfileDetails {
  organizationName: string;
  tierInterest?: "platinum" | "gold" | "silver" | "bronze";
  representativeTitle?: string;
}

export interface ExhibitorProfileDetails {
  companyName: string;
  boothSize?: "standard_3x3" | "double_6x3";
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  fullNameArabic?: string;
  gender: "male" | "female" | "other" | "prefer_not_to_say";
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  city: string;
  phoneNumber: string;
  title: string;
  institution: string;
  department: string;
  position: string;
  academicDegree: string;
  orcid?: string;
  linkedin?: string;
  participationType: ParticipationType;
  personalPhotoUrl?: string;
  idDocument: IdDocument;
  mustChangePassword?: boolean;
  
  // Multi-role support
  role: UserRole; // Primary role
  roles?: UserRole[]; // Multi-role array
  
  verificationStatus: VerificationStatus;
  statusNotes?: string;
  internalAdminNotes?: string;
  assignedTracks?: string[];
  maxReviewWorkload?: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  isEmailVerified: boolean;
  termsAccepted: boolean;
  dataProcessingConsent: boolean;

  // Role-specific extensions
  studentDetails?: StudentProfileDetails;
  startupDetails?: StartupProfileDetails;
  sponsorDetails?: SponsorProfileDetails;
  exhibitorDetails?: ExhibitorProfileDetails;
  attendanceMode?: "in_person" | "virtual";
  dietaryPreferences?: string;
}

export interface RegistrationFormData {
  // Step 1: Account
  email: string;
  password?: string;
  confirmPassword?: string;

  // Step 2: Role Selection
  selectedRoles: UserRole[]; // 1 or more self-registration roles
  attendanceMode?: "in_person" | "virtual";

  // Step 3: Personal Details
  fullName: string;
  fullNameArabic?: string;
  gender: "male" | "female" | "other" | "prefer_not_to_say";
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  city: string;
  phoneNumber: string;

  // Step 4: Professional & Role-Specific Details
  title: string;
  institution: string;
  department: string;
  position: string;
  academicDegree: string;
  orcid?: string;
  linkedin?: string;
  participationType: ParticipationType;
  personalPhoto?: File | null;
  personalPhotoUrl?: string;

  // Role specifics
  studentDetails?: StudentProfileDetails;
  startupDetails?: StartupProfileDetails;
  sponsorDetails?: SponsorProfileDetails;
  exhibitorDetails?: ExhibitorProfileDetails;
  dietaryPreferences?: string;

  // Step 5: Identity Document Verification
  idDocumentType: DocumentType;
  idDocumentNumber: string;
  idExpiryDate: string;
  idDocumentFile?: File | null;
  idDocumentFileUrl?: string;
  idDocumentFileName?: string;

  // Step 6: Consent
  termsAccepted: boolean;
  privacyAccepted: boolean;
  dataProcessingConsent: boolean;
}
