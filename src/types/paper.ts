export type E4STrackId = "energy" | "engineering" | "environment" | "sustainability";
export type LegacyTrackId = "aias" | "ndnc" | "ecps" | "cesc";
export type TrackId = E4STrackId | LegacyTrackId;
export type PaperType = "research" | "technical";

export type PaperStatus =
  // Stage 1: Abstract
  | "abstract_submitted"
  | "abstract_under_review"
  | "abstract_revision_required"
  | "abstract_accepted"
  | "abstract_rejected"
  // Stage 2: Full Paper
  | "full_paper_pending"
  | "full_paper_submitted"
  | "paper_under_review"
  | "revision_required"
  | "accepted_with_minor_revision"
  | "accepted"
  | "rejected"
  // Stage 3: Camera Ready & Presentation
  | "camera_ready_submitted"
  | "camera_ready_approved"
  | "scheduled"
  // Legacy compatibility statuses
  | "submitted"
  | "under_review"
  | "camera_ready";

export type SubmissionStage = 
  | "stage_1_abstract" 
  | "stage_2_full_paper" 
  | "stage_3_camera_ready";

export interface CoAuthor {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  country: string;
  isCorresponding: boolean;
}

export interface PaperVersion {
  versionNumber: number;
  uploadedAt: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  notes?: string;
  isBlinded?: boolean;
}

export interface SupplementaryFile {
  name: string;
  url: string;
  size: number;
  type?: string;
}

export interface StatusHistoryEntry {
  id: string;
  fromStatus: PaperStatus;
  toStatus: PaperStatus;
  changedBy: string;
  changedByName: string;
  changedAt: string;
  note: string;
}

export interface PaperMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "author" | "reviewer" | "admin";
  content: string;
  timestamp: string;
}

export interface AuthorDeclarations {
  originalWork: boolean;
  ethicsCompliance: boolean;
  noConflictsOfInterest: boolean;
  agreedToPublicationTerms: boolean;
}

export interface Paper {
  id: string;
  paperCode: string;
  title: string;
  abstract: string;
  keywords: string[];
  trackId: TrackId;
  paperType?: PaperType;
  pitchVideoUrl?: string;
  topic?: string;
  stage?: SubmissionStage;
  primaryAuthorId: string;
  primaryAuthorName: string;
  primaryAuthorEmail: string;
  primaryAuthorAffiliation: string;
  coAuthors: CoAuthor[];
  currentVersion: number;
  versions: PaperVersion[];
  supplementaryFiles: SupplementaryFile[];
  declarationOfOriginality: boolean;
  declarations?: AuthorDeclarations;
  status: PaperStatus;
  statusHistory: StatusHistoryEntry[];
  assignedReviewerIds: string[];
  reviewsCount: number;
  reviewsCompleted: number;
  averageScore?: number | null;
  feedbackPublished: boolean;
  plagiarismCheckScore?: number;
  plagiarismCheckStatus?: "passed" | "flagged" | "pending";
  messages: PaperMessage[];
  blindedPdfUrl?: string;
  blindedPdfFileName?: string;
  pageCount?: number;
  cameraReadyPdfUrl?: string;
  cameraReadyFileName?: string;
  copyrightFormUrl?: string;
  authorRebuttal?: string;
  scheduledSessionId?: string | null;
  scheduledRoom?: string | null;
  scheduledTimeSlot?: string | null;
  createdAt?: string;
  updatedAt?: string;
  scheduledSession?: {
    sessionId: string;
    sessionTitle: string;
    room: string;
    date: string;
    timeSlot: string;
  };
}

export interface NewPaperSubmissionData {
  title: string;
  abstract: string;
  keywords: string[];
  trackId: TrackId;
  paperType?: PaperType;
  pitchVideoUrl?: string;
  topic?: string;
  coAuthors: Array<{
    name: string;
    email: string;
    affiliation: string;
    country: string;
    isCorresponding: boolean;
  }>;
  file?: File;
  supplementaryFiles?: File[];
  declarationOfOriginality: boolean;
  declarations?: AuthorDeclarations;
}

export interface NewAbstractSubmissionData {
  title: string;
  abstract: string;
  keywords: string[];
  trackId: TrackId;
  paperType?: PaperType;
  pitchVideoUrl?: string;
  topic?: string;
  coAuthors: Array<{
    name: string;
    email: string;
    affiliation: string;
    country: string;
    isCorresponding: boolean;
  }>;
  declarations: AuthorDeclarations;
}
