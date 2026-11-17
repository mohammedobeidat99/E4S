"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, LogIn, AlertCircle, Eye, EyeOff, ShieldCheck, Shield } from "lucide-react";

export default function LoginPage() {
  const { isRtl, t } = useI18n();
  const { user, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Auto-redirect if already authenticated as administrator
  useEffect(() => {
    if (user) {
      const userRoles = (user as { roles?: string[] }).roles;
      const roleStr = String(user.role || "");
      const isAdmin =
        roleStr === "admin" ||
        roleStr === "super_admin" ||
        roleStr === "administrator" ||
        (Array.isArray(userRoles) && userRoles.some((r) => ["admin", "super_admin", "administrator"].includes(r))) ||
        user.email.toLowerCase() === "e4s.xmergllc@gmail.com";

      if (isAdmin) {
        const search = typeof window !== "undefined" ? window.location.search : "";
        const redirectParam = new URLSearchParams(search).get("redirect");
        router.replace(redirectParam && redirectParam.startsWith("/admin") ? redirectParam : "/admin");
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const u = await login(email, password);
      const userRoles = (u as { roles?: string[] }).roles;
      const roleStr = String(u.role || "");
      const isAdmin =
        roleStr === "admin" ||
        roleStr === "super_admin" ||
        roleStr === "administrator" ||
        (Array.isArray(userRoles) && userRoles.some((r) => ["admin", "super_admin", "administrator"].includes(r))) ||
        u.email.toLowerCase() === "e4s.xmergllc@gmail.com";

      const search = typeof window !== "undefined" ? window.location.search : "";
      const redirectParam = new URLSearchParams(search).get("redirect");

      if (isAdmin) {
        router.push(redirectParam && redirectParam.startsWith("/admin") ? redirectParam : "/admin");
      } else {
        router.push(redirectParam && !redirectParam.startsWith("/admin") ? redirectParam : "/portal");
      }
    } catch (err: any) {
      setErrorMsg(err.message || (isRtl ? "تعذر تسجيل الدخول. يرجى التحقق من صحة البريد وكلمة المرور." : "Failed to sign in. Please check your credentials."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background transition-colors duration-200">
      <div className="w-full max-w-md space-y-6">
        {/* Header Block */}
        <div className="text-center">
          <div className="w-13 h-13 rounded-2xl bg-brand-lime/10 border border-brand-lime/25 text-brand-lime flex items-center justify-center mx-auto mb-4 p-3 inline-flex shadow-sm">
            <Lock className="w-6 h-6" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-foreground tracking-tight">
            {isRtl ? "تسجيل دخول الباحثين والمؤلفين" : "Researcher & Author Sign-In"}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
            {isRtl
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

        {/* Main Card Form */}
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
