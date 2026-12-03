"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { reviewService } from "@/services/reviewService";
import { storageService } from "@/services/storageService";
import { fileToDataUrl, isValidFileUrl, triggerFileDownload } from "@/lib/downloadFile";
import { Paper, PaperStatus } from "@/types/paper";
import { Review, ReviewRecommendation } from "@/types/review";
import { calculateWeightedScore } from "@/contracts/submissions";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Upload,
  MessageSquare,
  Send,
  Download,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Star,
  Users,
  Lock,
  Unlock,
  FileCheck,
  Award,
  AlertTriangle,
  Save,
  EyeOff,
} from "lucide-react";

export default function PaperDetailPage() {
  const { isRtl, t } = useI18n();
  const { user, role } = useAuth();
  const params = useParams();
  const router = useRouter();
  const paperId = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Reviewer 5-Criteria Rubric Evaluation State
  const [originality, setOriginality] = useState(4);
  const [technicalQuality, setTechnicalQuality] = useState(4);
  const [relevance, setRelevance] = useState(5);
  const [clarity, setClarity] = useState(4);
  const [significance, setSignificance] = useState(4);
  const [recommendation, setRecommendation] = useState<ReviewRecommendation>("accept");
  const [commentsToAuthor, setCommentsToAuthor] = useState("");
  const [confidentialComments, setConfidentialComments] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [existingReviewerAssessment, setExistingReviewerAssessment] = useState<Review | null>(null);

  // Message thread state
  const [messageInput, setMessageInput] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  // Stage 2 Full Paper Upload Modal
  const [stage2Open, setStage2Open] = useState(false);
  const [blindedFile, setBlindedFile] = useState<File | null>(null);
  const [uploadingStage2, setUploadingStage2] = useState(false);
  const [stage2Error, setStage2Error] = useState<string | null>(null);

  // Stage 3 Camera-Ready Modal
  const [cameraReadyOpen, setCameraReadyOpen] = useState(false);
  const [cameraReadyFile, setCameraReadyFile] = useState<File | null>(null);
  const [copyrightFile, setCopyrightFile] = useState<File | null>(null);
  const [rebuttalNotes, setRebuttalNotes] = useState("");
  const [uploadingStage3, setUploadingStage3] = useState(false);

  const loadData = async () => {
    try {
      const p = await paperService.getPaperById(paperId);
      setPaper(p);

      if (p) {
        const revs = await reviewService.getReviewsByPaper(p.id);
        setReviews(revs);
        if (user) {
          const mine = revs.find((r) => r.reviewerId === user.id);
          if (mine) {
            setExistingReviewerAssessment(mine);
            if (mine.isCompleted) {
              setOriginality(mine.scores.originality || 4);
              setTechnicalQuality(mine.scores.technicalQuality || mine.scores.methodology || 4);
              setRelevance(mine.scores.relevance || 4);
              setClarity(mine.scores.clarity || 4);
              setSignificance(mine.scores.significance || mine.scores.overallScore || 4);
              setRecommendation(mine.recommendation || "accept");
              setCommentsToAuthor(mine.commentsToAuthor || "");
              setConfidentialComments(mine.confidentialCommentsToChair || "");
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [paperId, user?.id]);

  const currentWeightedScore = calculateWeightedScore({
    originality,
    technicalQuality,
    relevance,
    clarity,
    significance,
  });

  const handleSubmitReviewerEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paper || !user) return;
    setIsSubmittingReview(true);
    setReviewNotice(null);
    setReviewError(null);
    const wasUpdate = Boolean(existingReviewerAssessment?.isCompleted);
    try {
      let revId = existingReviewerAssessment?.id;
      if (!revId) {
        const created = await reviewService.createReviewAssignment(paper.id, user.id, {
          name: user.fullName || "Peer Reviewer",
          email: user.email || "",
          affiliation: user.institution || "",
        });
        revId = created.id;
      }

      const saved = await reviewService.submitDoubleBlindReview(revId, {
        scores: {
          originality,
          technicalQuality,
          relevance,
          clarity,
          significance,
        },
        recommendation,
        constructiveCommentsToAuthor: commentsToAuthor.trim(),
        confidentialCommentsToChair: confidentialComments.trim(),
      });

      setExistingReviewerAssessment(saved);
      const recLabel = recommendation.replace(/_/g, " ").toUpperCase();
      setReviewNotice(
        wasUpdate
          ? `Peer review updated successfully — Saved recommendation: ${recLabel} (${saved.weightedScore ?? currentWeightedScore}%). The editorial committee will review your recommendation before issuing the final decision.`
          : `Peer review submitted successfully — Saved recommendation: ${recLabel} (${saved.weightedScore ?? currentWeightedScore}%). The editorial committee will review your recommendation before issuing the final decision.`
      );
      await loadData();
    } catch (err: any) {
      const msg = err?.message || "Failed to submit peer review evaluation.";
      setReviewError(msg);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !paper || !user) return;
    setSendingMsg(true);
    try {
      const updated = await paperService.sendMessage(
        paper.id,
        user.id,
        user.fullName || "Author",
        "author",
        messageInput
      );
      setPaper(updated);
      setMessageInput("");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleUploadFullPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blindedFile || !paper || !user) return;
    setStage2Error(null);

    // Metadata validation: verify filename doesn't contain author name
    const authorLastName = (user.fullName || "").split(" ").pop()?.toLowerCase();
    if (authorLastName && authorLastName.length > 3 && blindedFile.name.toLowerCase().includes(authorLastName)) {
      setStage2Error(
        isRtl
          ? "تحذير أمان: يحتوي اسم الملف على اسم المؤلف. الرجاء إزالة أي أسماء أو إشارات تدل على الهوية لضمان التحكيم المقنّع (Double-Blind)."
          : "Double-Blind Violation: The file name appears to contain your name. Please remove identifying details from the filename."
      );
      return;
    }

    setUploadingStage2(true);
    try {
      let uploadedUrl = "";
      try {
        const uploadRes = await storageService.uploadFile(blindedFile, `papers/${paper.id}`, {
          maxSizeMb: 25,
          allowedTypes: [
            ".pdf",
            ".doc",
            ".docx",
            ".zip",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/zip",
            "application/octet-stream",
          ],
          asAttachment: true,
        });
        uploadedUrl = uploadRes.fileUrl;
      } catch (storageErr: any) {
        if (blindedFile.size <= 700 * 1024) {
          uploadedUrl = await fileToDataUrl(blindedFile);
        } else {
          throw new Error(
            storageErr?.message ||
              "Failed to upload manuscript file to cloud storage. Please try again."
          );
        }
      }

      const updated = await paperService.submitFullPaper(paper.id, user.id, {
        name: blindedFile.name,
        size: blindedFile.size,
        url: uploadedUrl,
      });
      setPaper(updated);
      setStage2Open(false);
      setBlindedFile(null);
    } catch (err: any) {
      setStage2Error(err.message || "Failed to upload full paper.");
    } finally {
      setUploadingStage2(false);
    }
  };

  const handleUploadCameraReady = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cameraReadyFile || !copyrightFile || !paper || !user) return;
    setUploadingStage3(true);
    try {
      const uploadPaperFile = async (file: File): Promise<string> => {
        try {
          const uploadRes = await storageService.uploadFile(file, `papers/${paper.id}`, {
            maxSizeMb: 25,
            allowedTypes: [
              ".pdf",
              ".doc",
              ".docx",
              ".zip",
              "application/pdf",
              "application/msword",
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
              "application/zip",
              "application/octet-stream",
            ],
            asAttachment: true,
          });
          return uploadRes.fileUrl;
        } catch (storageErr: any) {
          if (file.size <= 700 * 1024) {
            return await fileToDataUrl(file);
          }
          throw new Error(
            storageErr?.message || `Failed to upload "${file.name}". Please try again.`
          );
        }
      };

      const [cameraReadyUrl, copyrightUrl] = await Promise.all([
        uploadPaperFile(cameraReadyFile),
        uploadPaperFile(copyrightFile),
      ]);

      const updated = await paperService.submitCameraReady(
        paper.id,
        user.id,
        {
          name: cameraReadyFile.name,
          size: cameraReadyFile.size,
          url: cameraReadyUrl,
        },
        {
          name: copyrightFile.name,
          size: copyrightFile.size,
          url: copyrightUrl,
        },
        rebuttalNotes
      );
      setPaper(updated);
      setCameraReadyOpen(false);
      setCameraReadyFile(null);
      setCopyrightFile(null);
    } catch (err: any) {
      alert(err.message || "Failed to upload camera-ready files.");
    } finally {
      setUploadingStage3(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        {t("ui.loading")}
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="p-12 text-center rounded-2xl border border-slate-800 bg-[#141c2e]">
        <h2 className="text-base font-bold text-white">
          {isRtl ? "لم يتم العثور على الورقة البحثية" : "Submission Not Found"}
        </h2>
        <Link href="/portal/submissions" className="mt-4 inline-block text-xs text-lime-400 hover:underline font-semibold">
          {isRtl ? "← العودة إلى قائمة الأوراق" : "← Back to My Submissions"}
        </Link>
      </div>
    );
  }

  // Determine if current user is acting as an assigned Peer Reviewer (Double-Blind mode)
  const activeRole = (role || user?.role || "author") as string;
  const userRolesList = (user as { roles?: string[] } | null)?.roles || [];
  const hasReviewerRole = activeRole === "reviewer" || userRolesList.includes("reviewer");
  const isAssignedReviewer = Boolean(
    user &&
      hasReviewerRole &&
      paper.primaryAuthorId !== user.id &&
      (paper.assignedReviewerIds?.includes(user.id) || activeRole === "reviewer")
  );

  // Determine stage unlock states using status, stage, history, and uploaded files
  const historyStatuses = (paper.statusHistory || []).map(
    (h) => ((h as { status?: string; toStatus?: string }).status || h.toStatus || "")
  );
  const hasUploadedFiles = (paper.versions?.length || 0) > 0;

  const isCameraReadySubmitted =
    paper.status === "camera_ready_submitted" ||
    paper.status === "camera_ready_approved" ||
    paper.status === "scheduled" ||
    Boolean(paper.copyrightFormUrl) ||
    (paper.stage === "stage_3_camera_ready" && (paper.versions?.length || 0) >= 2);

  const isPaperAccepted =
    isCameraReadySubmitted ||
    paper.stage === "stage_3_camera_ready" ||
    paper.status === "accepted" ||
    paper.status === "accepted_with_minor_revision" ||
    historyStatuses.includes("accepted") ||
    historyStatuses.includes("accepted_with_minor_revision");

  const isFullPaperSubmitted =
    isPaperAccepted ||
    paper.stage === "stage_2_full_paper" ||
    paper.status === "full_paper_submitted" ||
    paper.status === "paper_under_review" ||
    paper.status === "under_review" ||
    paper.status === "revision_required" ||
    hasUploadedFiles;

  const isAbstractAccepted =
    isFullPaperSubmitted ||
    paper.status === "abstract_accepted" ||
    paper.status === "full_paper_pending" ||
    historyStatuses.includes("abstract_accepted");

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-6 px-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <Link
            href="/portal/submissions"
            className="text-xs text-slate-400 hover:text-lime-400 flex items-center gap-1 mb-2 font-semibold"
          >
            <span>{isRtl ? "← العودة إلى قائمة الأوراق" : "← Back to Submissions"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-lime-400/10 text-lime-400 border border-lime-400/30">
              {paper.paperCode}
            </span>
            <span className="text-xs text-slate-400 uppercase font-bold">
              Track: {paper.trackId.toUpperCase()}
            </span>
            {paper.topic && (
              <span className="text-xs text-slate-400">
                • {paper.topic}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">
            {paper.title}
          </h1>
        </div>

        {/* Dynamic Action Buttons (Author Only — hidden in Reviewer mode) */}
        <div className="flex items-center gap-2 shrink-0">
          {!isAssignedReviewer && isAbstractAccepted && !isFullPaperSubmitted && (
            <button
              onClick={() => setStage2Open(true)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-lime-400 hover:bg-lime-300 text-slate-950 transition-all flex items-center gap-2 shadow-lg shadow-lime-400/20"
            >
              <Upload className="w-4 h-4" />
              <span>{isRtl ? "رفع الورقة الكاملة المقنّعة" : "Upload Blinded Full Paper"}</span>
            </button>
          )}

          {!isAssignedReviewer && isPaperAccepted && !isCameraReadySubmitted && (
            <button
              onClick={() => setCameraReadyOpen(true)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition-all flex items-center gap-2 shadow-lg shadow-emerald-400/20"
            >
              <Award className="w-4 h-4" />
              <span>{isRtl ? "رفع النسخة النهائية وحقوق النشر" : "Submit Camera-Ready"}</span>
            </button>
          )}

          {isAssignedReviewer && (
            <span className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5" />
              <span>Double-Blind Reviewer Mode</span>
            </span>
          )}
        </div>
      </div>

      {/* 3-Stage Progress Pipeline */}
      <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
          <Clock className="w-4 h-4 text-lime-400" />
          <span>{isRtl ? "مسار التقديم والتحكيم على مرحلتين" : "Two-Stage Submission & Review Pipeline"}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Stage 1: Abstract */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              isAbstractAccepted
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                : "bg-lime-500/10 border-lime-400/40 text-lime-400 shadow-lg shadow-lime-500/5"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                {isRtl ? "المرحلة الأولى" : "Stage 1"}
              </span>
              {isAbstractAccepted ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-lime-400/20 text-lime-300">
                  Active
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-white mb-1">
              {isRtl ? "تقديم وتحكيم الملخص" : "Abstract Screening"}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAbstractAccepted
                ? (isRtl ? "تم قبول الملخص بنجاح من قبل هيئة التحرير." : "Abstract formally accepted by Track Chair.")
                : (isRtl ? "الملخص قيد التدقيق والمراجعة من قبل لجنة المؤتمر." : "Abstract currently under editorial screening.")}
            </p>
          </div>

          {/* Stage 2: Full Paper */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              isFullPaperSubmitted
                ? isPaperAccepted
                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                  : "bg-lime-500/10 border-lime-400/40 text-lime-400 shadow-lg shadow-lime-500/5"
                : isAbstractAccepted
                ? "bg-blue-500/10 border-blue-400/40 text-blue-300 animate-pulse"
                : "bg-[#0b0f19] border-slate-800 text-slate-500"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                {isRtl ? "المرحلة الثانية" : "Stage 2"}
              </span>
              {isFullPaperSubmitted ? (
                isPaperAccepted ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-lime-400" />
              ) : isAbstractAccepted ? (
                <Unlock className="w-4 h-4 text-blue-400" />
              ) : (
                <Lock className="w-4 h-4 text-slate-600" />
              )}
            </div>
            <h4 className={`text-sm font-bold mb-1 ${isAbstractAccepted ? "text-white" : "text-slate-500"}`}>
              {isRtl ? "الورقة الكاملة المقنّعة" : "Double-Blind Full Paper"}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {!isAbstractAccepted
                ? (isRtl ? "مغلقة — تُفتح تلقائياً فور قبول الملخص." : "Locked — Unlocks automatically upon abstract acceptance.")
                : isFullPaperSubmitted
                ? (isRtl ? "تم تقديم المخطوطة المقنّعة وهي قيد التحكيم المقنع المزدوج." : "Blinded manuscript submitted & undergoing peer review.")
                : (isRtl ? "مفتوحة الآن! يرجى رفع ملف الـ PDF المقنّع حتى 10 صفحات." : "Unlocked! Please upload your 10-page blinded manuscript PDF.")}
            </p>
          </div>

          {/* Stage 3: Camera Ready */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              isCameraReadySubmitted
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                : isPaperAccepted
                ? "bg-amber-500/10 border-amber-400/40 text-amber-300"
                : "bg-[#0b0f19] border-slate-800 text-slate-500"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                {isRtl ? "المرحلة الثالثة" : "Stage 3"}
              </span>
              {isCameraReadySubmitted ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : isPaperAccepted ? (
                <Unlock className="w-4 h-4 text-amber-400" />
              ) : (
                <Lock className="w-4 h-4 text-slate-600" />
              )}
            </div>
            <h4 className={`text-sm font-bold mb-1 ${isPaperAccepted || isCameraReadySubmitted ? "text-white" : "text-slate-500"}`}>
              {isRtl ? "النسخة النهائية للنشر" : "Camera-Ready & Copyright"}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isCameraReadySubmitted
                ? (isRtl ? "تم تسليم النسخة النهائية ونموذج حقوق النشر بنجاح." : "Camera-ready manuscript and signed copyright form submitted.")
                : !isPaperAccepted
                ? (isRtl ? "مغلقة — تُفتح فور القبول النهائي للورقة." : "Locked — Unlocks upon formal manuscript acceptance.")
                : (isRtl ? "مفتوحة! يرجى رفع النسخة النهائية ونموذج التنازل عن حقوق النشر." : "Unlocked! Upload final unblinded PDF and signed copyright form.")}
            </p>
          </div>
        </div>
      </div>

      {/* Abstract & Authors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Metadata & Abstract */}
        <div className="lg:col-span-8 bg-[#141c2e] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {isRtl ? "الملخص التنفيذي (Abstract)" : "Executive Abstract"}
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed bg-[#0b0f19] p-4 rounded-xl border border-slate-800">
              {paper.abstract}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {isRtl ? "الكلمات المفتاحية" : "Keywords"}
            </h3>
            <div className="flex flex-wrap gap-2">
              {paper.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-[#0b0f19] border border-slate-700 text-slate-300"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Uploaded Versions & Blinded Paper */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              {isRtl ? "الملفات المرفوعة والمخطوطات" : "Uploaded Manuscripts & Files"}
            </h3>
            {paper.versions.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs text-slate-400 text-center">
                {isRtl
                  ? "لا يوجد ملفات PDF مرفوعة بعد. التقديم الحالي في مرحلة الملخص."
                  : "No PDF files uploaded yet. Currently in Stage 1 Abstract phase."}
              </div>
            ) : (
              <div className="space-y-2">
                {paper.versions.map((ver) => (
                  <div
                    key={ver.versionNumber}
                    className="p-3.5 rounded-xl border border-slate-800 bg-[#0b0f19] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-lime-400" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            v{ver.versionNumber}: {ver.fileName}
                          </span>
                          {ver.isBlinded && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              Blinded
                            </span>
                          )}
                        </div>
                        <span className="block text-[10px] text-slate-500 mt-0.5">
                          {new Date(ver.uploadedAt).toLocaleString()} • {(ver.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    </div>

                    {isValidFileUrl(ver.fileUrl) ? (
                      <button
                        type="button"
                        onClick={() => triggerFileDownload(ver.fileUrl, ver.fileName).catch((e) => alert(e.message))}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-lime-400 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isRtl ? "تحميل" : "Download"}</span>
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800/60 text-slate-500 text-[11px] font-medium">
                        No file attached
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Authors & Integrity Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-lime-400" />
              <span>{isRtl ? "المؤلفون والباحثون" : "Authors List"}</span>
            </h3>

            <div className="space-y-3 text-xs">
              {isAssignedReviewer ? (
                <div className="p-4 rounded-xl bg-[#0b0f19] border border-purple-500/30 text-center space-y-1.5">
                  <EyeOff className="w-5 h-5 text-purple-400 mx-auto" />
                  <span className="font-bold text-purple-300 block">
                    Author Identity Redacted
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    Hidden under Double-Blind Peer Review policy to guarantee objective evaluation.
                  </span>
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-[#0b0f19] border border-slate-800">
                    <span className="text-[10px] font-bold uppercase text-lime-400 block">Primary Author</span>
                    <span className="font-bold text-white block mt-0.5">{paper.primaryAuthorName}</span>
                    <span className="text-slate-400 block text-[11px]">{paper.primaryAuthorAffiliation}</span>
                  </div>

                  {paper.coAuthors.map((coa, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[#0b0f19] border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-emerald-400 block">Co-Author</span>
                      <span className="font-bold text-white block mt-0.5">{coa.name}</span>
                      <span className="text-slate-400 block text-[11px]">{coa.affiliation} • {coa.country}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Double-Blind Protection Status */}
          <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 text-xs space-y-2">
            <h3 className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isRtl ? "حماية التحكيم المقنّع المزدوج" : "Double-Blind Shield"}</span>
            </h3>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              {isRtl
                ? "يتم حجب هويات وأسماء المؤسسات تماماً عن المحكمين لضمان أقصى درجات النزاهة والموضوعية العلمية."
                : "Author identities and affiliations are strictly redacted from peer reviewers during the entire evaluation cycle."}
            </p>
          </div>
        </div>
      </div>

      {/* REVIEWER EVALUATION WORKSPACE (Shown ONLY to Assigned Peer Reviewers) */}
      {isAssignedReviewer && (
        <div className="bg-[#141c2e] border border-lime-400/30 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-lime-400/15 text-lime-400 border border-lime-400/30">
                  Peer Reviewer Evaluation Form
                </span>
                {existingReviewerAssessment?.isCompleted && (
                  <>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Submitted
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        existingReviewerAssessment.recommendation === "reject"
                          ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                          : existingReviewerAssessment.recommendation === "accept"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      Saved: {existingReviewerAssessment.recommendation.replace(/_/g, " ")}
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-bold text-white">
                5-Criteria Double-Blind Rubric Assessment
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Score each criterion from 1 (Poor) to 5 (Excellent) and provide constructive feedback for the author and editorial committee.
              </p>
            </div>
            <div className="text-left sm:text-right bg-[#0b0f19] px-4 py-2.5 rounded-xl border border-slate-800 shrink-0">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Weighted Score</span>
              <span className="text-2xl font-black font-mono text-lime-400">{currentWeightedScore}%</span>
            </div>
          </div>

          {reviewNotice && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{reviewNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReviewerEvaluation} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800">
                <div className="flex justify-between mb-2">
                  <label className="font-semibold text-white">1. Originality &amp; Novelty (20%)</label>
                  <span className="font-bold font-mono text-lime-400">{originality} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={originality}
                  onChange={(e) => setOriginality(Number(e.target.value))}
                  className="w-full accent-lime-400"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800">
                <div className="flex justify-between mb-2">
                  <label className="font-semibold text-white">2. Technical Quality &amp; Rigor (25%)</label>
                  <span className="font-bold font-mono text-lime-400">{technicalQuality} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={technicalQuality}
                  onChange={(e) => setTechnicalQuality(Number(e.target.value))}
                  className="w-full accent-lime-400"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800">
                <div className="flex justify-between mb-2">
                  <label className="font-semibold text-white">3. Relevance to Track Scope (20%)</label>
                  <span className="font-bold font-mono text-lime-400">{relevance} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={relevance}
                  onChange={(e) => setRelevance(Number(e.target.value))}
                  className="w-full accent-lime-400"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800">
                <div className="flex justify-between mb-2">
                  <label className="font-semibold text-white">4. Clarity &amp; Presentation (15%)</label>
                  <span className="font-bold font-mono text-lime-400">{clarity} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={clarity}
                  onChange={(e) => setClarity(Number(e.target.value))}
                  className="w-full accent-lime-400"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 md:col-span-2">
                <div className="flex justify-between mb-2">
                  <label className="font-semibold text-white">5. Significance &amp; Impact (20%)</label>
                  <span className="font-bold font-mono text-lime-400">{significance} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={significance}
                  onChange={(e) => setSignificance(Number(e.target.value))}
                  className="w-full accent-lime-400"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-white block mb-1.5">
                Final Recommendation <span className="text-lime-400">*</span>
              </label>
              <select
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value as ReviewRecommendation)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white focus:outline-none focus:border-lime-400"
              >
                <option value="accept">Accept</option>
                <option value="minor_revision">Accept with Minor Revision</option>
                <option value="major_revision">Major Revision Required</option>
                <option value="reject">Reject</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-white block mb-1.5">
                Constructive Comments to Author <span className="text-lime-400">*</span>
              </label>
              <textarea
                rows={5}
                value={commentsToAuthor}
                onChange={(e) => setCommentsToAuthor(e.target.value)}
                placeholder="Provide objective, structured feedback on the paper's strengths, methodology, and areas for improvement..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-lime-400 leading-relaxed"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-white block mb-1.5">
                Confidential Notes to Track Chair / Admin (Optional — Hidden from Author)
              </label>
              <textarea
                rows={3}
                value={confidentialComments}
                onChange={(e) => setConfidentialComments(e.target.value)}
                placeholder="Private remarks visible only to the conference editorial committee..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-lime-400 leading-relaxed"
              />
            </div>

            {reviewError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{reviewError}</span>
              </div>
            )}

            {reviewNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{reviewNotice}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs shadow-lg shadow-lime-400/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>
                  {isSubmittingReview
                    ? "Saving Review..."
                    : existingReviewerAssessment?.isCompleted
                    ? "Update Peer Review Assessment"
                    : "Submit Peer Review Assessment"}
                </span>
              </button>
              {existingReviewerAssessment?.submittedAt && (
                <span className="text-[11px] text-slate-400">
                  Last saved: {new Date(existingReviewerAssessment.submittedAt).toLocaleString()}
                </span>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Reviewer Reports Section (Author View) */}
      {!isAssignedReviewer && (
      <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <span>{isRtl ? "تقارير وملاحظات هيئة التحكيم العلمي" : "Peer Review Reports & Evaluation Rubric"}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isRtl ? "الملاحظات البناءة وتقييم المعايير الخمسة" : "Constructive feedback and 5-criteria rubric scores"}
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              paper.feedbackPublished
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {paper.feedbackPublished ? (isRtl ? "تم النشر للمؤلف" : "Published to Author") : (isRtl ? "قيد المراجعة" : "In Review")}
          </span>
        </div>

        {!paper.feedbackPublished ? (
          <div className="p-8 text-center rounded-xl bg-[#0b0f19] border border-slate-800 text-xs text-slate-400">
            <Clock className="w-8 h-8 text-slate-500 mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-white">
              {isRtl ? "تقارير التحكيم قيد الصياغة والاعتماد" : "Peer Review Reports Pending Editorial Release"}
            </p>
            <p className="mt-1 max-w-md mx-auto text-slate-400">
              {isRtl
                ? "يقوم رئيس المسار بمراجعة تقييمات المحكمين. ستصلكم رسالة إشعار فور اعتماد ونشر التقارير."
                : "The Track Chair is synthesizing reviewer assessments. You will be notified immediately once official decision feedback is released."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((rev, idx) => (
              <div key={rev.id} className="p-6 rounded-xl border border-slate-800 bg-[#0b0f19] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-white font-mono">
                    Reviewer Assessment #{idx + 1} (Double-Blind Anonymized)
                  </span>
                  <div className="flex items-center gap-2">
                    {rev.weightedScore !== undefined && (
                      <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-lime-400/10 text-lime-400 border border-lime-400/20">
                        Score: {rev.weightedScore}%
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-slate-800 text-slate-200 border border-slate-700">
                      Recommendation: {rev.recommendation.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {/* 5-Criteria Rubric Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-lg bg-[#141c2e] border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Originality (20%)</span>
                    <span className="font-bold text-white">{rev.scores.originality} / 5</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#141c2e] border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Technical Quality (25%)</span>
                    <span className="font-bold text-white">{rev.scores.technicalQuality || rev.scores.methodology || 3} / 5</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#141c2e] border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Relevance (20%)</span>
                    <span className="font-bold text-white">{rev.scores.relevance} / 5</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#141c2e] border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Clarity (15%)</span>
                    <span className="font-bold text-white">{rev.scores.clarity} / 5</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#141c2e] border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Significance (20%)</span>
                    <span className="font-bold text-white">{rev.scores.significance || rev.scores.overallScore || 3} / 5</span>
                  </div>
                </div>

                {/* Constructive Comments */}
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    {isRtl ? "الملاحظات البناءة للمؤلف:" : "Constructive Comments to Author:"}
                  </span>
                  <div className="p-3.5 rounded-lg bg-[#141c2e] border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {rev.commentsToAuthor || "No specific comments provided."}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Stage 2 Modal: Upload Blinded Full Paper */}
      {stage2Open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141c2e] border border-slate-700 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-lime-400/10 text-lime-400 border border-lime-400/30 uppercase">
                  Stage 2: Full Paper
                </span>
                <span className="text-xs text-slate-400">{paper.paperCode}</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                {isRtl ? "رفع الورقة الكاملة المقنّعة" : "Upload Blinded Full Paper"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isRtl
                  ? "يجب أن تكون الورقة بصيغة PDF بحد أقصى 10 صفحات وبدون ذكر أسماء المؤلفين أو انتماءاتهم داخل البحث."
                  : "PDF format, maximum 10 pages. Must be completely anonymized (no author names, institutions, or self-citations)."}
              </p>
            </div>

            {stage2Error && (
              <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{stage2Error}</span>
              </div>
            )}

            <form onSubmit={handleUploadFullPaper} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isRtl ? "ملف الورقة المقنّعة (PDF حتى 10 صفحات)" : "Blinded Manuscript PDF (Max 10 Pages)"} <span className="text-lime-400">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setBlindedFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-lime-400 file:text-slate-950 hover:file:bg-lime-300 cursor-pointer bg-[#0b0f19] p-2 rounded-xl border border-slate-700"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs text-blue-300">
                <p className="font-semibold">{isRtl ? "تذكير بالتحكيم المقنّع:" : "Double-Blind Check:"}</p>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-300 text-[11px]">
                  <li>{isRtl ? "لا تضع أسماء المؤلفين تحت العنوان" : "Do not list author names or affiliations"}</li>
                  <li>{isRtl ? "احذف أي شكر وتقدير لمشاريع معلنة" : "Omit acknowledgments of funding/grants"}</li>
                  <li>{isRtl ? "تأكد من عدم وجود اسمك في خصائص الـ PDF" : "Ensure file properties do not contain metadata"}</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStage2Open(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition-colors"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={uploadingStage2 || !blindedFile}
                  className="px-6 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-lime-400/20 disabled:opacity-50"
                >
                  {uploadingStage2 ? (isRtl ? "جاري الرفع..." : "Uploading...") : (isRtl ? "تأكيد الرفع" : "Upload Manuscript")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stage 3 Modal: Camera-Ready Submission */}
      {cameraReadyOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141c2e] border border-slate-700 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-400/10 text-emerald-400 border border-emerald-400/30 uppercase">
                  Stage 3: Camera-Ready
                </span>
                <span className="text-xs text-slate-400">{paper.paperCode}</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                {isRtl ? "تقديم النسخة النهائية ونموذج حقوق النشر" : "Submit Camera-Ready & Copyright"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isRtl
                  ? "تهانينا! يرجى رفع النسخة النهائية غير المقنّعة (متضمنة أسماء المؤلفين) ونموذج حقوق النشر الموقع."
                  : "Congratulations on acceptance! Upload the unblinded camera-ready PDF and the signed copyright form."}
              </p>
            </div>

            <form onSubmit={handleUploadCameraReady} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isRtl ? "النسخة النهائية الكاملة غير المقنّعة (PDF)" : "Final Unblinded Manuscript (PDF)"} <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setCameraReadyFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-400 file:text-slate-950 hover:file:bg-emerald-300 cursor-pointer bg-[#0b0f19] p-2 rounded-xl border border-slate-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isRtl ? "نموذج حقوق النشر الموقّع (PDF)" : "Signed Copyright Form (PDF)"} <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setCopyrightFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-400 file:text-slate-950 hover:file:bg-emerald-300 cursor-pointer bg-[#0b0f19] p-2 rounded-xl border border-slate-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {isRtl ? "رد المؤلف على ملاحظات المحكمين (اختياري)" : "Author Rebuttal / Response to Reviewers"}
                </label>
                <textarea
                  rows={3}
                  value={rebuttalNotes}
                  onChange={(e) => setRebuttalNotes(e.target.value)}
                  placeholder={isRtl ? "لخص التعديلات التي قمت بإجرائها بناءً على ملاحظات التحكيم..." : "Summarize changes made addressing reviewer suggestions..."}
                  className="w-full px-3 py-2 rounded-xl bg-[#0b0f19] border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCameraReadyOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition-colors"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={uploadingStage3 || !cameraReadyFile || !copyrightFile}
                  className="px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-emerald-400/20 disabled:opacity-50"
                >
                  {uploadingStage3 ? (isRtl ? "جاري الحفظ..." : "Submitting...") : (isRtl ? "تأكيد التقديم النهائي" : "Submit Camera-Ready")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
