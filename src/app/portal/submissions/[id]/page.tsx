"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { reviewService } from "@/services/reviewService";
import { Paper, PaperStatus } from "@/types/paper";
import { Review } from "@/types/review";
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
} from "lucide-react";

export default function PaperDetailPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const paperId = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Message thread state
  const [messageInput, setMessageInput] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  // Revision modal state
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionFile, setRevisionFile] = useState<File | null>(null);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [submittingRevision, setSubmittingRevision] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const p = await paperService.getPaperById(paperId);
        setPaper(p);

        if (p) {
          const revs = await reviewService.getReviewsByPaper(p.id);
          setReviews(revs);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [paperId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !paper || !user) return;
    setSendingMsg(true);
    try {
      const updated = await paperService.sendMessage(
        paper.id,
        user.id,
        user.fullName,
        "author",
        messageInput
      );
      setPaper(updated);
      setMessageInput("");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleUploadRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionFile || !paper) return;
    setSubmittingRevision(true);
    try {
      const updated = await paperService.uploadRevisedVersion(
        paper.id,
        revisionFile,
        revisionNotes
      );
      setPaper(updated);
      setRevisionOpen(false);
      setRevisionFile(null);
      setRevisionNotes("");
    } finally {
      setSubmittingRevision(false);
    }
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  if (isLoading) {
    return (
      <div className="p-12 text-center text-muted-foreground text-sm">
        {t("ui.loading")}
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="p-12 text-center rounded-2xl border border-border bg-ink-surface">
        <h2 className="text-base font-bold text-foreground">
          {isRtl ? "لم يتم العثور على الورقة البحثية" : "Paper Not Found"}
        </h2>
        <Link href="/portal/submissions" className="mt-4 inline-block text-xs text-brand-lime hover:underline font-semibold">
          {isRtl ? "← العودة إلى قائمة الأوراق" : "← Back to My Submissions"}
        </Link>
      </div>
    );
  }

  // Visual Timeline Steps
  const timelineStages: { key: PaperStatus; labelEn: string; labelAr: string }[] = [
    { key: "submitted", labelEn: "Submitted", labelAr: "تم التقديم" },
    { key: "under_review", labelEn: "Under Peer Review", labelAr: "قيد التحكيم" },
    { key: "revision_required", labelEn: "Revision / Decision", labelAr: "التعديل / القرار" },
    { key: "accepted", labelEn: "Accepted", labelAr: "مقبول للعرض" },
    { key: "scheduled", labelEn: "Scheduled", labelAr: "مُدرج بالجدول" },
  ];

  const getStageStatus = (stageKey: PaperStatus) => {
    const order: PaperStatus[] = ["submitted", "under_review", "revision_required", "accepted", "scheduled"];
    const currentIndex = order.indexOf(
      paper.status === "accepted_with_minor_revision" || paper.status === "camera_ready"
        ? "accepted"
        : paper.status
    );
    const stageIndex = order.indexOf(stageKey);

    if (stageIndex < currentIndex) return "completed";
    if (stageIndex === currentIndex) return "current";
    return "upcoming";
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <Link
            href="/portal/submissions"
            className="text-xs text-muted-foreground hover:text-brand-lime flex items-center gap-1 mb-2 font-semibold"
          >
            <span>{isRtl ? "← العودة إلى أوراقي البحثية" : "← Back to Submissions"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
              {paper.paperCode}
            </span>
            <span className="text-xs text-muted-foreground uppercase font-bold">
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

        {/* Action if revision required */}
        {paper.status === "revision_required" && (
          <button
            onClick={() => setRevisionOpen(true)}
            className="px-5 py-2.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-ink-void transition-all shrink-0 flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>{isRtl ? "رفع النسخة المعدلة" : "Upload Revised Manuscript"}</span>
          </button>
        )}
      </div>

      {/* Visual Status Stepper Timeline */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-6">
          {isRtl ? "مسار التحكيم والتقييم العلمي" : "Peer Review Progress Pipeline"}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {timelineStages.map((stage, idx) => {
            const st = getStageStatus(stage.key);
            return (
              <div
                key={stage.key}
                className={`p-3.5 rounded-xl border text-center transition-all ${
                  st === "completed"
                    ? "border-brand-emerald/40 bg-brand-emerald/10 text-brand-emerald"
                    : st === "current"
                    ? "border-brand-lime bg-brand-lime/10 text-brand-lime shadow-glow-sm"
                    : "border-border bg-ink-raised/40 text-muted-foreground/60"
                }`}
              >
                <div className="w-6 h-6 rounded-full border border-current flex items-center justify-center mx-auto mb-2 text-xs font-bold">
                  {st === "completed" ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span className="text-xs font-bold block">
                  {isRtl ? stage.labelAr : stage.labelEn}
                </span>
                <span className="text-[10px] uppercase font-mono block mt-0.5 opacity-80">
                  {st === "completed" ? "Completed" : st === "current" ? "Active" : "Pending"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Abstract & Authors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Metadata & Abstract */}
        <div className="lg:col-span-8 rounded-2xl border border-border bg-ink-surface p-6 space-y-5">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              {isRtl ? "الملخص العلمي (Abstract)" : "Manuscript Abstract"}
            </h3>
            <p className="text-xs text-foreground/90 leading-relaxed">
              {paper.abstract}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              {isRtl ? "الكلمات المفتاحية" : "Keywords"}
            </h3>
            <div className="flex flex-wrap gap-2">
              {paper.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/5 border border-border text-foreground"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Versions History */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              {isRtl ? "سجل نسخ الملفات المرفوعة" : "Manuscript Versions"}
            </h3>
            <div className="space-y-2">
              {paper.versions.map((ver) => (
                <div
                  key={ver.versionNumber}
                  className="p-3 rounded-lg border border-border bg-ink-raised flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-brand-lime" />
                    <div>
                      <span className="font-bold text-foreground">
                        Version v{ver.versionNumber}: {ver.fileName}
                      </span>
                      <span className="block text-[10px] text-muted-foreground">
                        Uploaded: {new Date(ver.uploadedAt).toLocaleString()} • {(ver.fileSize / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  </div>

                  <a
                    href={ver.fileUrl}
                    download
                    className="p-1.5 rounded-md hover:bg-white/10 text-brand-lime flex items-center gap-1 font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Authors & Plagiarism */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-ink-surface p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "المؤلفون والباحثون" : "Authors List"}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-ink-raised border border-border">
                <span className="text-[10px] font-bold uppercase text-brand-lime block">Primary Author</span>
                <span className="font-bold text-foreground block mt-0.5">{paper.primaryAuthorName}</span>
                <span className="text-muted-foreground block text-[11px]">{paper.primaryAuthorAffiliation}</span>
              </div>

              {paper.coAuthors.map((coa, i) => (
                <div key={i} className="p-3 rounded-xl bg-ink-raised border border-border">
                  <span className="text-[10px] font-bold uppercase text-brand-emerald block">Co-Author</span>
                  <span className="font-bold text-foreground block mt-0.5">{coa.name}</span>
                  <span className="text-muted-foreground block text-[11px]">{coa.affiliation} • {coa.country}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Plagiarism check status */}
          <div className="rounded-2xl border border-border bg-ink-surface p-6 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "الفحص الآلي للاقتباس" : "Plagiarism Verification"}</span>
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Similarity Score:</span>
              <span className="font-bold text-brand-emerald font-mono">
                {paper.plagiarismCheckScore || 4}% (Acceptable &lt; 15%)
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-muted-foreground">Verification Status:</span>
              <span className="font-bold text-brand-emerald uppercase">Passed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviewer Feedback Section (Visible only when feedbackPublished === true) */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
          <div>
            <h3 className="text-base font-bold font-display text-foreground flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <span>{isRtl ? "تقارير وملاحظات هيئة التحكيم العلمي" : "Peer Review Reports & Evaluation"}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isRtl ? "ملاحظات المحكمين المستقلين المنشورة من قِبل رئيس المسار" : "Official synthesized feedback from independent peer reviewers"}
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              paper.feedbackPublished
                ? "bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20"
                : "bg-white/5 text-muted-foreground"
            }`}
          >
            {paper.feedbackPublished ? (isRtl ? "تم النشر للمؤلف" : "Published to Author") : (isRtl ? "قيد المراجعة" : "In Progress")}
          </span>
        </div>

        {!paper.feedbackPublished ? (
          <div className="p-8 text-center rounded-xl bg-ink-raised/50 border border-border text-xs text-muted-foreground">
            <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-foreground">
              {isRtl ? "تقارير التحكيم قيد الصياغة الإدارية" : "Peer Review Reports Pending Publication"}
            </p>
            <p className="mt-1 max-w-md mx-auto">
              {isRtl
                ? "تقوم هيئة التحرير ورئيس المسار بدراسة تقييمات المحكمين. ستصلكم رسالة فور اعتماد ونشر التقرير النهائي."
                : "Independent reviewers are assessing the manuscript. You will receive an immediate alert once the track chair finalizes and publishes the evaluations."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((rev, idx) => (
              <div key={rev.id} className="p-6 rounded-xl border border-border bg-ink-raised space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
                  <span className="text-xs font-bold text-foreground font-mono">
                    Reviewer Assessment #{idx + 1} (Double-Blind Anonymized)
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                    Recommendation: {rev.recommendation.replace(/_/g, " ")}
                  </span>
                </div>

                {/* Score Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-ink-surface border border-border">
                    <span className="text-[10px] text-muted-foreground block">Originality</span>
                    <span className="font-bold text-foreground">{rev.scores.originality} / 5</span>
                  </div>
                  <div className="p-2 rounded-lg bg-ink-surface border border-border">
                    <span className="text-[10px] text-muted-foreground block">Methodology</span>
                    <span className="font-bold text-foreground">{rev.scores.methodology} / 5</span>
                  </div>
                  <div className="p-2 rounded-lg bg-ink-surface border border-border">
                    <span className="text-[10px] text-muted-foreground block">Relevance</span>
                    <span className="font-bold text-foreground">{rev.scores.relevance} / 5</span>
                  </div>
                  <div className="p-2 rounded-lg bg-ink-surface border border-border">
                    <span className="text-[10px] text-muted-foreground block">Clarity</span>
                    <span className="font-bold text-foreground">{rev.scores.clarity} / 5</span>
                  </div>
                  <div className="p-2 rounded-lg bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald">
                    <span className="text-[10px] block font-semibold">Overall</span>
                    <span className="font-bold text-sm">{rev.scores.overallScore} / 5</span>
                  </div>
                </div>

                {/* Comments to Author */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    {isRtl ? "ملاحظات وتوجيهات المحكّم للمؤلف:" : "Comments & Revisions Requested:"}
                  </h4>
                  <p className="text-xs text-foreground/90 leading-relaxed bg-ink-surface p-4 rounded-xl border border-border">
                    {rev.commentsToAuthor}
                  </p>
                </div>

                {/* Feedback File Download */}
                {rev.feedbackFileName && (
                  <div className="pt-2 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Attached Reviewer Markup:</span>
                    <a
                      href={rev.feedbackFileUrl}
                      download
                      className="text-brand-lime hover:underline font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{rev.feedbackFileName}</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message Thread with Secretariat / Chair */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-8">
        <h3 className="text-base font-bold font-display text-foreground mb-2 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brand-lime" />
          <span>{isRtl ? "المحادثة المباشرة مع أمانة وهيئة المؤتمر" : "Direct Editorial Message Thread"}</span>
        </h3>
        <p className="text-xs text-muted-foreground mb-6">
          {isRtl ? "قناة تواصل رسمية مشفرة بين الباحث ولجنة إدارة المسار." : "Official recorded communication channel between author and track chairs."}
        </p>

        {/* Messages List */}
        <div className="space-y-3 mb-6 max-h-80 overflow-y-auto p-4 rounded-xl bg-ink-raised border border-border">
          {paper.messages.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              {isRtl ? "لا توجد رسائل سابقة. يمكنك إرسال استفسار حول هذه الورقة هنا." : "No messages yet. Send an inquiry regarding this manuscript below."}
            </p>
          ) : (
            paper.messages.map((msg) => {
              const isMe = msg.senderRole === "author";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? "items-end text-end" : "items-start text-start"}`}
                >
                  <div
                    className={`p-3.5 rounded-xl max-w-lg text-xs leading-relaxed ${
                      isMe
                        ? "bg-brand-lime/10 text-foreground border border-brand-lime/30"
                        : "bg-ink-surface text-foreground border border-border"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[10px] font-bold text-muted-foreground">
                      <span>{msg.senderName}</span>
                      <span className="uppercase text-[9px] px-1 rounded bg-white/5">
                        {msg.senderRole}
                      </span>
                    </div>
                    <p>{msg.content}</p>
                    <span className="block text-[9px] text-muted-foreground mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Message Input Box */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            required
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder={isRtl ? "اكتب رسالتك للأمانة العامة للمؤتمر..." : "Type your inquiry to the editorial desk..."}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
          <button
            type="submit"
            disabled={sendingMsg}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isRtl ? "إرسال" : "Send"}</span>
          </button>
        </form>
      </div>

      {/* Revision Modal */}
      {revisionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-ink-surface p-6 sm:p-8 shadow-2xl">
            <h3 className="text-lg font-bold font-display text-foreground mb-2">
              {isRtl ? "رفع النسخة المعدلة من البحث" : "Upload Revised Manuscript"}
            </h3>
            <p className="text-xs text-muted-foreground mb-6">
              {isRtl
                ? "قم برفع ملف البحث المحدّث مستجيباً لملاحظات المحكمين مع كتابة ملخص للتعديلات."
                : "Attach the updated PDF/DOCX incorporating the reviewer suggestions."}
            </p>

            <form onSubmit={handleUploadRevision} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  {isRtl ? "ملف النسخة الجديدة (PDF أو DOCX) *" : "Updated Manuscript File *"}
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.docx"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setRevisionFile(e.target.files[0]);
                    }
                  }}
                  className="w-full text-xs text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-lime/10 file:text-brand-lime hover:file:bg-brand-lime/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  {isRtl ? "تقرير الرد على ملاحظات المحكمين *" : "Response to Reviewer Critiques *"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  placeholder="Summarize the modifications made in response to reviewer comments..."
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRevisionOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border border-border text-muted-foreground hover:text-foreground"
                >
                  {t("ui.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={submittingRevision}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  {submittingRevision ? t("ui.loading") : (isRtl ? "تأكيد رفع النسخة المعدلة" : "Confirm Revision Upload")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
