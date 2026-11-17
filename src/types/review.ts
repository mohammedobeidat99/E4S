export type ReviewRecommendation =
  | "accept"
  | "minor_revision"
  | "major_revision"
  | "reject"
  // Legacy compatibility recommendations
  | "strong_accept"
  | "weak_accept"
  | "accept_with_minor_revision"
  | "borderline"
  | "revision_required"
  | "weak_reject"
  | "strong_reject"
  | string;

export interface ReviewCriteriaScores {
  originality: number;     // 1-5 (Weight 20%)
  methodology?: number;    // legacy
  technicalQuality?: number;// 1-5 (Weight 25%)
  relevance: number;       // 1-5 (Weight 20%)
  clarity: number;         // 1-5 (Weight 15%)
  significance?: number;   // 1-5 (Weight 20%)
  overallScore: number;    // 1-5 or weighted 0-100
}

export interface Review {
  id: string;
  paperId: string;
  paperCode: string;
  paperTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewerAffiliation?: string;
  scores: ReviewCriteriaScores;
  weightedScore?: number; // 0 - 100
  recommendation: ReviewRecommendation;
  commentsToAuthor: string;
  confidentialCommentsToChair?: string;
  feedbackFileUrl?: string;
  feedbackFileName?: string;
  isCompleted: boolean;
  assignedAt: string;
  submittedAt?: string;
}
