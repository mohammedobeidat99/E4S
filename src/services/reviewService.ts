import { Review, ReviewRecommendation, ReviewCriteriaScores } from "@/types/review";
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
  createReviewAssignment(paperId: string, reviewerId: string): Promise<Review>;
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
    target.scores = data.scores;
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
      const sumScores = paperReviews.reduce((sum, r) => sum + r.scores.overallScore, 0);
      const avg = paperReviews.length > 0 ? Number((sumScores / paperReviews.length).toFixed(1)) : null;

      paper.reviewsCompleted = paperReviews.length;
      paper.averageScore = avg;
    }

    await auditService.logAction({
      action: "review_submitted",
      actorId: target.reviewerId,
      actorName: target.reviewerName,
      actorRole: "reviewer",
      targetId: target.paperId,
      targetName: target.paperCode,
      targetType: "paper",
      details: { recommendation: data.recommendation, overallScore: data.scores.overallScore },
    });

    return target;
  }

  async createReviewAssignment(paperId: string, reviewerId: string): Promise<Review> {
    const reviews = getStoredReviews();
    const paper = await paperService.getPaperById(paperId);
    if (!paper) throw new Error("Paper not found");

    const newReview: Review = {
      id: `rev-${Date.now().toString(36)}`,
      paperId: paper.id,
      paperCode: paper.paperCode,
      paperTitle: paper.title,
      reviewerId,
      reviewerName: "Assigned Reviewer",
      reviewerEmail: "reviewer@demo.com",
      scores: {
        originality: 3,
        methodology: 3,
        relevance: 3,
        clarity: 3,
        overallScore: 3,
      },
      recommendation: "accept_with_minor_revision",
      commentsToAuthor: "",
      isCompleted: false,
      assignedAt: new Date().toISOString(),
    };

    reviews.push(newReview);
    saveStoredReviews(reviews);
    return newReview;
  }
}

export const reviewService: IReviewService = new MockReviewService();
