/**
 * E4S International Conference 2027 — Two-Stage Submission & Double-Blind Review Contracts
 * Owned by: Solution Architect
 * 
 * Defines the canonical types, review rubrics, conflict-of-interest rules,
 * and state transitions for Stage 1 (Abstract), Stage 2 (Full Paper), and Camera-Ready.
 */

export type E4STrackId = "energy" | "engineering" | "environment" | "sustainability";
export type LegacyTrackId = "aias" | "ndnc" | "ecps" | "cesc";
export type SubmissionTrackId = E4STrackId | LegacyTrackId;

export type SubmissionStage = 
  | "stage_1_abstract" 
  | "stage_2_full_paper" 
  | "stage_3_camera_ready";

export type TwoStagePaperStatus =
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
  | "scheduled";

export interface AuthorDeclaration {
  originalWork: boolean;
  ethicsCompliance: boolean;
  noConflictsOfInterest: boolean;
  agreedToPublicationTerms: boolean;
}

export interface PaperCoAuthor {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  country: string;
  isCorresponding: boolean;
}

export interface PaperFileAttachment {
  name: string;
  url: string;
  size: number;
  type: "abstract_doc" | "blinded_pdf" | "source_archive" | "camera_ready_pdf" | "copyright_form" | "rebuttal_doc";
  uploadedAt: string;
  pageCount?: number;
}

export interface DoubleBlindRubricScores {
  originality: number;     // 1 - 5 (Weight: 20%)
  technicalQuality: number;// 1 - 5 (Weight: 25%)
  relevance: number;       // 1 - 5 (Weight: 20%)
  clarity: number;         // 1 - 5 (Weight: 15%)
  significance: number;    // 1 - 5 (Weight: 20%)
}

export type ReviewerRecommendation =
  | "accept"
  | "minor_revision"
  | "major_revision"
  | "reject";

export interface DoubleBlindReviewSubmission {
  id: string;
  paperId: string;
  paperCode: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewerAffiliation: string;
  scores: DoubleBlindRubricScores;
  weightedScore: number; // 0 - 100
  recommendation: ReviewerRecommendation;
  constructiveCommentsToAuthor: string;
  confidentialCommentsToChair?: string;
  feedbackFileUrl?: string;
  isCompleted: boolean;
  assignedAt: string;
  submittedAt?: string;
}

export interface BlindedPaperView {
  id: string;
  paperCode: string;
  title: string;
  abstract: string;
  trackId: SubmissionTrackId;
  topic?: string;
  keywords: string[];
  stage: SubmissionStage;
  status: TwoStagePaperStatus;
  blindedPdfUrl?: string;
  blindedPdfFileName?: string;
  pageCount?: number;
  wordCount: number;
  submissionDate: string;
}

/**
 * Calculates weighted score out of 100 from the 5-criteria rubric
 */
export function calculateWeightedScore(scores: DoubleBlindRubricScores): number {
  const weighted = 
    (scores.originality * 0.20) +
    (scores.technicalQuality * 0.25) +
    (scores.relevance * 0.20) +
    (scores.clarity * 0.15) +
    (scores.significance * 0.20);
  
  // Normalizes 1-5 scale into 0-100 scale: ((weighted - 1) / 4) * 100
  return Math.round(((weighted - 1) / 4) * 100);
}

/**
 * Checks for conflict of interest between a prospective reviewer and the paper authors
 */
export function checkReviewerConflict(
  reviewer: { email: string; affiliation: string },
  paper: {
    primaryAuthorEmail: string;
    primaryAuthorAffiliation: string;
    coAuthors: Array<{ name?: string; email: string; affiliation: string }>;
  }
): { hasConflict: boolean; reason?: string } {
  const norm = (s: string) => s.trim().toLowerCase();
  const revAffil = norm(reviewer.affiliation || "");
  const revEmail = norm(reviewer.email || "");

  // Check primary author
  if (revEmail && revEmail === norm(paper.primaryAuthorEmail)) {
    return { hasConflict: true, reason: "Reviewer is the primary author of this submission." };
  }
  if (revAffil && norm(paper.primaryAuthorAffiliation).includes(revAffil)) {
    return { hasConflict: true, reason: `Institutional affiliation match with primary author (${reviewer.affiliation}).` };
  }

  // Check co-authors
  for (const co of paper.coAuthors || []) {
    if (revEmail && revEmail === norm(co.email)) {
      return { hasConflict: true, reason: `Reviewer is listed as a co-author (${co.name || co.email}).` };
    }
    if (revAffil && norm(co.affiliation).includes(revAffil)) {
      return { hasConflict: true, reason: `Institutional affiliation match with co-author (${co.affiliation}).` };
    }
  }

  return { hasConflict: false };
}

/**
 * Strips all author and identifying metadata for double-blind reviewer access
 */
export function createBlindedPaperView(paper: {
  id: string;
  paperCode: string;
  title: string;
  abstract: string;
  trackId: SubmissionTrackId;
  topic?: string;
  keywords: string[];
  stage?: SubmissionStage;
  status: TwoStagePaperStatus | string;
  blindedPdfUrl?: string;
  blindedPdfFileName?: string;
  pageCount?: number;
  createdAt?: string;
}): BlindedPaperView {
  const words = (paper.abstract || "").trim().split(/\s+/).filter(Boolean).length;
  
  let stage: SubmissionStage = "stage_1_abstract";
  if (
    paper.status === "full_paper_pending" ||
    paper.status === "full_paper_submitted" ||
    paper.status === "paper_under_review" ||
    paper.status === "revision_required" ||
    paper.status === "accepted_with_minor_revision" ||
    paper.status === "accepted" ||
    paper.status === "rejected"
  ) {
    stage = "stage_2_full_paper";
  } else if (
    paper.status === "camera_ready_submitted" ||
    paper.status === "camera_ready_approved" ||
    paper.status === "scheduled"
  ) {
    stage = "stage_3_camera_ready";
  }

  return {
    id: paper.id,
    paperCode: paper.paperCode,
    title: paper.title,
    abstract: paper.abstract,
    trackId: paper.trackId,
    topic: paper.topic,
    keywords: paper.keywords || [],
    stage,
    status: paper.status as TwoStagePaperStatus,
    blindedPdfUrl: paper.blindedPdfUrl,
    blindedPdfFileName: paper.blindedPdfFileName,
    pageCount: paper.pageCount,
    wordCount: words,
    submissionDate: paper.createdAt || new Date().toISOString(),
  };
}
