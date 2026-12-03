import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { Review, ReviewRecommendation, ReviewCriteriaScores } from "@/types/review";
import {
  DoubleBlindRubricScores,
  calculateWeightedScore,
} from "@/contracts/submissions";
import { MOCK_REVIEWS } from "./mockData";
import { paperService } from "./paperService";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./firebase/app";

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
  createReviewAssignment(
    paperId: string,
    reviewerId: string,
    reviewerDetails?: { name: string; email: string; affiliation?: string }
  ): Promise<Review>;
}

const REVIEWS_COLLECTION = "reviews";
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

function mapDocToReview(id: string, data: Record<string, unknown>): Review {
  const now = new Date().toISOString();
  const scores = (data.scores as ReviewCriteriaScores) || {
    originality: 3,
    technicalQuality: 3,
    relevance: 3,
    clarity: 3,
    significance: 3,
    overallScore: 3,
  };

  return {
    id: id || (typeof data.id === "string" ? data.id : ""),
    paperId: typeof data.paperId === "string" ? data.paperId : "",
    paperCode: typeof data.paperCode === "string" ? data.paperCode : "",
    paperTitle: typeof data.paperTitle === "string" ? data.paperTitle : "",
    reviewerId: typeof data.reviewerId === "string" ? data.reviewerId : "",
    reviewerName: typeof data.reviewerName === "string" ? data.reviewerName : "Peer Reviewer",
    reviewerEmail: typeof data.reviewerEmail === "string" ? data.reviewerEmail : "",
    reviewerAffiliation:
      typeof data.reviewerAffiliation === "string" ? data.reviewerAffiliation : "",
    scores,
    weightedScore: typeof data.weightedScore === "number" ? data.weightedScore : undefined,
    recommendation: (data.recommendation as ReviewRecommendation) || "minor_revision",
    commentsToAuthor: typeof data.commentsToAuthor === "string" ? data.commentsToAuthor : "",
    confidentialCommentsToChair:
      typeof data.confidentialCommentsToChair === "string"
        ? data.confidentialCommentsToChair
        : undefined,
    feedbackFileUrl:
      typeof data.feedbackFileUrl === "string" ? data.feedbackFileUrl : undefined,
    feedbackFileName:
      typeof data.feedbackFileName === "string" ? data.feedbackFileName : undefined,
    isCompleted: Boolean(data.isCompleted),
    assignedAt: typeof data.assignedAt === "string" ? data.assignedAt : now,
    submittedAt: typeof data.submittedAt === "string" ? data.submittedAt : undefined,
  };
}

