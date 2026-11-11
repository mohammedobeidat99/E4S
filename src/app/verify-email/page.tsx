"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { XmergLogo } from "@/components/brand/XmergLogo";
import { MailCheck, ArrowRight, ArrowLeft } from "lucide-react";

export default function VerifyEmailPage() {
  const { isRtl } = useI18n();

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <XmergLogo size="md" showTagline={false} className="items-center" />

        <div className="rounded-2xl border border-border bg-ink-surface p-8 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-brand-lime/10 border border-brand-lime/30 flex items-center justify-center text-brand-lime mx-auto mb-4">
            <MailCheck className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-bold font-display text-foreground">
            {isRtl ? "تأكيد البريد الإلكتروني" : "Verify Your Email Address"}
          </h2>

          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            {isRtl
              ? "تم إرسال رسالة تحقق إلى بريدك الإلكتروني. تم تأكيد الحساب التجريبي تلقائياً في البيئة الحالية."
              : "A verification token has been dispatched. Demo accounts are automatically authenticated in mock mode."}
          </p>

          <div className="mt-6">
            <Link
              href="/portal"
              className="w-full py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void block text-center hover:opacity-95 transition-opacity"
            >
              {isRtl ? "المتابعة إلى بوابة الباحث" : "Proceed to Author Portal"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
