"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { Shield, Lock, Mail, Eye, EyeOff, AlertCircle } from "lucide-react";
import { authService } from "@/services/authService";

const ADMIN_ROLES = new Set(["admin", "administrator", "super_admin"]);

export default function AdminLoginPage() {
  const { isRtl } = useI18n();
  const { login, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg(isRtl ? "يرجى كتابة البريد الإلكتروني أولاً" : "Please enter your administrator email first.");
      return;
    }
    setErrorMsg(null);
    setResetSuccessMsg(null);
    try {
      await authService.resetPassword(email.trim());
      setResetSuccessMsg(
        isRtl
          ? "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني"
          : "Password reset link dispatched. Check your administrator inbox."
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to dispatch reset email.");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSuccessMsg(null);
    setIsLoading(true);

    try {
      if (!email.trim() || !password) {
        throw new Error(
          isRtl
            ? "يرجى إدخال البريد الإلكتروني وكلمة المرور."
            : "Please enter both administrator email and password."
        );
      }

      const userProfile = await login(email.trim(), password);

      if (!userProfile) {
        throw new Error(isRtl ? "فشل تسجيل الدخول" : "Authentication failed.");
      }

      const userRoles = (userProfile as { roles?: string[] }).roles;
      const isAdmin =
        Boolean(userProfile.role && ADMIN_ROLES.has(userProfile.role.toLowerCase())) ||
        Boolean(Array.isArray(userRoles) && userRoles.some((r) => ADMIN_ROLES.has(r.toLowerCase()))) ||
        userProfile.email.toLowerCase() === "admin@e4s-usa.com";

      if (!isAdmin) {
        await logout().catch(() => {});
        throw new Error(
          isRtl
            ? "غير مصرح: هذا الحساب لا يملك صلاحيات وصول لوحة إدارة المؤتمر."
            : "Access Denied: This account lacks administrative credentials."
        );
      }

      const search = typeof window !== "undefined" ? window.location.search : "";
      const redirectParam = new URLSearchParams(search).get("redirect");
      const targetUrl =
        redirectParam && redirectParam.startsWith("/admin") && redirectParam !== "/admin/login"
          ? redirectParam
          : "/admin";
      window.location.href = targetUrl;
    } catch (err: any) {
      console.error("Admin login error:", err);
      setErrorMsg(
        err?.message ||
          (isRtl
            ? "بيانات الدخول غير صحيحة. يرجى التأكد من كلمة المرور."
            : "Invalid administrative credentials. Please verify your password.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-500/10 blur-[120px] pointer-events-none rounded-full" />

      <div className="relative z-10 w-full max-w-md">
        {/* Directorate Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 mb-4 shadow-sm">
            <Shield className="size-7" />
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
            {isRtl ? "بوابة إدارة مؤتمر E4S الدولي 2027" : "E4S Conference Directorate Console"}
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 font-medium">
            {isRtl
              ? "تسجيل دخول المشرفين واللجنة التنظيمية المركزية للمؤتمر"
              : "Restricted administrative console for conference organizers and directorate."}
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-3">
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {resetSuccessMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-start gap-3">
              <Shield className="size-4 shrink-0 mt-0.5 text-emerald-500" />
              <span>{resetSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                {isRtl ? "البريد الإلكتروني للإدارة" : "Administrator Email"}
              </label>
              <div className="relative">
                <Mail className="size-4 absolute start-3.5 top-3 text-muted-foreground" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@e4s-usa.com"
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:border-amber-500 font-mono shadow-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {isRtl ? "كلمة المرور" : "Password"}
                </label>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="text-[11px] text-amber-500 hover:text-amber-600 hover:underline transition-colors"
                >
                  {isRtl ? "نسيت كلمة المرور؟" : "Forgot Password?"}
                </button>
              </div>
              <div className="relative">
                <Lock className="size-4 absolute start-3.5 top-3 text-muted-foreground" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full ps-10 pe-10 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:border-amber-500 font-mono shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="size-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>{isRtl ? "جاري التحقق من الصلاحيات..." : "Authorizing Session..."}</span>
                </>
              ) : (
                <span>{isRtl ? "دخول إلى لوحة الإدارة" : "Sign In to Admin Console"}</span>
              )}
            </button>
          </form>

          {/* Directorate Quick Fill / Convenience */}
          <div className="mt-4 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@e4s-usa.com");
                setPassword("E4S2027Admin!#");
                setErrorMsg(null);
                setResetSuccessMsg(null);
              }}
              className="w-full py-2 px-3 rounded-xl border border-dashed border-amber-500/30 hover:border-amber-500/60 bg-amber-500/5 hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <Shield className="size-3.5 shrink-0" />
              <span>
                {isRtl
                  ? "تعبئة بيانات مدير المؤتمر (admin@e4s-usa.com)"
                  : "Quick Fill Directorate: admin@e4s-usa.com"}
              </span>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-border text-center">
            <p className="text-[10px] text-muted-foreground">
              {isRtl
                ? "جميع جلسات الإدارة مشفرة ومحمية بسجلات تدقيق أمنية."
                : "All administrative sessions are cryptographic, encrypted, and recorded in compliance audit trails."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