class FirebaseReviewService implements IReviewService {
  async getReviewsByPaper(paperId: string): Promise<Review[]> {
    const db = getFirebaseFirestore();
    if (!db) return mockReviewService.getReviewsByPaper(paperId);
    try {
      const q = query(collection(db, REVIEWS_COLLECTION), where("paperId", "==", paperId));
      const snap = await getDocs(q);
      const list: Review[] = [];
      snap.forEach((d) => list.push(mapDocToReview(d.id, d.data())));
      return list;
    } catch (err) {
      console.warn("[FirebaseReviewService] getReviewsByPaper error:", err);
      return [];
    }
  }

  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    const db = getFirebaseFirestore();
    if (!db) return mockReviewService.getReviewsByReviewer(reviewerId);
    try {
      const q = query(collection(db, REVIEWS_COLLECTION), where("reviewerId", "==", reviewerId));
      const snap = await getDocs(q);
      const list: Review[] = [];
      snap.forEach((d) => list.push(mapDocToReview(d.id, d.data())));
      return list;
    } catch (err) {
      console.warn("[FirebaseReviewService] getReviewsByReviewer error:", err);
      return [];
    }
  }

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
        overallScore: Math.round(weightedScore / 20),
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
    const db = getFirebaseFirestore();
    if (!db) return mockReviewService.submitReview(reviewId, data);

    const revRef = doc(db, REVIEWS_COLLECTION, reviewId);
    const snap = await getDoc(revRef);
    if (!snap.exists()) {
      throw new Error("Review assignment not found.");
    }

    const existing = mapDocToReview(snap.id, snap.data());

    let weightedScore = existing.weightedScore ?? 0;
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

    const submittedAt = new Date().toISOString();
    const updatePayload: Record<string, unknown> = {
      scores: data.scores,
      weightedScore,
      recommendation: data.recommendation,
      commentsToAuthor: data.commentsToAuthor,
      confidentialCommentsToChair: data.confidentialCommentsToChair || "",
      isCompleted: true,
      submittedAt,
      updatedAt: serverTimestamp(),
    };
    if (data.feedbackFileUrl) updatePayload.feedbackFileUrl = data.feedbackFileUrl;
    if (data.feedbackFileName) updatePayload.feedbackFileName = data.feedbackFileName;

    await updateDoc(revRef, updatePayload);

    // Recalculate completed reviews & averageScore on the parent paper document
    try {
      const allPaperReviews = await this.getReviewsByPaper(existing.paperId);
      const completed = allPaperReviews.filter((r) => r.isCompleted);
      const avgWeighted =
        completed.length > 0
          ? Math.round(
              completed.reduce(
                (sum, r) =>
                  sum + (r.weightedScore ?? Math.round((r.scores.overallScore / 5) * 100)),
                0
              ) / completed.length
            )
          : null;

      await updateDoc(doc(db, "papers", existing.paperId), {
        reviewsCompleted: completed.length,
        averageScore: avgWeighted,
        updatedAt: serverTimestamp(),
      });
    } catch (syncErr) {
      console.warn("[FirebaseReviewService] Failed to sync paper review metrics:", syncErr);
    }

    await auditService
      .logAction({
        action: "review_submitted",
        actorId: existing.reviewerId,
        actorName: existing.reviewerName,
        actorRole: "reviewer",
        targetId: existing.paperId,
        targetName: existing.paperCode,
        targetType: "paper",
        details: { recommendation: data.recommendation, weightedScore },
      })
      .catch(() => {});

    await notificationService
      .createNotification({
        userId: "admin",
        titleEn: `Peer Review Submitted: ${existing.paperCode}`,
        titleAr: `تم تسليم تقييم محكّم: ${existing.paperCode}`,
        messageEn: `${existing.reviewerName} recommended "${data.recommendation.replace(/_/g, " ").toUpperCase()}" (${weightedScore}%) for ${existing.paperCode}.`,
        messageAr: `أوصى ${existing.reviewerName} بـ "${data.recommendation.replace(/_/g, " ").toUpperCase()}" (${weightedScore}%) للورقة ${existing.paperCode}.`,
        type: data.recommendation === "reject" ? "warning" : "success",
        actionLink: `/admin/papers/${existing.paperId}`,
      })
      .catch(() => {});

    return {
      ...existing,
      scores: data.scores,
      weightedScore,
      recommendation: data.recommendation,
      commentsToAuthor: data.commentsToAuthor,
      confidentialCommentsToChair: data.confidentialCommentsToChair,
      feedbackFileUrl: data.feedbackFileUrl,
      feedbackFileName: data.feedbackFileName,
      isCompleted: true,
      submittedAt,
    };
  }

  async createReviewAssignment(
    paperId: string,
    reviewerId: string,
    reviewerDetails?: { name: string; email: string; affiliation?: string }
  ): Promise<Review> {
    const db = getFirebaseFirestore();
    if (!db) return mockReviewService.createReviewAssignment(paperId, reviewerId, reviewerDetails);

    // Deterministic doc ID per (paperId, reviewerId) prevents duplicate review records
    const deterministicId = `${paperId}_${reviewerId}`;
    const revRef = doc(db, REVIEWS_COLLECTION, deterministicId);
    const existingSnap = await getDoc(revRef);
    if (existingSnap.exists()) {
      return mapDocToReview(existingSnap.id, existingSnap.data());
    }

    const paper = await paperService.getPaperById(paperId);
    if (!paper) throw new Error("Paper not found.");

    const nowIso = new Date().toISOString();
    const newRev: Review = {
      id: deterministicId,
      paperId,
      paperCode: paper.paperCode,
      paperTitle: paper.title,
      reviewerId,
      reviewerName: reviewerDetails?.name || "Peer Reviewer",
      reviewerEmail: reviewerDetails?.email || "",
      reviewerAffiliation: reviewerDetails?.affiliation || "International Review Board",
      scores: {
        originality: 4,
        technicalQuality: 4,
        relevance: 4,
        clarity: 4,
        significance: 4,
        overallScore: 4,
      },
      weightedScore: 80,
      recommendation: "accept",
      commentsToAuthor: "",
      isCompleted: false,
      assignedAt: nowIso,
    };

    await setDoc(revRef, {
      ...newRev,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return newRev;
  }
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
        overallScore: Math.round(weightedScore / 20),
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

export const mockReviewService = new MockReviewService();
export const firebaseReviewService = new FirebaseReviewService();

export const USE_FIREBASE_REVIEWS =
  process.env.NEXT_PUBLIC_USE_FIREBASE === "true" || isFirebaseConfigured();

export const reviewService: IReviewService = USE_FIREBASE_REVIEWS
  ? firebaseReviewService
  : mockReviewService;
