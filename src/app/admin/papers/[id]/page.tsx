"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { reviewService } from "@/services/reviewService";
import { Paper, PaperStatus } from "@/types/paper";
import { Review, ReviewRecommendation } from "@/types/review";
import {
  FileText,
  Star,
  CheckCircle2,
  AlertCircle,
  Download,
  Share2,
  Clock,
  Send,
  Eye,
  ShieldCheck,
  Save,
  MessageSquare,
} from "lucide-react";
import { AlertDialog } from "@/components/ui/AlertDialog";

export default function AdminPaperDetailPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const paperId = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Review Form State
  const [originality, setOriginality] = useState(4);
  const [methodology, setMethodology] = useState(4);
  const [relevance, setRelevance] = useState(5);
  const [clarity, setClarity] = useState(4);
  const [recommendation, setRecommendation] = useState<ReviewRecommendation>("accept");
  const [commentsToAuthor, setCommentsToAuthor] = useState("");
  const [confidentialComments, setConfidentialComments] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Status Change State
  const [targetStatus, setTargetStatus] = useState<PaperStatus>("under_review");
  const [statusNote, setStatusNote] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const p = await paperService.getPaperById(paperId);
        setPaper(p);
        if (p) {
          setTargetStatus(p.status);
          const revs = await reviewService.getReviewsByPaper(p.id);
          setReviews(revs);
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [paperId]);

  const handleTogglePublishFeedback = async () => {
    if (!paper) return;
    const next = !paper.feedbackPublished;
    const updated = await paperService.togglePublishFeedback(paper.id, next);
    setPaper(updated);
  };

  const handleStatusChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paper) return;

    if (targetStatus === "rejected") {
      setShowRejectDialog(true);
      return;
    }

    await executeStatusUpdate();
  };

  const executeStatusUpdate = async () => {
    if (!paper) return;
    setIsUpdatingStatus(true);
    setFeedbackMsg(null);
    try {
      const updated = await paperService.updatePaperStatus(
        paper.id,
        targetStatus,
        statusNote || `Status updated to ${targetStatus} by conference editorial committee.`,
        user?.id,
        user?.fullName
      );
      setPaper(updated);
      setShowRejectDialog(false);
      setFeedbackMsg({
        type: "success",
        text: `Status updated to ${targetStatus.replace(/_/g, " ")} successfully.`,
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: "error",
        text: err.message || "Failed to update manuscript status.",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paper) return;
    setIsSubmittingReview(true);
    setFeedbackMsg(null);
    try {
      const overall = Math.round((originality + methodology + relevance + clarity) / 4);
      let existingRev = reviews.find((r) => r.reviewerId === user?.id);

      if (!existingRev) {
        existingRev = await reviewService.createReviewAssignment(paper.id, user?.id || "usr-002");
      }

      await reviewService.submitReview(existingRev.id, {
        scores: { originality, methodology, relevance, clarity, overallScore: overall },
        recommendation,
        commentsToAuthor: commentsToAuthor || "The manuscript demonstrates sound technical methodology and addresses pertinent research questions.",
        confidentialCommentsToChair: confidentialComments,
      });

      const updatedRevs = await reviewService.getReviewsByPaper(paper.id);
      setReviews(updatedRevs);
      const reloadedPaper = await paperService.getPaperById(paper.id);
      if (reloadedPaper) setPaper(reloadedPaper);
      setFeedbackMsg({
        type: "success",
        text: "Peer review evaluation recorded and scores synthesized successfully.",
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: "error",
        text: err.message || "Failed to submit review evaluation.",
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-muted-foreground text-sm">{t("ui.loading")}</div>;
  }

  if (!paper) {
    return <div className="p-12 text-center text-muted-foreground text-sm">Paper not found.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between animate-in fade-in ${
            feedbackMsg.type === "success"
              ? "bg-brand-emerald/10 border-brand-emerald/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === "success" ? (
              <CheckCircle2 className="size-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="size-4 flex-shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-muted-foreground hover:text-foreground text-xs"
            aria-label="Dismiss message"
          >
            ✕
          </button>
        </div>
      )}

      {/* Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <Link href="/admin/papers" className="text-xs text-muted-foreground hover:text-brand-lime font-semibold mb-2 block">
            {isRtl ? "← العودة إلى قائمة الأوراق" : "← Back to Papers List"}
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
              {paper.paperCode}
            </span>
            <span className="text-xs font-bold uppercase text-muted-foreground">
              Track: {paper.trackId.toUpperCase()}
            </span>
            <span className="text-xs text-muted-foreground">
              v{paper.currentVersion}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-foreground mt-1">
            {paper.title}
          </h1>
        </div>

        {/* Publish Feedback Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleTogglePublishFeedback}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              paper.feedbackPublished
                ? "bg-brand-emerald text-white hover:bg-emerald-600"
                : "border border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>
              {paper.feedbackPublished
                ? (isRtl ? "ملاحظات التحكيم منشورة للمؤلف" : "Feedback Published (Click to Hide)")
                : (isRtl ? "نشر الملاحظات للمؤلف الآن" : "Publish Feedback to Author")}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Paper Metadata & File Downloads */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-border bg-ink-surface p-6 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Abstract
              </h3>
              <p className="text-xs text-foreground/90 leading-relaxed">
                {paper.abstract}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Author & Affiliation
              </h3>
              <p className="text-xs font-bold text-foreground">
                {paper.primaryAuthorName} ({paper.primaryAuthorEmail})
              </p>
              <p className="text-[11px] text-muted-foreground">
                {paper.primaryAuthorAffiliation}
              </p>
            </div>

            {/* Versions & Files */}
            <div className="pt-3 border-t border-border space-y-2">
              <span className="text-xs font-bold text-muted-foreground block">
                Submitted Manuscripts:
              </span>
              {paper.versions.map((ver) => (
                <div key={ver.versionNumber} className="p-3 rounded-xl bg-ink-raised border border-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-brand-lime" />
                    <div>
                      <span className="font-bold text-foreground">Version {ver.versionNumber}: {ver.fileName}</span>
                      <span className="block text-[10px] text-muted-foreground">Uploaded: {new Date(ver.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <a href={ver.fileUrl} download className="text-brand-lime hover:underline font-semibold flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Status Decision Form */}
          <div className="rounded-2xl border border-border bg-ink-surface p-6">
            <h3 className="text-sm font-bold font-display text-foreground mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "تغيير حالة الورقة البحثية رسمياً" : "Official Editorial Status Decision"}</span>
            </h3>

            <form onSubmit={handleStatusChangeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1 font-semibold">Select New Status:</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as PaperStatus)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground focus:border-brand-lime focus:outline-none"
                >
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="revision_required">Revision Required</option>
                  <option value="accepted_with_minor_revision">Accepted with Minor Revision</option>
                  <option value="accepted">Accepted for Presentation</option>
                  <option value="rejected">Rejected</option>
                  <option value="camera_ready">Camera-Ready Received</option>
                  <option value="scheduled">Scheduled in Program</option>
                </select>
              </div>

              <div>
                <label className="block text-muted-foreground mb-1 font-semibold">Editorial Decision Note (Logged in History & Emailed to Author):</label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Manuscript accepted for oral technical presentation based on favorable reviewer consensus."
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground focus:border-brand-lime focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingStatus}
                className="w-full py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Update Paper Status & Dispatch Alert</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Reviewer Scoring Workspace */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-ink-surface p-6">
            <h3 className="text-sm font-bold font-display text-foreground mb-2 flex items-center gap-2">
              <Star className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "نموذج تقييم المحكّم العلمي" : "Peer Review Evaluation Form"}</span>
            </h3>
            <p className="text-[11px] text-muted-foreground mb-6">
              Score across 4 dimensions (1: Poor, 5: Outstanding)
            </p>

            <form onSubmit={handleSubmitEvaluation} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground block mb-1">Originality (1-5)</label>
                  <select
                    value={originality}
                    onChange={(e) => setOriginality(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                  >
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Methodology (1-5)</label>
                  <select
                    value={methodology}
                    onChange={(e) => setMethodology(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                  >
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Relevance (1-5)</label>
                  <select
                    value={relevance}
                    onChange={(e) => setRelevance(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                  >
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Clarity (1-5)</label>
                  <select
                    value={clarity}
                    onChange={(e) => setClarity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                  >
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1 font-semibold">Overall Recommendation:</label>
                <select
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value as ReviewRecommendation)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                >
                  <option value="accept">Accept (Oral Presentation)</option>
                  <option value="accept_with_minor_revision">Accept with Minor Revision</option>
                  <option value="revision_required">Major Revision Required</option>
                  <option value="reject">Reject</option>
                </select>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1 font-semibold">Comments to Author:</label>
                <textarea
                  rows={3}
                  value={commentsToAuthor}
                  onChange={(e) => setCommentsToAuthor(e.target.value)}
                  placeholder="Specific critiques, missing citations, or methodological suggestions..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                />
              </div>

              <div>
                <label className="text-muted-foreground block mb-1 font-semibold">Confidential Comments to Track Chair:</label>
                <textarea
                  rows={2}
                  value={confidentialComments}
                  onChange={(e) => setConfidentialComments(e.target.value)}
                  placeholder="Confidential notes not shared with authors..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full py-2.5 rounded-lg text-xs font-bold bg-brand-emerald text-white hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Submit Review Evaluation</span>
              </button>
            </form>
          </div>

          {/* Existing Reviews List */}
          <div className="rounded-2xl border border-border bg-ink-surface p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Existing Evaluations ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-muted-foreground">No completed evaluations yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r, i) => (
                  <div key={r.id} className="p-3 rounded-xl bg-ink-raised border border-border text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-foreground">Review #{i + 1}</span>
                      <span className="text-[10px] uppercase font-bold text-brand-lime">
                        {r.recommendation.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      {r.commentsToAuthor}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Manuscript Alert Dialog */}
      <AlertDialog
        isOpen={showRejectDialog}
        onClose={() => setShowRejectDialog(false)}
        onConfirm={executeStatusUpdate}
        isLoading={isUpdatingStatus}
        variant="destructive"
        title={isRtl ? "تأكيد رفض الورقة البحثية" : "Reject Manuscript"}
        description={
          isRtl
            ? `هل أنت متأكد من تغيير حالة الورقة (${paper.paperCode}) إلى "مرفوضة"؟ سيتم تحديث بوابة الباحث.`
            : `Are you sure you want to change the status of ${paper.paperCode} to "Rejected"? This decision will be reflected in the author's portal.`
        }
        confirmLabel={isRtl ? "تأكيد قرار الرفض" : "Confirm Rejection"}
        cancelLabel={isRtl ? "إلغاء" : "Cancel"}
      />
    </div>
  );
}
