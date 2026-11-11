export type ReviewRecommendation =
  | "strong_accept"
  | "accept"
  | "weak_accept"
  | "accept_with_minor_revision"
  | "borderline"
  | "revision_required"
  | "weak_reject"
  | "reject"
  | "strong_reject"
  | string;

export interface ReviewCriteriaScores {
  originality: number; // 1-5
  methodology: number; // 1-5
  relevance: number;   // 1-5
  clarity: number;     // 1-5
  overallScore: number;// 1-5
}

export interface Review {
  id: string;
  paperId: string;
  paperCode: string;
  paperTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  scores: ReviewCriteriaScores;
  recommendation: ReviewRecommendation;
  commentsToAuthor: string;
  confidentialCommentsToChair?: string;
  feedbackFileUrl?: string;
  feedbackFileName?: string;
  isCompleted: boolean;
  assignedAt: string;
  submittedAt?: string;
}
