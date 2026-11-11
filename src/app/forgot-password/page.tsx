"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { authService } from "@/services/authService";
import { XmergLogo } from "@/components/brand/XmergLogo";
import { Mail, CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const { isRtl } = useI18n();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await authService.resetPassword(email);
    setIsLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <XmergLogo size="md" showTagline={false} className="items-center" />
          <h2 className="mt-6 text-2xl font-bold font-display text-foreground">
            {isRtl ? "استعادة كلمة المرور" : "Reset Your Password"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isRtl ? "أدخل بريدك الإلكتروني المسجل وسنرسل لك رابط إعادة التعيين." : "Enter your registered email and we'll send a recovery link."}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-8 shadow-xl">
          {sent ? (
            <div className="text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-brand-emerald mx-auto" />
              <h3 className="text-sm font-bold text-foreground">
                {isRtl ? "تم إرسال رابط الاستعادة!" : "Reset Link Dispatched"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isRtl
                  ? `أرسلنا تعليمات استعادة كلمة المرور إلى ${email}. يرجى فحص صندوق الوارد.`
                  : `We sent password reset instructions to ${email}. Please check your inbox.`}
              </p>
              <div className="pt-4">
                <Link
                  href="/login"
                  className="w-full py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void block text-center"
                >
                  {isRtl ? "العودة لتسجيل الدخول" : "Return to Sign In"}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  {isRtl ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute start-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="researcher@institution.edu"
                    className="w-full ps-10 pe-4 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-opacity disabled:opacity-50"
              >
                {isLoading ? (isRtl ? "جاري الإرسال..." : "Dispatching...") : (isRtl ? "إرسال رابط الاستعادة" : "Send Recovery Link")}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          <Link href="/login" className="text-brand-lime hover:underline font-semibold">
            {isRtl ? "← العودة لصفحة تسجيل الدخول" : "← Back to Login"}
          </Link>
        </p>
      </div>
    </div>
  );
}
