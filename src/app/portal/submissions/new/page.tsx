"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { storageService } from "@/services/storageService";
import { TrackId, PaperType, Paper } from "@/types/paper";
import { CONFERENCE_TRACKS } from "@/config/site";
import {
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  ShieldCheck,
  Lock,
  Clock,
  BookOpen,
  Video,
  Upload,
} from "lucide-react";

const TRACK_NUM_MAP: Record<string, string> = {
  energy: "T1",
  engineering: "T2",
  environment: "T3",
  sustainability: "T4",
};

export default function NewAbstractSubmissionPage() {
  const { isRtl, t } = useI18n();
  const { user, role, isLoading } = useAuth();
  const router = useRouter();
  const activeRole = (role || user?.role || "author") as string;
  const isInnovationRole =
    activeRole === "student_competitor" || activeRole === "startup_participant";

  // Existing submission check (One submission allowed)
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [existingSubmission, setExistingSubmission] = useState<Paper | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>([
    "Sustainability",
    "Energy Transition",
    "Smart Grid",
  ]);
  const [trackId, setTrackId] = useState<TrackId>("energy");
  const [paperType, setPaperType] = useState<PaperType>("research");
  const [pitchVideoUrl, setPitchVideoUrl] = useState("");
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [topic, setTopic] = useState<string>("Renewable Energy Technologies");
  const [coAuthors, setCoAuthors] = useState<
    Array<{ name: string; email: string; affiliation: string; country: string; isCorresponding: boolean }>
  >([]);

  // Declarations
  const [declarations, setDeclarations] = useState({
    originalWork: true,
    ethicsCompliance: true,
    noConflictsOfInterest: true,
    agreedToPublicationTerms: true,
  });

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPaper, setSubmittedPaper] = useState<{ id: string; code: string } | null>(null);

  // Check if author already has an active submitted manuscript (One-submission limit)
  useEffect(() => {
    let active = true;
    async function checkExisting() {
      if (!user) {
        if (active) setCheckingExisting(false);
        return;
      }
      try {
        const res = await paperService.listPapers({ authorId: user.id });
        const activeSub =
          res.papers.find(
            (p) => p.status !== "rejected" && p.status !== "abstract_rejected"
          ) || null;
        if (active) setExistingSubmission(activeSub);
      } catch {
        // fail open to server check
      } finally {
        if (active) setCheckingExisting(false);
      }
    }
    checkExisting();
    return () => {
      active = false;
    };
  }, [user]);

  const handleUploadPitchVideo = async (file: File) => {
    setIsUploadingVideo(true);
    setErrorMsg(null);
    try {
      const res = await storageService.uploadFile(file, "pitch_videos", {
        maxSizeMb: 50,
        allowedTypes: ["video/mp4", "video/webm", "video/quicktime", "video/ogg"],
      });
      setPitchVideoUrl(res.fileUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to upload video file.");
    } finally {
      setIsUploadingVideo(false);
    }
  };

  // Live word counter
  const wordCount = abstract.trim() ? abstract.trim().split(/\s+/).filter(Boolean).length : 0;
  const isWordCountExceeded = wordCount > 300;

  // Selected Track info
  const selectedTrack = CONFERENCE_TRACKS.find((tr) => tr.id === trackId) || CONFERENCE_TRACKS[0];

  const handleTrackChange = (newTrackId: TrackId) => {
    setTrackId(newTrackId);
    const tr = CONFERENCE_TRACKS.find((t) => t.id === newTrackId);
    if (tr && tr.topicsEn.length > 0) {
      setTopic(tr.topicsEn[0]);
    }
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      if (keywords.length >= 6) {
        setErrorMsg(isRtl ? "الحد الأقصى للكلمات المفتاحية هو 6" : "Maximum 6 keywords allowed.");
        return;
      }
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
      setErrorMsg(null);
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const handleAddCoAuthor = () => {
    setCoAuthors([
      ...coAuthors,
      { name: "", email: "", affiliation: "", country: "USA", isCorresponding: false },
    ]);
  };

  const handleRemoveCoAuthor = (idx: number) => {
    setCoAuthors(coAuthors.filter((_, i) => i !== idx));
  };

  const handleUpdateCoAuthor = (idx: number, field: string, val: any) => {
    const updated = [...coAuthors];
    updated[idx] = { ...updated[idx], [field]: val };
    setCoAuthors(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Fail-closed client security gate
    if (!user || user.verificationStatus !== "approved") {
      setErrorMsg(
        isRtl
          ? "لا يمكن تقديم الملخص: يجب اعتماد وثيقة الهوية من قِبل إدارة المؤتمر أولاً."
          : "Cannot submit: Account identity accreditation must be approved by the directorate first."
      );
      return;
    }

    if (!title.trim()) {
      setErrorMsg(isRtl ? "يرجى إدخال عنوان الورقة البحثية." : "Please enter the paper title.");
      return;
    }

    if (wordCount < 50) {
      setErrorMsg(
        isRtl
          ? `يجب ألا يقل الملخص عن 50 كلمة (العدد الحالي: ${wordCount} كلمة).`
          : `Abstract must be at least 50 words (current: ${wordCount} words).`
      );
      return;
    }

    if (isWordCountExceeded) {
      setErrorMsg(
        isRtl
          ? `الحد الأقصى للملخص هو 300 كلمة. يرجى اختصار النص بمقدار ${wordCount - 300} كلمة.`
          : `Abstract exceeds the 300-word limit by ${wordCount - 300} words.`
      );
      return;
    }

    if (keywords.length < 3) {
      setErrorMsg(
        isRtl
          ? "يرجى تحديد 3 كلمات مفتاحية على الأقل."
          : "Please specify at least 3 keywords."
      );
      return;
    }

    // Co-author validation
    for (let i = 0; i < coAuthors.length; i++) {
      if (!coAuthors[i].name.trim() || !coAuthors[i].email.trim()) {
        setErrorMsg(
          isRtl
            ? `يرجى إكمال بيانات المؤلف المشارك رقم ${i + 1} (الاسم والبريد الإلكتروني مطلوبان).`
            : `Please fill in all details for co-author #${i + 1}.`
        );
        return;
      }
    }

    // Declarations validation
    if (
      !declarations.originalWork ||
      !declarations.ethicsCompliance ||
      !declarations.noConflictsOfInterest ||
      !declarations.agreedToPublicationTerms
    ) {
      setErrorMsg(
        isRtl
          ? "يجب الموافقة على جميع إقرارات الأصالة العلمية وأخلاقيات النشر."
          : "You must accept all publication and research ethics declarations."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const authorId = user?.id || "usr-author";
      const authorInfo = {
        name: user?.fullName || "Dr. Primary Author",
        email: user?.email || "author@e4s.org",
        affiliation: user?.institution || "North Carolina A&T State University",
      };

      const newPaper = await paperService.submitAbstract(authorId, authorInfo, {
        title,
        abstract,
        keywords,
        trackId,
        paperType,
        ...(pitchVideoUrl.trim() ? { pitchVideoUrl: pitchVideoUrl.trim() } : {}),
        topic,
        coAuthors,
        declarations,
      });

      setSubmittedPaper({ id: newPaper.id, code: newPaper.paperCode });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit abstract.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand-lime border-t-transparent animate-spin" />
        <span className="text-xs text-muted-foreground">{t("ui.loading")}</span>
      </div>
    );
  }

  // 2. Strict Authentication Gate
  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <Lock className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-foreground mb-2">
            {isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required"}
          </h2>
          <p className="text-xs text-muted-foreground mb-6">
            {isRtl
              ? "يرجى تسجيل الدخول إلى حساب الباحث للوصول إلى نظام تقديم الأوراق البحثية."
              : "Please sign in to your researcher account to access manuscript submissions."}
          </p>
          <Link
            href="/login?redirect=/portal/submissions/new"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-brand-lime text-ink-void font-bold text-xs shadow-sm hover:opacity-90 transition-all"
          >
            {isRtl ? "تسجيل الدخول الآن" : "Sign In Now"}
          </Link>
        </div>
      </div>
    );
  }

  // 3. Strict Verification Accreditation Gate
  if (user.verificationStatus !== "approved") {
    const isRejected = user.verificationStatus === "rejected";
    const isCorrection = user.verificationStatus === "needs_correction";
    const statusNote = user.statusNotes || (user.idDocument as any)?.rejectionReason;

    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 text-center shadow-xl relative overflow-hidden">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border ${
              isRejected
                ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
                : isCorrection
                ? "bg-blue-500/10 border-blue-500/30 text-blue-500"
                : "bg-amber-500/10 border-amber-500/30 text-amber-500"
            }`}
          >
            {isRejected ? (
              <XCircle className="w-10 h-10" />
            ) : isCorrection ? (
              <AlertCircle className="w-10 h-10" />
            ) : (
              <Lock className="w-10 h-10" />
            )}
          </div>

          <span
            className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border mb-4 ${
              isRejected
                ? "bg-rose-500/10 border-rose-500/20 text-rose-500 dark:text-rose-400"
                : isCorrection
                ? "bg-blue-500/10 border-blue-500/20 text-blue-500 dark:text-blue-400"
                : "bg-amber-500/10 border-amber-500/20 text-amber-500 dark:text-amber-400"
            }`}
          >
            {isRejected
              ? isRtl ? "تم رفض اعتماد الحساب" : "Verification Rejected"
              : isCorrection
              ? isRtl ? "مطلوب تصحيح وثيقة الهوية" : "ID Correction Required"
              : isRtl ? "الحساب قيد التدقيق والمراجعة" : "Verification Pending"}
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground mb-3">
            {isRtl ? "تقديم الأوراق البحثية معطل حالياً" : "Paper Submission Locked"}
          </h2>

          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
            {isRejected
              ? isRtl
                ? "تم رفض وثيقة الهوية أو الاعتماد الأكاديمي لحسابك من قِبل إدارة المؤتمر. وفقاً للوائح العلمية لمؤتمر E4S 2027، يُشترط اعتماد الهوية مسبقاً قبل تقديم أي ملخص أو بحث علمي."
                : "Your identity verification was rejected by the conference directorate. Paper submission is strictly restricted to authenticated researchers. Please review the reason below and submit an updated document scan."
              : isCorrection
              ? isRtl
                ? "طلبت لجنة المؤتمر تصحيح أو إعادة رفع وثيقة الهوية الخاصة بك. يرجى تحديث وثيقتك لتفعيل تقديم الأوراق البحثية فوراً."
                : "The accreditation committee has requested a correction or clearer document scan. Please update your document to unlock submissions."
              : isRtl
              ? "وثيقة هويتك قيد المراجعة والتدقيق حالياً من قِبل لجنة الاعتماد الأكاديمي. سيتم تفعيل تقديم الأوراق تلقائياً بمجرد اعتماد الحساب."
              : "Your identity credentials are currently being authenticated by the accreditation committee. Manuscript submission will unlock automatically once your account is approved."}
          </p>

          {statusNote && (
            <div className="p-4 rounded-xl border border-border bg-muted/40 max-w-lg mx-auto mb-8 text-start text-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                {isRtl ? "ملاحظة لجنة الاعتماد الأكاديمي:" : "Committee Feedback & Reason:"}
              </span>
              <p className="text-foreground font-semibold">{statusNote}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/portal/profile"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-gradient text-ink-void font-bold shadow-md hover:opacity-95 transition-all text-center min-h-[44px] flex items-center justify-center"
            >
              {isRtl ? "تحديث وثيقة الهوية والملف الأكاديمي ←" : "Update ID Scan in Profile →"}
            </Link>
            <Link
              href="/portal"
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground font-semibold transition-colors text-center min-h-[44px] flex items-center justify-center shadow-sm"
            >
              {isRtl ? "العودة للرئيسية" : "Back to Portal"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3b. One-Submission Limit Gate (Disable new submissions if status is submitted)
  if (!checkingExisting && existingSubmission && !submittedPaper) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-card border border-amber-500/30 rounded-2xl p-8 sm:p-10 text-center shadow-lg">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center mx-auto mb-5 text-amber-500">
            <Lock className="w-8 h-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20 mb-3">
            One Submission Limit
          </span>
          <h2 className="text-2xl font-bold font-display text-foreground mb-2">
            Submission Already Recorded
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed mb-6">
            Only one submission is allowed per author. Your manuscript is currently in{" "}
            <strong className="text-foreground uppercase">
              {existingSubmission.status.replace(/_/g, " ")}
            </strong>{" "}
            status.
          </p>

          <div className="p-4 rounded-xl border border-border bg-muted/30 max-w-md mx-auto mb-6 text-start text-xs space-y-1">
            <div className="font-mono font-bold text-brand-lime">
              {existingSubmission.paperCode}
            </div>
            <div className="font-bold text-foreground">{existingSubmission.title}</div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/portal/submissions/${existingSubmission.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-lime text-ink-void font-bold text-xs shadow-sm hover:opacity-95 transition-all"
            >
              View My Submission →
            </Link>
            <Link
              href="/portal/submissions"
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-semibold text-xs transition-all"
            >
              Back to My Manuscripts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Success State (Abstract Submitted)
  if (submittedPaper) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-card border border-brand-lime/30 rounded-2xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="w-20 h-20 bg-brand-lime/10 border border-brand-lime/40 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-lime">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand-lime/10 text-brand-lime border border-brand-lime/20 mb-3">
            {isRtl ? "المرحلة الأولى: تم استلام الملخص" : "Stage 1: Abstract Submitted"}
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground mb-3">
            {isRtl ? "تم تقديم الملخص بنجاح!" : "Abstract Submission Received!"}
          </h2>

          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mb-6">
            {isRtl
              ? `تم تسجيل الملخص في سجلات هيئة التحرير برمز مرجعي رسمي. سيتم مراجعة الملخص من قبل محكمي المسار وإشعارك بالقرار.`
              : `Your abstract has been successfully submitted to the editorial review desk. You will receive notification once the track chairs complete initial screening.`}
          </p>

          <div className="bg-background border border-border rounded-xl p-4 max-w-sm mx-auto mb-8 text-center shadow-sm">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
              {isRtl ? "رمز الورقة المرجعي" : "Paper Reference Code"}
            </div>
            <div className="text-2xl font-mono font-bold text-brand-lime">
              {submittedPaper.code}
            </div>
          </div>

          {/* Stage 2 Lock Reminder */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-5 mb-8 text-start max-w-lg mx-auto flex items-start gap-3">
            <Lock className="w-5 h-5 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-blue-600 dark:text-blue-300">
                {isRtl ? "المرحلة الثانية: رفع الورقة الكاملة المقنّعة" : "Stage 2: Blinded Full Paper Upload"}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {isRtl
                  ? "سيتم تفعيل رفع ملف الـ PDF المقنّع (Blinded Manuscript حتى 10 صفحات) تلقائياً بمجرد قبول الملخص من قبل لجنة التحرير."
                  : "Blinded full paper PDF upload (max 10 pages) will unlock automatically in your portal once your abstract is formally accepted."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/portal/submissions/${submittedPaper.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-lime text-ink-void font-bold hover:bg-brand-limeHover transition-colors shadow-sm text-center min-h-[44px] flex items-center justify-center"
            >
              {isRtl ? "عرض تفاصيل الورقة والمرحلة" : "View Submission Tracker"}
            </Link>
            <Link
              href="/portal/submissions"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-card text-foreground font-semibold hover:bg-muted transition-colors border border-border text-center min-h-[44px] flex items-center justify-center shadow-sm"
            >
              {isRtl ? "العودة لبوابة الأوراق" : "Back to Submissions"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 5. Active Abstract Submission Form
  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-8 px-2 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/portal/submissions"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-brand-lime transition-colors mb-3"
        >
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{isRtl ? "العودة إلى قائمة الأوراق" : "Back to My Submissions"}</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-lime/10 border border-brand-lime/20 text-brand-lime">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/30">
                {isRtl ? "المرحلة الأولى من 3" : "Stage 1 of 3"}
              </span>
              <span className="text-xs text-muted-foreground">
                E4S International Conference 2027
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-foreground mt-1">
              {isRtl ? "تقديم ملخص ورقة بحثية جديدة" : "Submit New Paper Abstract"}
            </h1>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
          {isRtl
            ? "نظام التقديم على مرحلتين: تقديم الملخص الأولي (أقل من 300 كلمة). تُفتح المرحلة الثانية (رفع الورقة الكاملة المقنّعة) فور قبول الملخص."
            : "E4S Two-Stage Submission: Initial screening is conducted via abstract review (<= 300 words). Stage 2 (Blinded Full Manuscript) unlocks upon abstract acceptance."}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs sm:text-sm flex items-center gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
        {/* Step 1: Track & Topic */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-1.5 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-lime/20 text-brand-lime text-xs flex items-center justify-center font-bold">1</span>
            <span>{isRtl ? "مسار المؤتمر والموضوع البحثي" : "Conference Track & Topic"}</span>
          </h2>
          <p className="text-xs text-muted-foreground mb-6">
            {isRtl
              ? "اختر المسار الأنسب لبحثك من بين المسارات الأربعة المعتمدة لمؤتمر E4S 2027"
              : "Select the primary track and focal topic that best matches your research scope."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {CONFERENCE_TRACKS.map((track) => {
              const isSelected = trackId === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => handleTrackChange(track.id as TrackId)}
                  className={`cursor-pointer rounded-xl p-4 border transition-all ${
                    isSelected
                      ? "bg-brand-lime/10 border-brand-lime shadow-sm ring-1 ring-brand-lime/40"
                      : "bg-muted/30 border-border hover:border-border/80 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold tracking-wider text-brand-lime uppercase">
                      {track.code}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-brand-lime" />
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground">
                    {isRtl ? track.titleAr : track.titleEn}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {isRtl ? track.descriptionAr : track.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Paper Type Selector (Research Paper vs Scientific / Technical Paper) */}
          <div className="mb-6 pt-5 border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Paper Type *
              </label>
              <span className="text-[11px] font-mono text-muted-foreground">
                Reference Code Format:{" "}
                <strong className="text-brand-lime">
                  E4S-2027-{TRACK_NUM_MAP[trackId] || "T1"}-{paperType === "technical" ? "Tech" : "Rsch"}-XXX
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paperType === "research"
                    ? "border-brand-lime bg-brand-lime/10 ring-1 ring-brand-lime/30"
                    : "border-border bg-muted/20 hover:border-brand-lime/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={paperType === "research"}
                  onChange={() => setPaperType("research")}
                  className="mt-0.5 rounded border-border text-brand-lime focus:ring-brand-lime"
                />
                <div>
                  <span className="text-xs font-bold text-foreground block">
                    Research Paper (Rsch)
                  </span>
                  <span className="text-[11px] text-muted-foreground block mt-0.5">
                    Original scientific investigation, methodology, and empirical findings
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paperType === "technical"
                    ? "border-brand-lime bg-brand-lime/10 ring-1 ring-brand-lime/30"
                    : "border-border bg-muted/20 hover:border-brand-lime/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={paperType === "technical"}
                  onChange={() => setPaperType("technical")}
                  className="mt-0.5 rounded border-border text-brand-lime focus:ring-brand-lime"
                />
                <div>
                  <span className="text-xs font-bold text-foreground block">
                    Scientific / Technical Paper (Tech)
                  </span>
                  <span className="text-[11px] text-muted-foreground block mt-0.5">
                    Applied engineering, industrial case study, or technical innovation paper
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Specific Topic Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Specialized Topic in Track
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-brand-lime text-xs sm:text-sm"
            >
              {(isRtl ? selectedTrack.topicsAr : selectedTrack.topicsEn).map((top, idx) => (
                <option key={idx} value={selectedTrack.topicsEn[idx]}>
                  {top}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Pitch / Project Video Upload (Student Competitor & Startup Participant) */}
        {isInnovationRole && (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold font-display text-foreground flex items-center gap-2">
                  <Video className="w-5 h-5 text-brand-lime" />
                  <span>
                    {activeRole === "startup_participant"
                      ? "Startup Pitch Video (Optional)"
                      : "Student Competition Project Video (Optional)"}
                  </span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Upload a short pitch/demo video file (MP4/WebM) or paste a video link.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-background hover:border-brand-lime text-xs font-semibold text-foreground cursor-pointer transition-colors shrink-0 self-start sm:self-auto">
                <Upload className="w-3.5 h-3.5 text-brand-lime" />
                <span>{isUploadingVideo ? "Uploading..." : "Upload Video File"}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  disabled={isUploadingVideo}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadPitchVideo(f);
                  }}
                />
              </label>
            </div>

            <input
              type="url"
              value={pitchVideoUrl}
              onChange={(e) => setPitchVideoUrl(e.target.value)}
              placeholder="Upload a video above or paste YouTube / Vimeo / Drive link..."
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-brand-lime"
            />
          </div>
        )}

        {/* Step 2: Title & Abstract */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-1.5 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-lime/20 text-brand-lime text-xs flex items-center justify-center font-bold">2</span>
            <span>{isRtl ? "العنوان والملخص التنفيذي" : "Paper Title & Executive Abstract"}</span>
          </h2>
          <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
            {isRtl
              ? "يجب أن يكون العنوان دقيقاً ومعبراً، والملخص مكثفاً بحد أقصى 300 كلمة يوضح الهدف والمنهجية والنتائج المتوقعة."
              : "Title must be concise. Abstract must be <= 300 words outlining background, methodology, and key contributions."}
          </p>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                {isRtl ? "عنوان الورقة البحثية" : "Manuscript Title"} <span className="text-brand-lime">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isRtl ? "مثال: تقييم كفاءة خلايا الهيدروجين المتقدمة في دعم الشبكات الذكية..." : "e.g., High-Efficiency Perovskite Solar Cells for Urban Smart Microgrids..."}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-brand-lime text-xs sm:text-sm"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                  {isRtl ? "نص الملخص" : "Abstract Text"} <span className="text-brand-lime">*</span>
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">{isRtl ? "عدد الكلمات:" : "Word Count:"}</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-full ${
                      isWordCountExceeded
                        ? "bg-rose-500/20 text-rose-500 border border-rose-500/40"
                        : wordCount >= 50
                        ? "bg-brand-lime/20 text-brand-lime border border-brand-lime/40"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {wordCount} / 300
                  </span>
                </div>
              </div>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                rows={6}
                placeholder={isRtl ? "اكتب أو الصق نص الملخص هنا (بين 50 إلى 300 كلمة)..." : "Paste or write your structured abstract here (50 to 300 words)..."}
                className={`w-full px-4 py-3 rounded-xl bg-background border text-foreground placeholder:text-muted-foreground/60 focus:outline-none text-xs sm:text-sm leading-relaxed ${
                  isWordCountExceeded
                    ? "border-rose-500 focus:border-rose-400"
                    : "border-border focus:border-brand-lime"
                }`}
                required
              />
              {isWordCountExceeded && (
                <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>
                    {isRtl
                      ? `تجاوزت الحد المسموح به بمقدار ${wordCount - 300} كلمة.`
                      : `You have exceeded the 300-word limit by ${wordCount - 300} words.`}
                  </span>
                </p>
              )}
            </div>

            {/* Keywords */}
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                {isRtl ? "الكلمات المفتاحية (3 - 6 كلمات)" : "Keywords (3 to 6 tags)"} <span className="text-brand-lime">*</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-muted border border-border text-foreground"
                  >
                    <span>{kw}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(kw)}
                      className="text-muted-foreground hover:text-rose-500 transition-colors"
                      aria-label="Remove keyword"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              {keywords.length < 6 && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddKeyword();
                      }
                    }}
                    placeholder={isRtl ? "أضف كلمة مفتاحية واضغط إضافة..." : "Type keyword and press Add..."}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-brand-lime text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold text-xs border border-border transition-colors shadow-sm"
                  >
                    {isRtl ? "إضافة" : "Add"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Authors & Co-Authors */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold font-display text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-brand-lime/20 text-brand-lime text-xs flex items-center justify-center font-bold">3</span>
                <span>{isRtl ? "المؤلفون والباحثون المشاركون" : "Authors & Co-Authors"}</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {isRtl
                  ? "أنت مسجل كالمؤلف الرئيسي. يمكنك إضافة الباحثين المشاركين إن وجدوا."
                  : "You are the primary author. Add any collaborating co-authors."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCoAuthor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-lime/10 border border-brand-lime/30 text-brand-lime hover:bg-brand-lime/20 font-semibold text-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{isRtl ? "إضافة مؤلف مشارك" : "Add Co-Author"}</span>
            </button>
          </div>

          {/* Primary Author Badge */}
          <div className="p-4 rounded-xl bg-background border border-border mb-4 flex items-center justify-between shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">
                  {user?.fullName || "Dr. Primary Author"}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                  {isRtl ? "المؤلف الرئيسي" : "Primary Author"}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {user?.email || "author@e4s.org"} • {user?.institution || "North Carolina A&T State University"}
              </div>
            </div>
          </div>

          {/* Co-Authors Form List */}
          {coAuthors.length > 0 && (
            <div className="space-y-3">
              {coAuthors.map((ca, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-background border border-border space-y-3 relative shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">
                      {isRtl ? `مؤلف مشارك #${idx + 1}` : `Co-Author #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCoAuthor(idx)}
                      className="p-1 text-muted-foreground hover:text-rose-500 transition-colors"
                      aria-label="Remove co-author"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={isRtl ? "الاسم الكامل" : "Full Name"}
                      value={ca.name}
                      onChange={(e) => handleUpdateCoAuthor(idx, "name", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:outline-none focus:border-brand-lime"
                      required
                    />
                    <input
                      type="email"
                      placeholder={isRtl ? "البريد الأكاديمي" : "Academic Email"}
                      value={ca.email}
                      onChange={(e) => handleUpdateCoAuthor(idx, "email", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:outline-none focus:border-brand-lime"
                      required
                    />
                    <input
                      type="text"
                      placeholder={isRtl ? "المؤسسة أو الجامعة" : "Institution / University"}
                      value={ca.affiliation}
                      onChange={(e) => handleUpdateCoAuthor(idx, "affiliation", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:outline-none focus:border-brand-lime"
                    />
                    <input
                      type="text"
                      placeholder={isRtl ? "الدولة" : "Country"}
                      value={ca.country}
                      onChange={(e) => handleUpdateCoAuthor(idx, "country", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:outline-none focus:border-brand-lime"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ca.isCorresponding}
                      onChange={(e) => handleUpdateCoAuthor(idx, "isCorresponding", e.target.checked)}
                      className="rounded text-brand-lime focus:ring-brand-lime"
                    />
                    <span>{isRtl ? "مؤلف مراسل (Corresponding Author)" : "Designate as Corresponding Author"}</span>
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 4: Ethical & Publication Declarations */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-1.5 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-lime/20 text-brand-lime text-xs flex items-center justify-center font-bold">4</span>
            <span>{isRtl ? "الإقرارات العلمية وأخلاقيات النشر" : "Research Ethics & Declarations"}</span>
          </h2>
          <p className="text-xs text-muted-foreground mb-6">
            {isRtl
              ? "يجب التأكيد على جميع البنود التالية لضمان معايير النزاهة العلمية المعتمدة في مؤتمر E4S 2027"
              : "All declarations are mandatory in accordance with COPE and E4S 2027 scientific guidelines."}
          </p>

          <div className="space-y-4 text-xs">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.originalWork}
                onChange={(e) => setDeclarations({ ...declarations, originalWork: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded text-brand-lime border-border focus:ring-brand-lime"
                required
              />
              <span className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground block mb-0.5">
                  {isRtl ? "الأصالة العلمية وعدم النشر المسبق:" : "Originality of Work:"}
                </strong>
                {isRtl
                  ? "أقر بأن هذا العمل البحثي أصلي، ولم يُنشر سابقاً، ولا يخضع للمراجعة في أي مؤتمر أو مجلة أخرى."
                  : "I confirm that this manuscript is original, has not been published elsewhere, and is not currently under review for any other conference or journal."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.ethicsCompliance}
                onChange={(e) => setDeclarations({ ...declarations, ethicsCompliance: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded text-brand-lime border-border focus:ring-brand-lime"
                required
              />
              <span className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground block mb-0.5">
                  {isRtl ? "الامتثال للأخلاقيات العلمية:" : "Ethics & Research Conduct:"}
                </strong>
                {isRtl
                  ? "تم الالتزام بجميع المعايير الأخلاقية واللوائح المؤسسية ذات الصلة بالتجارب وجمع البيانات."
                  : "All research procedures comply with relevant institutional and international research ethics protocols."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.noConflictsOfInterest}
                onChange={(e) => setDeclarations({ ...declarations, noConflictsOfInterest: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded text-brand-lime border-border focus:ring-brand-lime"
                required
              />
              <span className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground block mb-0.5">
                  {isRtl ? "الإفصاح عن تضارب المصالح:" : "Conflict of Interest Disclosure:"}
                </strong>
                {isRtl
                  ? "لا يوجد أي تضارب مالي أو مؤسسي غير مفصح عنه في هذا البحث."
                  : "The authors declare no competing financial or institutional conflicts of interest regarding this work."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.agreedToPublicationTerms}
                onChange={(e) => setDeclarations({ ...declarations, agreedToPublicationTerms: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded text-brand-lime border-border focus:ring-brand-lime"
                required
              />
              <span className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground block mb-0.5">
                  {isRtl ? "الموافقة على شروط النشر والمؤتمر:" : "Publication Terms Agreement:"}
                </strong>
                {isRtl
                  ? "أوافق على تضمين الملخص والورقة في كتاب أبحاث المؤتمر وسجلات النشر المعتمدة في حال القبول النهائي."
                  : "I agree to the indexing and publication terms of E4S 2027 conference proceedings upon formal acceptance."}
              </span>
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <Link
            href="/portal/submissions"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-card border border-border text-foreground hover:bg-muted font-semibold text-xs sm:text-sm transition-colors text-center min-h-[44px] flex items-center justify-center shadow-sm"
          >
            {isRtl ? "إلغاء والعودة" : "Cancel & Return"}
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isWordCountExceeded}
            className="w-full sm:w-auto px-8 py-2.5 rounded-xl bg-brand-lime hover:bg-brand-limeHover text-ink-void font-bold text-xs sm:text-sm transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-h-[44px]"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-ink-void border-t-transparent rounded-full animate-spin" />
                <span>{isRtl ? "جاري الإرسال..." : "Submitting Abstract..."}</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>{isRtl ? "تقديم الملخص للتحكيم الرسمي" : "Submit Abstract for Screening"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
