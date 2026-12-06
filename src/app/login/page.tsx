"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { firebaseAuthService } from "@/services/authService";
import {
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Shield,
  Clock,
  XCircle,
  FileText,
  LogOut,
  ArrowRight,
  ArrowLeft,
  Building,
} from "lucide-react";

export default function LoginPage() {
  const { isRtl, t } = useI18n();
  const { user, login, logout } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // If user is already authenticated in Firebase Auth and was bounced to /login?redirect=/portal/...
  // due to an expired __session cookie, immediately refresh the token cookie and return them seamlessly.
  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const redirectParam = new URLSearchParams(window.location.search).get("redirect");
    if (
      redirectParam &&
      redirectParam.startsWith("/portal") &&
      !redirectParam.startsWith("//")
    ) {
      firebaseAuthService
        .refreshIdToken(true)
        .then((token) => {
          if (token) {
            window.location.assign(redirectParam);
          }
        })
        .catch(() => {});
    }
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const signedInProfile = await login(email, password);
      const search = typeof window !== "undefined" ? window.location.search : "";
      const redirectParam = new URLSearchParams(search).get("redirect");
      const userRole = String(signedInProfile?.role || "").toLowerCase();
      const userRoles = ((signedInProfile as { roles?: string[] } | null)?.roles || []).map((r) =>
        r.toLowerCase()
      );
      const isExhibitor =
        userRole === "exhibitor" ||
        (userRole !== "sponsor" && userRoles.includes("exhibitor"));
      const isSponsor =
        userRole === "sponsor" ||
        (!isExhibitor && userRoles.includes("sponsor"));
      const defaultPortal = isExhibitor
        ? "/portal/exhibitor"
        : isSponsor
        ? "/portal/sponsor"
        : "/portal";
      const safeTarget =
        redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//") && !redirectParam.startsWith("/admin")
          ? redirectParam
          : defaultPortal;
      window.location.assign(safeTarget);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          "Failed to sign in. Please check your credentials."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-[78vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background transition-colors duration-200">
      <div className="w-full max-w-md space-y-6">
        {/* Header Block */}
        <div className="text-center">
          <div className="w-13 h-13 rounded-2xl bg-brand-lime/10 border border-brand-lime/25 text-brand-lime flex items-center justify-center mx-auto mb-4 p-3 inline-flex shadow-sm">
            {user ? <ShieldCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-foreground tracking-tight">
            {user
              ? isRtl
                ? "حسابك مسجل دخول حالياً"
                : "Active Account Session"
              : isRtl
              ? "تسجيل دخول الباحثين والمشاركين"
              : "Researcher & Author Sign-In"}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
            {user
              ? isRtl
                ? "تفاصيل وحالة حسابك الحالي في مؤتمر E4S الدولي 2027"
                : "Your current account credentials and accreditation status for E4S 2027"
              : isRtl
              ? "الدخول المخصص لبوابة الباحثين لإدارة الأوراق العلمية ومتابعة نتائج التحكيم"
              : "Dedicated access for authors to submit manuscripts and monitor peer review outcomes"}
          </p>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {/* If user is ALREADY authenticated: show rich status card */}
        {user ? (
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl space-y-5 animate-in fade-in duration-200">
            {/* Status Pill & User Intro */}
            <div className="text-center pb-2 border-b border-border/70">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase border mb-3 ${
                  user.verificationStatus === "approved"
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                    : user.verificationStatus === "rejected"
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                    : user.verificationStatus === "needs_correction"
                    ? "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
                    : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current shrink-0" />
                <span>{t(`status.${user.verificationStatus}`)}</span>
              </span>

              <h2 className="text-lg font-bold font-display text-foreground">
                {user.fullName}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{user.email}</p>
            </div>

            {/* Account Metadata Grid */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 text-xs text-start space-y-2.5">
              <div className="flex justify-between items-center pb-2 border-b border-border/60">
                <span className="text-muted-foreground">{isRtl ? "الصفة والدور:" : "Role:"}</span>
                <span className="font-bold text-brand-lime uppercase tracking-wider">{user.role}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border/60">
                <span className="text-muted-foreground">{isRtl ? "المؤسسة / الجامعة:" : "Institution:"}</span>
                <span className="font-semibold text-foreground truncate max-w-[200px]">
                  {user.institution || "—"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">{isRtl ? "حالة التدقيق:" : "Verification:"}</span>
                <span
                  className={`font-bold ${
                    user.verificationStatus === "approved"
                      ? "text-emerald-500"
                      : user.verificationStatus === "rejected"
                      ? "text-rose-500"
                      : user.verificationStatus === "needs_correction"
                      ? "text-blue-400"
                      : "text-amber-500"
                  }`}
                >
                  {user.verificationStatus === "approved"
                    ? isRtl ? "معتمد وموثق رسمي" : "Verified & Approved"
                    : user.verificationStatus === "rejected"
                    ? isRtl ? "مرفوض من الإدارة" : "Rejected by Secretariat"
                    : user.verificationStatus === "needs_correction"
                    ? isRtl ? "مطلوب تصحيح الوثيقة" : "Correction Needed"
                    : isRtl ? "قيد التدقيق الإداري" : "Pending Verification Desk"}
                </span>
              </div>
            </div>

            {/* Status Context & Reason Note */}
            <div
              className={`p-3.5 rounded-xl text-xs text-start border leading-relaxed ${
                user.verificationStatus === "approved"
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                  : user.verificationStatus === "rejected"
                  ? "bg-rose-500/10 border-rose-500/25 text-rose-400"
                  : user.verificationStatus === "needs_correction"
                  ? "bg-blue-500/10 border-blue-500/25 text-blue-400"
                  : "bg-amber-500/10 border-amber-500/25 text-amber-400"
              }`}
            >
              <span className="font-bold block mb-1">
                {user.verificationStatus === "approved"
                  ? isRtl ? "تهانينا! الحساب معتمد بالكامل" : "Accreditation Confirmed"
                  : user.verificationStatus === "rejected"
                  ? isRtl ? "سبب رفض الاعتماد من الإدارة:" : "Rejection Reason from Directorate:"
                  : user.verificationStatus === "needs_correction"
                  ? isRtl ? "ملاحظة لجنة التدقيق:" : "Accreditation Correction Note:"
                  : isRtl ? "إشعار التدقيق الإداري:" : "Administrative Verification Notice:"}
              </span>
              <span>
                {user.statusNotes ||
                  (user.verificationStatus === "approved"
                    ? isRtl
                      ? "تم توثيق هويتك الأكاديمية بنجاح ومطابقتها مع سجلات المؤتمر الرسمية. يمكنك الآن تقديم الأوراق البحثية كاملة."
                      : "Your identity credentials have been authenticated. Manuscript submission is fully unlocked."
                    : user.verificationStatus === "rejected"
                    ? isRtl
                      ? "لم تطابق الوثائق المرفوعة معايير المؤتمر. يرجى التواصل مع إدارة المؤتمر."
                      : "The submitted documents did not meet verification criteria."
                    : isRtl
                    ? "طلبك قيد المراجعة والتدقيق الإداري من قِبل الأمانة العامة. ستصلك رسالة بالبريد الإلكتروني فور الاعتماد."
                    : "Your credentials are queued for review by the secretariat. You will receive an email upon approval.")}
              </span>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              <Link
                href={
                  user.role === "exhibitor"
                    ? "/portal/exhibitor"
                    : user.role === "sponsor"
                    ? "/portal/sponsor"
                    : "/portal"
                }
                className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>
                  {user.role === "exhibitor"
                    ? "Go to Exhibitor Portal"
                    : user.role === "sponsor"
                    ? "Go to Sponsor Portal"
                    : isRtl
                    ? "الانتقال إلى لوحة المشارك والباحث"
                    : "Go to Participant & Author Portal"}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => logout()}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isRtl ? "تسجيل الخروج والدخول بحساب آخر" : "Sign Out & Switch Account"}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Main Card Form for unauthenticated visitors */
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-xs font-semibold text-foreground/90 mb-1.5">
                  {isRtl ? "البريد الإلكتروني للباحث" : "Author Email Address"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute start-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="author@institution.edu"
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-border bg-background hover:border-border/80 text-foreground text-xs sm:text-sm focus:border-brand-lime focus:ring-2 focus:ring-brand-lime/20 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-foreground/90">
                    {isRtl ? "كلمة المرور" : "Password"}
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-brand-lime hover:underline transition-colors"
                  >
                    {isRtl ? "نسيت كلمة المرور؟" : "Forgot Password?"}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute start-3.5 top-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full ps-10 pe-11 py-2.5 rounded-xl border border-border bg-background hover:border-border/80 text-foreground text-xs sm:text-sm focus:border-brand-lime focus:ring-2 focus:ring-brand-lime/20 focus:outline-none transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3.5 top-3 text-muted-foreground hover:text-foreground transition-colors p-0.5"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span>{t("ui.loading")}</span>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>{isRtl ? "تسجيل الدخول إلى البوابة" : "Sign In to Portal"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* New Account Registration Callout */}
            <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
              <span>{isRtl ? "ليس لديك حساب باحث حتى الآن؟" : "Don't have a researcher account?"}</span>{" "}
              <Link
                href="/register"
                className="font-bold text-brand-lime hover:underline transition-colors inline-block ms-1"
              >
                {isRtl ? "إنشاء حساب وتوثيق الهوية ←" : "Register and verify your ID →"}
              </Link>
            </div>
          </div>
        )}

        {/* Dedicated Admin Link */}
        <div className="text-center pt-2">
          <Link
            href="/admin"
            className="text-[11px] text-muted-foreground/75 hover:text-amber-500 transition-colors inline-block"
          >
            <span>{isRtl ? "لوحة الإدارة الرئيسية للمنظمين ←" : "Conference Organizers Admin Portal →"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
