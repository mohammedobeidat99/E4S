"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { notificationService } from "@/services/notificationService";
import { Paper } from "@/types/paper";
import { AppNotification } from "@/types/audit";
import {
  ShieldCheck,
  AlertCircle,
  FileText,
  PlusCircle,
  Award,
  Bell,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Upload,
} from "lucide-react";

export default function PortalOverviewPage() {
  const { isRtl, t } = useI18n();
  const { user, isVerified } = useAuth();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [papers, setPapers] = useState<Paper[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      try {
        const pRes = await paperService.listPapers({ authorId: user.id });
        setPapers(pRes.papers);

        const nRes = await notificationService.getNotifications(user.id);
        setNotifications(nRes);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  const handleMarkNotificationRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  return (
    <div className="space-y-6">
      {/* Verification Status Banner */}
      {user?.verificationStatus === "approved" ? (
        <div className="rounded-2xl border border-brand-emerald/30 bg-brand-emerald/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-brand-emerald/10 text-brand-emerald shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/20 text-brand-emerald">
                  {isRtl ? "تم الاعتماد والتحقق" : "IDENTITY AUTHENTICATED"}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  {user.idDocument.documentNumber}
                </span>
              </div>
              <h3 className="text-base font-bold text-foreground mt-1">
                {isRtl ? "أهلاً بك! تم توثيق هويتك الأكاديمية بنجاح" : "Identity Verified & Paper Submission Unlocked"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                {user.statusNotes || (isRtl ? "يمكنك الآن تقديم الأوراق البحثية كاملة في مختلف مسارات مؤتمر إكسميرج 2027." : "You are authorized to submit research manuscripts across all conference tracks.")}
              </p>
            </div>
          </div>

          <Link
            href="/portal/submissions/new"
            className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isRtl ? "تقديم ورقة جديدة" : "Submit New Paper"}</span>
          </Link>
        </div>
      ) : user?.verificationStatus === "needs_correction" ? (
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/20 text-blue-400">
                {isRtl ? "مطلوب تصحيح الوثيقة" : "ACTION REQUIRED: RE-UPLOAD ID SCAN"}
              </span>
              <h3 className="text-base font-bold text-foreground mt-1">
                {isRtl ? "ملاحظة من لجنة الاعتماد والتحقق" : "Editorial Accreditation Note"}
              </h3>
              <p className="text-xs text-foreground/90 mt-1 max-w-xl font-medium">
                {user?.statusNotes || (isRtl ? "يرجى إعادة رفع صورة واضحة لبطاقة الهوية أو جواز السفر." : "Please re-upload a sharp, legible scan of your identity card.")}
              </p>
            </div>
          </div>

          <Link
            href="/portal/profile"
            className="px-5 py-2.5 rounded-lg text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>{isRtl ? "إعادة رفع الوثيقة الآن" : "Re-Upload Document"}</span>
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400">
                {isRtl ? "قيد التدقيق الإداري" : "PENDING VERIFICATION DESK"}
              </span>
              <h3 className="text-base font-bold text-foreground mt-1">
                {isRtl ? "وثيقة هويتك قيد المراجعة الإدارية" : "Identity Document Queued for Authentication"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                {user?.statusNotes || (isRtl ? "تقوم لجنة الاعتماد حالياً بمطابقة وثيقة الهوية. سيتم تفعيل تقديم الأبحاث فور الاعتماد." : "Our accreditation desk is reviewing your submitted credentials. Submission opens automatically upon approval.")}
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground shrink-0 font-medium">
            {isRtl ? "الوقت المتوقع: 12-24 ساعة" : "Typical turnaround: 12-24 hours"}
          </div>
        </div>
      )}

      {/* Checklist & Next Steps Card */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6">
        <h2 className="text-base font-bold font-display text-foreground mb-4">
          {isRtl ? "قائمة الخطوات والمراحل للمشارك" : "Author Milestones & Next Steps"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-border bg-ink-raised flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 1</span>
                {user?.verificationStatus === "approved" ? (
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <h4 className="text-xs font-bold text-foreground">
                {isRtl ? "توثيق الهوية الرسمية" : "Identity Verification"}
              </h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                {user?.verificationStatus === "approved"
                  ? (isRtl ? "تم التدقيق والاعتماد" : "Verified & Active")
                  : (isRtl ? "قيد المراجعة" : "Under review")}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-border bg-ink-raised flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                {papers.length > 0 ? (
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white/20" />
                )}
              </div>
              <h4 className="text-xs font-bold text-foreground">
                {isRtl ? "تقديم الورقة البحثية" : "Manuscript Submission"}
              </h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                {papers.length > 0
                  ? (isRtl ? `${papers.length} أوراق مقدمة` : `${papers.length} paper(s) submitted`)
                  : (isRtl ? "الموعد: 15 أيلول 2027" : "Deadline: Sept 15, 2027")}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-border bg-ink-raised flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                <span className="w-2 h-2 rounded-full bg-white/20" />
              </div>
              <h4 className="text-xs font-bold text-foreground">
                {isRtl ? "نتائج التحكيم والملاحظات" : "Peer Review Decisions"}
              </h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                {isRtl ? "الإشعار: 20 تشرين الأول 2027" : "Notification: Oct 20, 2027"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-border bg-ink-raised flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 4</span>
                <Award className="w-4 h-4 text-brand-lime" />
              </div>
              <h4 className="text-xs font-bold text-foreground">
                {isRtl ? "البطاقة وشهادة الحضور" : "Badge & Certificate"}
              </h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                {isRtl ? "متاحة فور الاعتماد" : "Available to download"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Submissions Section */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold font-display text-foreground">
            {isRtl ? "أحدث الأوراق البحثية المقدمة" : "My Recent Submissions"}
          </h2>
          <Link
            href="/portal/submissions"
            className="text-xs text-brand-lime hover:underline font-semibold flex items-center gap-1"
          >
            <span>{isRtl ? "عرض الكل" : "View All"}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {papers.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-border bg-ink-raised/50">
            <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-xs text-muted-foreground">
              {isRtl ? "لم تقم بتقديم أي ورقة بحثية حتى الآن." : "No research papers submitted yet."}
            </p>
            {user?.verificationStatus === "approved" && (
              <Link
                href="/portal/submissions/new"
                className="mt-3 inline-block px-4 py-2 rounded-lg text-xs font-semibold bg-brand-gradient text-ink-void"
              >
                {isRtl ? "تقديم ورقة الآن" : "Submit Your Paper Now"}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {papers.slice(0, 3).map((paper) => (
              <div
                key={paper.id}
                className="p-4 rounded-xl border border-border bg-ink-raised hover:border-brand-lime/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/10 text-brand-lime">
                      {paper.paperCode}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">
                      Track: {paper.trackId.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      v{paper.currentVersion}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-foreground">
                    {paper.title}
                  </h4>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 rounded text-[11px] font-bold capitalize ${
                    paper.status === "accepted" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    paper.status === "revision_required" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                    "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  }`}>
                    {paper.status.replace(/_/g, " ")}
                  </span>

                  <Link
                    href={`/portal/submissions/${paper.id}`}
                    className="p-2 rounded-lg hover:bg-white/10 text-foreground"
                    title="View Paper Details"
                  >
                    <ArrowIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notifications Section */}
      <div className="rounded-2xl border border-border bg-ink-surface p-6">
        <h2 className="text-base font-bold font-display text-foreground mb-4 flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand-lime" />
          <span>{isRtl ? "التنبيهات والإشعارات الرسمية" : "Recent Notifications"}</span>
        </h2>

        {notifications.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {isRtl ? "لا توجد إشعارات جديدة حالياً." : "No notifications at this time."}
          </p>
        ) : (
          <div className="space-y-2.5">
            {notifications.slice(0, 4).map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleMarkNotificationRead(notif.id)}
                className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  notif.isRead
                    ? "border-border bg-ink-raised/50 opacity-80"
                    : "border-brand-lime/30 bg-brand-lime/[0.03]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-foreground">
                    {isRtl ? notif.titleAr : notif.titleEn}
                  </h4>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {isRtl ? notif.messageAr : notif.messageEn}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
