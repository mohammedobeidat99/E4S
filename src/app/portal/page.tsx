"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { notificationService } from "@/services/notificationService";
import { authService } from "@/services/authService";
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
  XCircle,
  ArrowRight,
  ArrowLeft,
  Upload,
  Calendar,
  Building2,
  Shield,
  Layers,
  Sparkles,
  QrCode,
  MapPin,
  ExternalLink,
  Mail,
  Send,
} from "lucide-react";

export default function PortalOverviewPage() {
  const { isRtl, t } = useI18n();
  const { user, role } = useAuth();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [papers, setPapers] = useState<Paper[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);

  const activeRole = (role || user?.role || "author") as string;

  const handleResendEmail = async () => {
    setIsResendingEmail(true);
    try {
      await authService.resendEmailVerification();
      setEmailSentSuccess(true);
      setTimeout(() => setEmailSentSuccess(false), 5000);
    } catch (e) {
      console.error("Failed to resend email", e);
    } finally {
      setIsResendingEmail(false);
    }
  };

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      try {
        if (activeRole === "reviewer") {
          const pRes = await paperService.listPapers({ reviewerId: user.id });
          setPapers(pRes.papers);
        } else if (activeRole === "author" || activeRole === "student_competitor" || activeRole === "startup_participant") {
          const pRes = await paperService.listPapers({ authorId: user.id });
          setPapers(pRes.papers);
        }

        const nRes = await notificationService.getNotifications(user.id);
        setNotifications(nRes);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user, activeRole]);

  const handleMarkNotificationRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  return (
    <div className="space-y-6">
      {/* Email Verification Step Banner (Hidden once email is verified OR account is approved by Directorate) */}
      {user && !user.isEmailVerified && user.verificationStatus !== "approved" && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400">
                  {isRtl ? "المرحلة الأولى: التحقق من البريد" : "PHASE 1: EMAIL VERIFICATION"}
                </span>
                <span className="text-xs text-muted-foreground font-mono">{user.email}</span>
              </div>
              <h4 className="text-sm font-bold text-foreground mt-1">
                {isRtl ? "يرجى تأكيد بريدك الإلكتروني" : "Please verify your email address"}
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                {isRtl
                  ? "تم إرسال رابط تأكيد من Firebase إلى بريدك الإلكتروني. يرجى الضغط على الرابط في الرسالة لتأكيد الحساب وإكمال متطلبات الاعتماد."
                  : "A verification link was sent to your email by Firebase. Please click the link to confirm account ownership."}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            {emailSentSuccess ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRtl ? "تم إرسال الرابط مجدداً!" : "Link resent!"}</span>
              </span>
            ) : (
              <button
                onClick={handleResendEmail}
                disabled={isResendingEmail}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-amber-500/30 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 transition-colors flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isResendingEmail
                    ? (isRtl ? "جارِ الإرسال..." : "Sending...")
                    : (isRtl ? "إعادة إرسال الرابط" : "Resend Link")}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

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
                  {isRtl ? "تم الاعتماد والتوثيق" : "IDENTITY AUTHENTICATED"}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  {user.idDocument.documentNumber}
                </span>
              </div>
              <h3 className="text-base font-bold text-foreground mt-1">
                {isRtl ? "أهلاً بك! تم توثيق هويتك بنجاح" : "Identity Verified & Permissions Active"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
                {user.statusNotes || (isRtl ? "حسابك معتمد رسمياً من أمانة المؤتمر ويمكنك استخدام كافة خدمات دورك الأكاديمي والتنظيمي." : "Your profile has been officially authenticated by the Secretariat with active role permissions.")}
              </p>
            </div>
          </div>

          {(activeRole === "author" || activeRole === "student_competitor" || activeRole === "startup_participant") && (
            <Link
              href="/portal/submissions/new"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isRtl ? "تقديم ورقة / مشروع جديد" : "Submit New Paper / Project"}</span>
            </Link>
          )}

          {activeRole === "attendee" && (
            <Link
              href="/portal/badge"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              <span>{isRtl ? "عرض بطاقة الدخول ورمز QR" : "View Entry Pass & QR"}</span>
            </Link>
          )}

          {activeRole === "reviewer" && (
            <Link
              href="/portal/submissions"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>{isRtl ? "مراجعة الأبحاث المسندة" : "Review Assigned Papers"}</span>
            </Link>
          )}

          {activeRole === "sponsor" && (
            <Link
              href="/portal/sponsor"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <Award className="w-4 h-4" />
              <span>{isRtl ? "إدارة باقات الرعاية" : "Manage Sponsorship"}</span>
            </Link>
          )}

          {activeRole === "exhibitor" && (
            <Link
              href="/portal/exhibitor"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <Building2 className="w-4 h-4" />
              <span>{isRtl ? "إدارة الجناح والعارضين" : "Manage Exhibitor Booth"}</span>
            </Link>
          )}

          {(activeRole === "admin" || activeRole === "administrator") && (
            <Link
              href="/admin"
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
            >
              <Shield className="w-4 h-4" />
              <span>{isRtl ? "لوحة الإدارة العامة" : "Open Admin Console"}</span>
            </Link>
          )}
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
      ) : user?.verificationStatus === "rejected" ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 shrink-0">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/20 text-rose-400">
                  {isRtl ? "تم رفض الاعتماد" : "VERIFICATION REJECTED"}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  {user.idDocument.documentNumber}
                </span>
              </div>
              <h3 className="text-base font-bold text-foreground mt-1">
                {isRtl ? "تم رفض اعتماد الهوية من قِبل إدارة المؤتمر" : "Identity Verification Declined by Secretariat"}
              </h3>
              <p className="text-xs text-rose-400/90 mt-1 max-w-xl font-medium">
                <span className="font-bold">{isRtl ? "سبب الرفض: " : "Reason: "}</span>
                {user.statusNotes || (isRtl ? "المستندات المقدمة غير مطابقة للشروط أو غير صالحة." : "Submitted credentials did not meet conference criteria.")}
              </p>
            </div>
          </div>

          <Link
            href="/portal/profile"
            className="px-5 py-2.5 rounded-lg text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white transition-all shrink-0 text-center flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>{isRtl ? "تحديث ورفع وثائق جديدة" : "Update & Resubmit ID"}</span>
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
                {user?.statusNotes || (isRtl ? "تقوم لجنة الاعتماد حالياً بمطابقة وثيقة الهوية. سيتم تفعيل كافة الصلاحيات فور الاعتماد." : "Our accreditation desk is reviewing your submitted credentials. Permissions unlock automatically upon approval.")}
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground shrink-0 font-medium">
            {isRtl ? "الوقت المتوقع: 12-24 ساعة" : "Typical turnaround: 12-24 hours"}
          </div>
        </div>
      )}

      {/* Role-Specific Dashboard Content */}

      {/* 1. ATTENDEE VIEW */}
      {activeRole === "attendee" && (
        <div className="space-y-6">
          {/* Attendee Milestones */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-bold font-display text-foreground mb-4">
              {isRtl ? "مراحل المشاركة في المؤتمر" : "Conference Delegate Milestones"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 1</span>
                  {user?.verificationStatus === "approved" ? (
                    <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-500" />
                  )}
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "توثيق الهوية" : "Identity Verification"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {user?.verificationStatus === "approved" ? (isRtl ? "معتمد رسمياً" : "Verified & Active") : (isRtl ? "قيد التدقيق" : "Under review")}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                  <Calendar className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "استكشاف الجلسات" : "Explore Program"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "4 مسارات تخصصية" : "4 Specialized Tracks"}</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                  <QrCode className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "بطاقة الدخول ورمز QR" : "Digital Entry Pass"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "جاهزة للتحميل" : "Ready to display"}</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 4</span>
                  <Award className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "شهادة الحضور الرقمية" : "Attendance Certificate"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "تصدر بعد ختام المؤتمر" : "Issued after closing"}</p>
              </div>
            </div>
          </div>

          {/* Attendee Quick Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-lime/10 text-brand-lime flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "جدول وبرنامج الجلسات العلمية" : "Conference Program & Timetable"}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {isRtl
                    ? "تصفح الجلسات الرئيسية، وحلقات النقاش، وورش العمل في مجالات الطاقة، الهندسة، البيئة، والاستدامة."
                    : "Browse keynotes, panel discussions, and workshops across Energy, Engineering, Environment, and Sustainability."}
                </p>
              </div>
              <Link
                href="/schedule"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all text-center justify-center"
              >
                <span>{isRtl ? "استعراض البرنامج الكامل" : "View Full Schedule"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-emerald/10 text-brand-emerald flex items-center justify-center mb-3">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "تصريح الدخول ورمز QR الإلكتروني" : "Digital Entry Badge & QR Code"}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {isRtl
                    ? "بطاقتك الرسمية للدخول عبر بوابات المؤتمر وقاعات الجلسات. يمكنك تحميلها كملف PDF وحفظها في محفظة الهاتف."
                    : "Your official credential for conference halls, keynotes, and lunch halls. Ready to download as PDF."}
                </p>
              </div>
              <Link
                href="/portal/badge"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-border bg-muted hover:bg-muted/80 text-foreground transition-all text-center justify-center"
              >
                <span>{isRtl ? "عرض البطاقة والرمز" : "View Badge & QR"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. REVIEWER VIEW */}
      {activeRole === "reviewer" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-bold font-display text-foreground mb-4">
              {isRtl ? "مراحل مسار التحكيم الأكاديمي المزدوج" : "Double-Blind Review Milestones"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 1</span>
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "اعتماد المحكم الأكاديمي" : "Reviewer Appointment"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "معتمد في الهيئة العلمية" : "Editorial Board Active"}</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                  <FileText className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "الأبحاث المسندة" : "Assigned Manuscripts"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {papers.length > 0 ? `${papers.length} ${isRtl ? "أبحاث مسندة" : "manuscripts"}` : (isRtl ? "بانتظار الإسناد" : "Awaiting assignment")}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "التقييم وسلالم الدرجات" : "Rubric Scoring"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "معايير الأصالة والمنهجية" : "Novelty & Methodology"}</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 4</span>
                  <Award className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">{isRtl ? "التوصية العلمية النهائية" : "Editorial Verdict"}</h4>
                <p className="text-[11px] text-muted-foreground mt-1">{isRtl ? "قبول، تعديل، أو رفض" : "Accept, Revise, Reject"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "أوراق التحكيم المسندة إليك" : "Your Assigned Manuscripts"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRtl ? "تحكيم مزدوج مع حجب أسماء المؤلفين ومؤسساتهم لضمان الحيادية الكاملة." : "Double-blind review workspace with author identifiers blinded."}
                </p>
              </div>
              <Link
                href="/portal/submissions"
                className="text-xs text-brand-lime hover:underline font-semibold flex items-center gap-1"
              >
                <span>{isRtl ? "فتح مساحة التحكيم" : "Open Review Desk"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            {papers.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-border bg-muted/20">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-xs text-muted-foreground">
                  {isRtl ? "لا توجد أبحاث مسندة إليك حالياً. ستقوم لجنة التحرير بتوزيع الأوراق وفق تخصصك الدقيق." : "No manuscripts currently assigned to your review queue."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {papers.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-border bg-muted/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                          {p.paperCode}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">
                          {p.trackId.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground">{p.title}</h4>
                    </div>
                    <Link
                      href={`/portal/submissions/${p.id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-lime text-ink-void hover:opacity-95"
                    >
                      {isRtl ? "تقييم الورقة" : "Score Paper"}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3A. SPONSOR VIEW */}
      {activeRole === "sponsor" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-bold font-display text-foreground mb-4">
              Sponsorship Milestones
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 1</span>
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Sponsorship Tier</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Select &amp; Activate Package</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                  <Building2 className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Brand Assets &amp; Logo</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Program &amp; Website Recognition</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                  <Award className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Delegation &amp; VIP Passes</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Executive &amp; Gala Seating</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 4</span>
                  <Sparkles className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Conference Presence</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Keynote &amp; Networking Visibility</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-lime/10 text-brand-lime flex items-center justify-center mb-3">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  Sponsorship Packages &amp; Hub
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Select or upgrade your sponsorship tier (Diamond, Platinum, Gold, Silver, Academic, or Institutional), manage organization branding, and track invoices.
                </p>
              </div>
              <Link
                href="/portal/sponsor"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all text-center justify-center"
              >
                <span>Open Sponsor Hub</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-emerald/10 text-brand-emerald flex items-center justify-center mb-3">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  Sponsor Delegation Passes
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Issue and download official entry passes and VIP credentials for your sponsoring organization&apos;s delegates.
                </p>
              </div>
              <Link
                href="/portal/badge"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-border bg-muted hover:bg-muted/80 text-foreground transition-all text-center justify-center"
              >
                <span>Manage Passes</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3B. EXHIBITOR VIEW */}
      {activeRole === "exhibitor" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-bold font-display text-foreground mb-4">
              Exhibition &amp; Booth Milestones
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 1</span>
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Booth Package</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Select Booth &amp; Add-Ons</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                  <Building2 className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Showcase Profile</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Logo, Bio &amp; Demo Details</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                  <Award className="w-4 h-4 text-brand-emerald" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Booth Staff Passes</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Assign Exhibitor Team</p>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 4</span>
                  <Sparkles className="w-4 h-4 text-brand-lime" />
                </div>
                <h4 className="text-xs font-bold text-foreground">On-Site Exhibition</h4>
                <p className="text-[11px] text-muted-foreground mt-1">Product Demos &amp; Leads</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-lime/10 text-brand-lime flex items-center justify-center mb-3">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  Exhibitor Booth &amp; Packages Hub
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Book your exhibition booth (Premier, Standard, University, Career Fair, Startup, or Virtual), select add-ons, and manage your booth profile.
                </p>
              </div>
              <Link
                href="/portal/exhibitor"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all text-center justify-center"
              >
                <span>Open Exhibitor Booth Hub</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-emerald/10 text-brand-emerald flex items-center justify-center mb-3">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  Exhibitor Passes &amp; Badges
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Download official exhibition hall credentials and QR entry passes for your booth representatives.
                </p>
              </div>
              <Link
                href="/portal/badge"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-border bg-muted hover:bg-muted/80 text-foreground transition-all text-center justify-center"
              >
                <span>Manage Exhibitor Passes</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 4. AUTHOR / STUDENT COMPETITOR / STARTUP VIEW */}
      {(activeRole === "author" || activeRole === "student_competitor" || activeRole === "startup_participant") && (
        <div className="space-y-6">
          {/* Checklist & Next Steps Card */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-bold font-display text-foreground mb-4">
              {activeRole === "author"
                ? (isRtl ? "قائمة الخطوات والمراحل للمؤلف والباحث" : "Author Milestones & Next Steps")
                : (isRtl ? "مراحل مسابقة الابتكار وريادة الأعمال" : "Innovation & Startup Competition Milestones")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col justify-between">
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

              <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 2</span>
                    {papers.length > 0 ? (
                      <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-foreground/20" />
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-foreground">
                    {activeRole === "author"
                      ? (isRtl ? "تقديم الورقة البحثية" : "Manuscript Submission")
                      : (isRtl ? "تقديم العرض والنموذج" : "Pitch Deck & Prototype")}
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {papers.length > 0
                      ? (isRtl ? `${papers.length} أوراق مقدمة` : `${papers.length} submission(s) active`)
                      : (isRtl ? "الموعد: 15 أيلول 2027" : "Deadline: Sept 15, 2027")}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">Step 3</span>
                    <span className="w-2 h-2 rounded-full bg-foreground/20" />
                  </div>
                  <h4 className="text-xs font-bold text-foreground">
                    {isRtl ? "نتائج التحكيم والملاحظات" : "Peer Review Decisions"}
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {isRtl ? "الإشعار: 20 تشرين الأول 2027" : "Notification: Oct 20, 2027"}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col justify-between">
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
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold font-display text-foreground">
                {activeRole === "author"
                  ? (isRtl ? "أحدث الأوراق البحثية المقدمة" : "My Recent Submissions")
                  : (isRtl ? "مشاريعي ومشاركاتي في التحدي" : "My Competition Submissions")}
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
              <div className="p-8 text-center rounded-xl border border-border bg-muted/20">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-xs text-muted-foreground">
                  {isRtl ? "لم تقم بتقديم أي ورقة بحثية حتى الآن." : "No manuscripts submitted yet."}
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
                    className="p-4 rounded-xl border border-border bg-muted/30 hover:border-brand-lime/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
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
                        className="p-2 rounded-lg hover:bg-muted text-foreground"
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
        </div>
      )}

      {/* 5. ADMINISTRATOR VIEW */}
      {(activeRole === "admin" || activeRole === "administrator") && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-brand-emerald/30 bg-brand-emerald/5 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/20 text-brand-emerald">
                {isRtl ? "صلاحيات الإدارة والتحكم الكامل" : "EXECUTIVE CONTROL ACTIVE"}
              </span>
              <h2 className="text-xl font-bold font-display text-foreground mt-2">
                {isRtl ? "لوحة الإدارة والتحكم بمؤتمر إكسميرج الدولي 2027" : "E4S 2027 Executive Administration Center"}
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                {isRtl
                  ? "بصفتك مديراً للنظام، يمكنك إدارة المستخدمين وتدقيق الهويات، ومتابعة التحكيم المزدوج، وبرنامج الجلسات وإعدادات المؤتمر كاملة من لوحة التحكم الرئيسية."
                  : "As an administrator, access the dedicated Admin Console to manage users, verify IDs, oversee double-blind reviews, configure CMS blocks, and track audit logs."}
              </p>
            </div>

            <Link
              href="/admin"
              className="px-6 py-3 rounded-xl text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all shrink-0 flex items-center justify-center gap-2 shadow-lg"
            >
              <Shield className="w-4 h-4" />
              <span>{isRtl ? "فتح لوحة الإدارة (Admin Console) ←" : "Enter Admin Console →"}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Notifications Section (Common to all roles) */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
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
                    ? "border-border bg-muted/30 opacity-80"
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
