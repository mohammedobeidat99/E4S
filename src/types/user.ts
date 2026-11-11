export type UserRole = "attendee" | "author" | "reviewer" | "admin";

export type VerificationStatus = "pending_verification" | "approved" | "rejected" | "needs_correction";

export type DocumentType = "national_id" | "passport";

export type ParticipationType = "Presenter" | "Attendee" | "Student" | "Speaker";

export interface IdDocument {
  type: DocumentType;
  documentNumber: string;
  expiryDate: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  rejectionReason?: string;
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
  role: UserRole;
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
}

export interface RegistrationFormData {
  // Step 1: Account
  email: string;
  password?: string;
  confirmPassword?: string;
  
  // Step 2: Personal
  fullName: string;
  fullNameArabic?: string;
  gender: "male" | "female" | "other" | "prefer_not_to_say";
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  city: string;
  phoneNumber: string;
  
  // Step 3: Professional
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
  
  // Step 4: Identity
  idDocumentType: DocumentType;
  idDocumentNumber: string;
  idExpiryDate: string;
  idDocumentFile?: File | null;
  idDocumentFileUrl?: string;
  idDocumentFileName?: string;
  
  // Step 5: Consent
  termsAccepted: boolean;
  privacyAccepted: boolean;
  dataProcessingConsent: boolean;
}
