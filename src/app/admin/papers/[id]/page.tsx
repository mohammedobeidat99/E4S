"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { reviewService } from "@/services/reviewService";
import { isValidFileUrl, triggerFileDownload } from "@/lib/downloadFile";
import { Paper, PaperStatus } from "@/types/paper";
import { Review, ReviewRecommendation } from "@/types/review";
import { calculateWeightedScore } from "@/contracts/submissions";
import {
  FileText,
  Star,
  CheckCircle2,
  AlertCircle,
  Download,
  Clock,
  Send,
  Eye,
  ShieldCheck,
  Save,
  MessageSquare,
  Mail,
  Award,
  Layers,
  ArrowRight,
  ArrowLeft,
  X,
  AlertTriangle
} from "lucide-react";

export default function AdminPaperDetailPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const paperId = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Review Form (Rubric 5-criteria)
  const [originality, setOriginality] = useState(4);
  const [technicalQuality, setTechnicalQuality] = useState(4);
  const [relevance, setRelevance] = useState(5);
  const [clarity, setClarity] = useState(4);
  const [significance, setSignificance] = useState(4);
  const [recommendation, setRecommendation] = useState<ReviewRecommendation>("accept");
  const [commentsToAuthor, setCommentsToAuthor] = useState("");
  const [confidentialComments, setConfidentialComments] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Decision Modal State
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState<PaperStatus>("abstract_accepted");
  const [decisionNotes, setDecisionNotes] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isIssuingDecision, setIsIssuingDecision] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const p = await paperService.getPaperById(paperId);
      setPaper(p);
      if (p) {
        const revs = await reviewService.getReviewsByPaper(p.id);
        setReviews(revs);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [paperId]);

  const currentWeighted = calculateWeightedScore({
    originality,
    technicalQuality,
    relevance,
    clarity,
    significance,
  });

  const handleOpenDecisionModal = (decision: PaperStatus) => {
    if (!paper) return;
    setSelectedDecision(decision);

    const defaultNotes = 
      decision === "abstract_accepted"
        ? "Your abstract meets our thematic criteria and rigor standards. You are invited to upload your 10-page blinded full manuscript for double-blind peer review."
        : decision === "accepted"
        ? "The reviewers and editorial board are pleased to accept your full manuscript for presentation and inclusion in the E4S 2027 Conference Proceedings."
        : decision === "revision_required"
        ? "The reviewers have requested revisions to the manuscript. Please address the feedback in your response before submitting a revised version."
        : decision === "abstract_rejected"
        ? "Thank you for your submission. After careful review, your abstract has not been accepted for this edition."
        : "Your manuscript has concluded editorial evaluation.";

    setDecisionNotes(defaultNotes);
    setEmailSubject(`[E4S 2027] Official Editorial Decision: ${paper.paperCode}`);
    setEmailBody(
      `Dear ${paper.primaryAuthorName},\n\nWe have completed the editorial review for your submission:\n\nPaper Code: ${paper.paperCode}\nTitle: "${paper.title}"\nTrack: ${paper.trackId.toUpperCase()}\n\nOfficial Decision: ${decision.replace(/_/g, " ").toUpperCase()}\n\nNotes from Editorial Committee:\n${defaultNotes}\n\nPlease visit the Participant Portal to review full reviewer remarks and download any attachments.\n\nWarm regards,\nE4S 2027 Conference Editorial Secretariat\nNorth Carolina A&T State University`
    );
    setDecisionModalOpen(true);
  };

  const handleConfirmDecision = async () => {
    if (!paper) return;
    setIsIssuingDecision(true);
    try {
      const res = await paperService.issueEditorialDecision(
        paper.id,
        selectedDecision,
        decisionNotes,
        emailBody,
        user?.id || "usr-001",
        user?.fullName || "Dr. Zaid Al-Qadi"
      );
      setPaper(res.paper);
      setFeedbackNotice(`Decision "${selectedDecision}" recorded successfully. Notification dispatched to ${res.recipient}.`);
      setDecisionModalOpen(false);
    } catch (err: any) {
      alert(err?.message || "Failed to issue decision");
    } finally {
      setIsIssuingDecision(false);
    }
  };

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paper) return;
    setIsSubmittingReview(true);
    try {
      let rev = reviews.find((r) => r.reviewerId === (user?.id || "admin-rev"));
      let revId = rev?.id;
      if (!revId) {
        const created = await reviewService.createReviewAssignment(paper.id, user?.id || "admin-rev", {
          name: user?.fullName || "Editorial Evaluator",
          email: user?.email || "editorial@e4s.org",
        });
        revId = created.id;
      }

      await reviewService.submitDoubleBlindReview(revId, {
        scores: {
          originality,
          technicalQuality,
          relevance,
          clarity,
          significance,
        },
        recommendation,
        constructiveCommentsToAuthor: commentsToAuthor,
        confidentialCommentsToChair: confidentialComments,
      });

      setFeedbackNotice("Review rubric submitted and saved successfully.");
      setCommentsToAuthor("");
      setConfidentialComments("");
      await loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleTogglePublishFeedback = async () => {
    if (!paper) return;
    const newState = !paper.feedbackPublished;
    const updated = await paperService.togglePublishFeedback(paper.id, newState);
    setPaper(updated);
    setFeedbackNotice(newState ? "Feedback published to author portal." : "Feedback hidden from author portal.");
  };

  if (isLoading) {
    return <div className="p-12 text-center text-muted-foreground text-sm">Loading submission details...</div>;
  }

  if (!paper) {
    return (
      <div className="p-12 text-center rounded-2xl border border-border bg-card">
        <h2 className="text-base font-bold text-foreground">Submission Not Found</h2>
        <Link href="/admin/papers" className="mt-4 inline-block text-xs text-amber-500 font-semibold hover:underline">
          Back to Submissions
        </Link>
      </div>
    );
  }

  const isAbstractStage = paper.stage === "stage_1_abstract" || paper.status.startsWith("abstract_");
  const isFullPaperStage = paper.stage === "stage_2_full_paper" || paper.status.includes("paper_") || paper.status === "revision_required";

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-6 px-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <Link
            href="/admin/papers"
            className="text-xs text-muted-foreground hover:text-amber-500 flex items-center gap-1 mb-2 font-semibold transition-colors"
          >
            <span>← {isRtl ? "العودة إلى مكتب الأوراق العلمية" : "Back to Submissions Desk"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
              {paper.paperCode}
            </span>
            <span className="text-xs text-muted-foreground uppercase font-bold">
              Track: {paper.trackId.toUpperCase()}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              {paper.stage?.replace(/_/g, " ") || "Stage 1: Abstract"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-foreground mt-1">
            {paper.title}
          </h1>
        </div>

        {/* Publish Feedback Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleTogglePublishFeedback}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              paper.feedbackPublished
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                : "bg-card border-border text-foreground hover:bg-muted"
            }`}
          >
            {paper.feedbackPublished ? "Feedback Published to Author" : "Publish Feedback to Author"}
          </button>
        </div>
      </div>

      {feedbackNotice && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{feedbackNotice}</span>
          </div>
          <button onClick={() => setFeedbackNotice(null)} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Editorial Decision Command Bar */}
      <div className="bg-card border border-amber-500/30 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border mb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
              Editorial Action Desk
            </span>
            <h3 className="text-base font-bold text-foreground">
              Issue Official Editorial Decision
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Current Status: <span className="text-foreground font-mono font-bold uppercase">{paper.status.replace(/_/g, " ")}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stage 1 Actions */}
            {isAbstractStage && (
              <>
                <button
                  onClick={() => handleOpenDecisionModal("abstract_accepted")}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Accept Abstract (Unlock Stage 2)</span>
                </button>
                <button
                  onClick={() => handleOpenDecisionModal("abstract_revision_required")}
                  className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all"
                >
                  <span>Request Abstract Revision</span>
                </button>
                <button
                  onClick={() => handleOpenDecisionModal("abstract_rejected")}
                  className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all"
                >
                  <span>Reject Abstract</span>
                </button>
              </>
            )}

            {/* Stage 2 Actions */}
            {!isAbstractStage && (
              <>
                <button
                  onClick={() => handleOpenDecisionModal("accepted")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Accept Full Paper (Unlock Camera-Ready)</span>
                </button>
                <button
                  onClick={() => handleOpenDecisionModal("accepted_with_minor_revision")}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all"
                >
                  <span>Accept with Minor Rev</span>
                </button>
                <button
                  onClick={() => handleOpenDecisionModal("revision_required")}
                  className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all"
                >
                  <span>Request Major Revision</span>
                </button>
                <button
                  onClick={() => handleOpenDecisionModal("rejected")}
                  className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all"
                >
                  <span>Reject Paper</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Details + Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Abstract & Metadata */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Abstract Text (Stage 1)
            </h3>
            <p className="text-sm text-foreground leading-relaxed bg-muted p-4 rounded-xl border border-border">
              {paper.abstract}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {paper.keywords.map((kw, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg text-xs bg-muted border border-border text-foreground">
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Files & Manuscripts */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Manuscripts & Uploaded Versions
            </h3>
            {(() => {
              const downloadableVersions = paper.versions.filter((v) => isValidFileUrl(v.fileUrl));
              const hasValidCopyright = isValidFileUrl(paper.copyrightFormUrl);

              if (downloadableVersions.length === 0 && !hasValidCopyright) {
                return (
                  <div className="p-4 rounded-xl bg-muted border border-border text-xs text-muted-foreground text-center">
                    No manuscript file uploaded yet. Currently in Stage 1 Abstract phase (text-only abstract).
                  </div>
                );
              }

              return (
                <>
                  {downloadableVersions.map((v) => (
                    <div key={v.versionNumber} className="p-3.5 rounded-xl bg-muted border border-border flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-bold text-foreground block truncate">v{v.versionNumber}: {v.fileName}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(v.uploadedAt).toLocaleString()}
                            {v.fileSize > 0 ? ` • ${(v.fileSize / 1024 / 1024).toFixed(2)} MB` : ""}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          triggerFileDownload(v.fileUrl, v.fileName).catch((err) =>
                            setFeedbackNotice(err?.message || "Failed to download file.")
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-card border border-border hover:bg-muted text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-1 shadow-sm shrink-0 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                  {hasValidCopyright && paper.copyrightFormUrl && (
                    <div className="p-3.5 rounded-xl bg-muted border border-border flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-bold text-foreground block truncate">Signed Copyright Form</span>
                          <span className="text-[10px] text-muted-foreground">Stage 3 Camera-Ready Attachment</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          triggerFileDownload(
                            paper.copyrightFormUrl!,
                            `${paper.paperCode}_Signed_Copyright.pdf`
                          ).catch((err) =>
                            setFeedbackNotice(err?.message || "Failed to download copyright form.")
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-card border border-border hover:bg-muted text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1 shadow-sm shrink-0 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Authors List (Unblinded for Editor) */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Authors & Affiliations (Editorial View)
            </h3>
            <div className="p-3.5 rounded-xl bg-muted border border-border text-xs">
              <span className="text-[10px] font-bold uppercase text-amber-500 block">Primary Author</span>
              <span className="font-bold text-foreground block mt-0.5">{paper.primaryAuthorName} ({paper.primaryAuthorEmail})</span>
              <span className="text-muted-foreground block text-[11px]">{paper.primaryAuthorAffiliation}</span>
            </div>
            {paper.coAuthors.map((coa, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-muted border border-border text-xs">
                <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 block">Co-Author</span>
                <span className="font-bold text-foreground block mt-0.5">{coa.name} ({coa.email})</span>
                <span className="text-muted-foreground block text-[11px]">{coa.affiliation} • {coa.country}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: 5-Criteria Rubric Evaluation Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-sm font-bold text-foreground">5-Criteria Rubric Scoring</h3>
                <span className="text-xs text-muted-foreground">Double-Blind Peer Review Metric</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-muted-foreground block">Weighted Score</span>
                <span className="text-xl font-bold font-mono text-amber-500">{currentWeighted}%</span>
              </div>
            </div>

            <form onSubmit={handleSubmitEvaluation} className="space-y-4 text-xs">
              {/* Criterion 1: Originality */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-foreground">1. Originality & Novelty (20%)</label>
                  <span className="font-bold text-amber-500">{originality} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={originality}
                  onChange={(e) => setOriginality(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Criterion 2: Technical Quality */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-foreground">2. Technical Quality & Rigor (25%)</label>
                  <span className="font-bold text-amber-500">{technicalQuality} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={technicalQuality}
                  onChange={(e) => setTechnicalQuality(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Criterion 3: Relevance */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-foreground">3. Relevance to Track Scope (20%)</label>
                  <span className="font-bold text-amber-500">{relevance} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={relevance}
                  onChange={(e) => setRelevance(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Criterion 4: Clarity */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-foreground">4. Clarity & Presentation (15%)</label>
                  <span className="font-bold text-amber-500">{clarity} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={clarity}
                  onChange={(e) => setClarity(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Criterion 5: Significance */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-foreground">5. Significance & Impact (20%)</label>
                  <span className="font-bold text-amber-500">{significance} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={significance}
                  onChange={(e) => setSignificance(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Recommendation */}
              <div className="pt-2">
                <label className="font-semibold text-foreground block mb-1">Reviewer Recommendation</label>
                <select
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value as ReviewRecommendation)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                >
                  <option value="accept">Accept</option>
                  <option value="minor_revision">Minor Revision</option>
                  <option value="major_revision">Major Revision</option>
                  <option value="reject">Reject</option>
                </select>
              </div>

              {/* Constructive Comments */}
              <div>
                <label className="font-semibold text-foreground block mb-1">Constructive Comments to Author</label>
                <textarea
                  rows={4}
                  value={commentsToAuthor}
                  onChange={(e) => setCommentsToAuthor(e.target.value)}
                  placeholder="Provide objective, structured feedback on strengths and areas for improvement..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500 text-xs"
                  required
                />
              </div>

              {/* Confidential Comments */}
              <div>
                <label className="font-semibold text-foreground block mb-1">Confidential Notes to Track Chair</label>
                <textarea
                  rows={2}
                  value={confidentialComments}
                  onChange={(e) => setConfidentialComments(e.target.value)}
                  placeholder="Private comments visible only to the editorial committee..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSubmittingReview ? "Submitting Evaluation..." : "Save Review Assessment"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Decision Email Modal */}
      {decisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Editorial Decision & Dispatch
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Issue Decision: {selectedDecision.replace(/_/g, " ").toUpperCase()}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Confirm the editorial notes and email communication sent to the author.
                </p>
              </div>
              <button onClick={() => setDecisionModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">Editorial Action Note (Logged to Audit Trail)</label>
                <textarea
                  rows={2}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Email Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Email Body (Variables Interpolated)</label>
                <textarea
                  rows={7}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono text-xs leading-relaxed focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-foreground">
                <p className="font-semibold text-amber-600 dark:text-amber-400">Automatic Workflow Trigger:</p>
                <p className="mt-0.5 text-muted-foreground text-[11px]">
                  {selectedDecision === "abstract_accepted"
                    ? "Accepting the abstract will automatically unlock Stage 2 in the author's portal, enabling Blinded Full Paper PDF upload."
                    : selectedDecision === "accepted"
                    ? "Accepting the paper will automatically unlock Stage 3 in the author's portal, enabling Camera-Ready and Copyright upload."
                    : "The author will receive an email and in-app alert with the instructions above."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDecisionModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecision}
                disabled={isIssuingDecision}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50 flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{isIssuingDecision ? "Dispatching..." : "Confirm & Send Decision Email"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
