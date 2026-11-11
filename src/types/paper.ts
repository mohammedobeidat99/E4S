export type TrackId = "aias" | "ndnc" | "ecps" | "cesc";

export type PaperStatus =
  | "submitted"
  | "under_review"
  | "revision_required"
  | "accepted_with_minor_revision"
  | "accepted"
  | "rejected"
  | "camera_ready"
  | "scheduled";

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
}

export interface SupplementaryFile {
  name: string;
  url: string;
  size: number;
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

export interface Paper {
  id: string;
  paperCode: string;
  title: string;
  abstract: string;
  keywords: string[];
  trackId: TrackId;
  primaryAuthorId: string;
  primaryAuthorName: string;
  primaryAuthorEmail: string;
  primaryAuthorAffiliation: string;
  coAuthors: CoAuthor[];
  currentVersion: number;
  versions: PaperVersion[];
  supplementaryFiles: SupplementaryFile[];
  declarationOfOriginality: boolean;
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
  coAuthors: Array<{
    name: string;
    email: string;
    affiliation: string;
    country: string;
    isCorresponding: boolean;
  }>;
  file: File;
  supplementaryFiles?: File[];
  declarationOfOriginality: boolean;
}
