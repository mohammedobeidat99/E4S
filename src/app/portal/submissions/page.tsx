"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { Paper } from "@/types/paper";
import {
  FileText,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lock,
  ShieldCheck,
  Award,
} from "lucide-react";

export default function MySubmissionsPage() {
  const { isRtl, t } = useI18n();
  const { user, role } = useAuth();
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const activeRole = (role || user?.role || "author") as string;
  const isReviewer = activeRole === "reviewer";
  const isInnovation = activeRole === "student_competitor" || activeRole === "startup_participant";
  const hasSubmittedPaper =
    !isReviewer &&
    papers.some(
      (p) => p.status !== "rejected" && p.status !== "abstract_rejected"
    );

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        if (isReviewer) {
          const res = await paperService.listPapers({ reviewerId: user.id });
          setPapers(res.papers);
        } else {
          const res = await paperService.listPapers({ authorId: user.id });
          setPapers(res.papers);
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user, isReviewer]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isReviewer
              ? "Assigned Manuscripts for Peer Review"
              : isInnovation
              ? "My Innovation & Pitch Submissions"
              : "My Manuscripts"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isReviewer
              ? "Double-blind review workspace with author identifiers blinded"
              : "Track peer-review milestones, reviewer remarks, and version history"}
          </p>
        </div>

        {!isReviewer && (
          hasSubmittedPaper ? (
            <button
              type="button"
              disabled
              title="One submission is allowed per author while a submission is active."
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-muted/60 text-muted-foreground border border-border cursor-not-allowed opacity-75"
            >
              <Lock className="w-4 h-4 text-muted-foreground" />
              <span>Submission Limit Reached (1 Allowed)</span>
            </button>
          ) : user?.verificationStatus === "approved" ? (
            <Link
              href="/portal/submissions/new"
              prefetch={false}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all text-center"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {isInnovation ? "New Pitch Submission" : "New Submission"}
              </span>
            </Link>
          ) : (
            <Link
              href="/portal/submissions/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-muted/60 text-muted-foreground border border-border hover:bg-muted transition-colors text-center"
            >
              <Lock className="w-4 h-4 text-amber-500" />
              <span>Submission Locked (Requires Approval)</span>
            </Link>
          )
        )}
      </div>

      {papers.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-border bg-card shadow-sm">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
          <h3 className="text-sm font-bold text-foreground">
            {isReviewer
              ? (isRtl ? "لا توجد أبحاث مسندة إليك حالياً للتحكيم" : "No Manuscripts Assigned for Review")
              : (isRtl ? "لا توجد أوراق بحثية مسجلة" : "No Manuscripts Found")}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            {isReviewer
              ? "You will receive an alert once new papers are assigned to your track queue."
              : "Submit your paper to participate in one of the four technical tracks."}
          </p>
          {!isReviewer && (
            user?.verificationStatus === "approved" ? (
              <Link
                href="/portal/submissions/new"
                className="mt-4 inline-block px-5 py-2.5 rounded-lg text-xs font-semibold bg-brand-gradient text-ink-void"
              >
                {isRtl ? "تقديم ورقة الآن" : "Submit Paper"}
              </Link>
            ) : (
              <Link
                href="/portal/profile"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-500 hover:bg-amber-500/20 transition-all"
              >
                <Lock className="w-4 h-4" />
                <span>{isRtl ? "تحديث وثيقة الهوية لفك القفل" : "Update ID Scan to Unlock"}</span>
              </Link>
            )
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {papers.map((paper) => (
            <div
              key={paper.id}
              className="rounded-2xl border border-border bg-card p-6 hover:border-brand-lime/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                    {paper.paperCode}
                  </span>
                  {paper.paperType && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {paper.paperType === "technical" ? "Scientific / Technical (Tech)" : "Research (Rsch)"}
                    </span>
                  )}
                  <span className="text-xs font-bold uppercase text-muted-foreground">
                    Track: {paper.trackId.toUpperCase()}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Version v{paper.currentVersion}
                  </span>
                  {!isReviewer && paper.coAuthors.length > 0 && (
                    <span className="text-[11px] text-muted-foreground">
                      • {paper.coAuthors.length} co-author(s)
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-foreground leading-snug">
                  {paper.title}
                </h3>

                <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                  {paper.abstract}
                </p>
              </div>

              {/* Status & Action */}
              <div className="flex items-center gap-4 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-border">
                <div className="text-end">
                  <span
                    className={`inline-block px-3 py-1 rounded text-xs font-bold capitalize ${
                      paper.status === "accepted" || paper.status === "accepted_with_minor_revision"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : paper.status === "revision_required"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : paper.status === "rejected"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                    }`}
                  >
                    {paper.status.replace(/_/g, " ")}
                  </span>
                  <span className="block text-[10px] text-muted-foreground mt-1">
                    {isReviewer
                      ? (isRtl ? "جلسة تحكيم مزدوج" : "Double-Blind Review Session")
                      : paper.feedbackPublished
                      ? (isRtl ? "ملاحظات المحكمين متاحة" : "Review feedback published")
                      : (isRtl ? "قيد المراجعة العلمية" : "Under editorial tracking")}
                  </span>
                </div>

                <Link
                  href={`/portal/submissions/${paper.id}`}
                  className="px-4 py-2.5 rounded-lg border border-border bg-muted/40 hover:bg-brand-lime hover:text-ink-void text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <span>{isReviewer ? (isRtl ? "بدء التحكيم" : "Score Paper") : (isRtl ? "تفاصيل الورقة" : "Details & Reviews")}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
