import { Review, ReviewRecommendation, ReviewCriteriaScores } from "@/types/review";
import { 
  DoubleBlindRubricScores, 
  calculateWeightedScore 
} from "@/contracts/submissions";
import { MOCK_REVIEWS } from "./mockData";
import { paperService } from "./paperService";
import { auditService } from "./auditService";

export interface IReviewService {
  getReviewsByPaper(paperId: string): Promise<Review[]>;
  getReviewsByReviewer(reviewerId: string): Promise<Review[]>;
  submitReview(
    reviewId: string,
    data: {
      scores: ReviewCriteriaScores;
      recommendation: ReviewRecommendation;
      commentsToAuthor: string;
      confidentialCommentsToChair?: string;
      feedbackFileUrl?: string;
      feedbackFileName?: string;
    }
  ): Promise<Review>;
  submitDoubleBlindReview(
    reviewId: string,
    data: {
      scores: DoubleBlindRubricScores;
      recommendation: ReviewRecommendation;
      constructiveCommentsToAuthor: string;
      confidentialCommentsToChair?: string;
      feedbackFileUrl?: string;
      feedbackFileName?: string;
    }
  ): Promise<Review>;
  createReviewAssignment(paperId: string, reviewerId: string, reviewerDetails?: { name: string; email: string; affiliation?: string }): Promise<Review>;
}

const STORAGE_KEY_REVIEWS = "xmerg_all_reviews";

function getStoredReviews(): Review[] {
  if (typeof window === "undefined") return MOCK_REVIEWS;
  const raw = localStorage.getItem(STORAGE_KEY_REVIEWS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(MOCK_REVIEWS));
    return MOCK_REVIEWS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return MOCK_REVIEWS;
  }
}

function saveStoredReviews(reviews: Review[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(reviews));
}

class MockReviewService implements IReviewService {
  async getReviewsByPaper(paperId: string): Promise<Review[]> {
    const reviews = getStoredReviews();
    return reviews.filter((r) => r.paperId === paperId);
  }

  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    const reviews = getStoredReviews();
    return reviews.filter((r) => r.reviewerId === reviewerId);
  }

  /**
   * Double-Blind 5-Criteria Rubric Submission
   */
  async submitDoubleBlindReview(
    reviewId: string,
    data: {
      scores: DoubleBlindRubricScores;
      recommendation: ReviewRecommendation;
      constructiveCommentsToAuthor: string;
      confidentialCommentsToChair?: string;
      feedbackFileUrl?: string;
      feedbackFileName?: string;
    }
  ): Promise<Review> {
    const weightedScore = calculateWeightedScore(data.scores);

    return this.submitReview(reviewId, {
      scores: {
        originality: data.scores.originality,
        technicalQuality: data.scores.technicalQuality,
        methodology: data.scores.technicalQuality,
        relevance: data.scores.relevance,
        clarity: data.scores.clarity,
        significance: data.scores.significance,
        overallScore: Math.round(weightedScore / 20), // 1-5 equivalent for legacy display
      },
      recommendation: data.recommendation,
      commentsToAuthor: data.constructiveCommentsToAuthor,
      confidentialCommentsToChair: data.confidentialCommentsToChair,
      feedbackFileUrl: data.feedbackFileUrl,
      feedbackFileName: data.feedbackFileName,
    });
  }

  async submitReview(
    reviewId: string,
    data: {
      scores: ReviewCriteriaScores;
      recommendation: ReviewRecommendation;
      commentsToAuthor: string;
      confidentialCommentsToChair?: string;
      feedbackFileUrl?: string;
      feedbackFileName?: string;
    }
  ): Promise<Review> {
    const reviews = getStoredReviews();
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx === -1) throw new Error("Review assignment not found");

    const target = reviews[idx];
    
    // Calculate weighted score if technicalQuality and significance exist
    let weightedScore = target.weightedScore;
    if (data.scores.technicalQuality !== undefined && data.scores.significance !== undefined) {
      weightedScore = calculateWeightedScore({
        originality: data.scores.originality,
        technicalQuality: data.scores.technicalQuality,
        relevance: data.scores.relevance,
        clarity: data.scores.clarity,
        significance: data.scores.significance,
      });
    } else {
      weightedScore = Math.round((data.scores.overallScore / 5) * 100);
    }

    target.scores = data.scores;
    target.weightedScore = weightedScore;
    target.recommendation = data.recommendation;
    target.commentsToAuthor = data.commentsToAuthor;
    target.confidentialCommentsToChair = data.confidentialCommentsToChair;
    target.feedbackFileUrl = data.feedbackFileUrl;
    target.feedbackFileName = data.feedbackFileName;
    target.isCompleted = true;
    target.submittedAt = new Date().toISOString();

    reviews[idx] = target;
    saveStoredReviews(reviews);

    // Update paper metrics
    const paper = await paperService.getPaperById(target.paperId);
    if (paper) {
      const paperReviews = reviews.filter((r) => r.paperId === target.paperId && r.isCompleted);
      const sumWeighted = paperReviews.reduce((sum, r) => sum + (r.weightedScore || Math.round((r.scores.overallScore / 5) * 100)), 0);
      const avgWeighted = paperReviews.length > 0 ? Math.round(sumWeighted / paperReviews.length) : null;

      paper.reviewsCompleted = paperReviews.length;
      paper.averageScore = avgWeighted;

      const allPapers = getStoredReviews(); // trigger update
    }

    await auditService.logAction({
      action: "review_submitted",
      actorId: target.reviewerId,
      actorName: target.reviewerName,
      actorRole: "reviewer",
      targetId: target.paperId,
      targetName: target.paperCode,
      targetType: "paper",
      details: { recommendation: data.recommendation, weightedScore },
    });

    return target;
  }

  async createReviewAssignment(
    paperId: string, 
    reviewerId: string,
    reviewerDetails?: { name: string; email: string; affiliation?: string }
  ): Promise<Review> {
    const reviews = getStoredReviews();
    const existing = reviews.find((r) => r.paperId === paperId && r.reviewerId === reviewerId);
    if (existing) return existing;

    const paper = await paperService.getPaperById(paperId);
    if (!paper) throw new Error("Paper not found");

    const newRev: Review = {
      id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      paperId,
      paperCode: paper.paperCode,
      paperTitle: paper.title,
      reviewerId,
      reviewerName: reviewerDetails?.name || "Dr. Anonymous Reviewer",
      reviewerEmail: reviewerDetails?.email || "reviewer@e4s.org",
      reviewerAffiliation: reviewerDetails?.affiliation || "International Review Board",
      scores: {
        originality: 3,
        technicalQuality: 3,
        relevance: 3,
        clarity: 3,
        significance: 3,
        overallScore: 3,
      },
      weightedScore: 50,
      recommendation: "minor_revision",
      commentsToAuthor: "",
      isCompleted: false,
      assignedAt: new Date().toISOString(),
    };

    reviews.push(newRev);
    saveStoredReviews(reviews);

    return newRev;
  }
}

export const reviewService = new MockReviewService();
