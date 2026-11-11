"use client";

import React from "react";
import { useI18n } from "@/context/I18nContext";
import { ShieldCheck, Lock, FileText } from "lucide-react";

export default function PrivacyPage() {
  const { isRtl } = useI18n();

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald text-xs font-semibold mb-3">
            <Lock className="w-3.5 h-3.5" />
            <span>{isRtl ? "حماية الخصوصية والبيانات" : "DATA PROTECTION & SENSITIVE ID POLICY"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "سياسة الخصوصية وحماية وثائق الهوية" : "Privacy Policy & ID Document Protection"}
          </h1>
          <p className="mt-2 text-xs text-muted-foreground font-mono">
            Last Updated: March 2026 • Compliant with GDPR and National Personal Data Protection Laws
          </p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <section className="rounded-xl border border-border bg-ink-surface p-6">
            <h2 className="text-base font-bold text-foreground mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "1. الغرض من جمع وثائق الهوية (بطاقة الهوية أو جواز السفر)" : "1. Purpose of Sensitive ID Verification"}</span>
            </h2>
            <p>
              {isRtl
                ? "يجمع مؤتمر إكسميرج وثائق إثبات الهوية الرسمية (بطاقة الهوية الوطنية أو جواز السفر) حصرياً لأغراض التحقق من الأهلية الأكاديمية، والتحقق من عدم تكرار الحسابات الوهمية، وإصدار شهادات الحضور وخطابات الدعوة الرسمية لتأشيرة الدخول."
                : "Xmerg Conference collects government-issued identification documents (National ID or Passport) solely to establish authentic identity, prevent duplicate phantom accounts, safeguard scientific integrity, and facilitate consular visa letters."}
            </p>
          </section>

          <section className="rounded-xl border border-border bg-ink-surface p-6">
            <h2 className="text-base font-bold text-foreground mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "2. التخزين المشفر وصلاحيات الوصول الصارمة" : "2. Encryption & Restricted Administrative Access"}</span>
            </h2>
            <p>
              {isRtl
                ? "تُحفظ وثائق الهوية في مسار تخزين معزول ومشفّر بدرجة أمان عسكرية (AES-256). لا يمكن الوصول إلى هذه الملفات إلا من قِبل أعضاء لجنة الاعتماد الإداري المخولين، ويتم تسجيل وتدقيق كل عملية فتح أو معاينة للوثيقة في سجل التدقيق الأمني (Audit Log)."
                : "Identification files are stored in isolated, cryptographically restricted storage buckets (AES-256). Documents are NEVER publicly accessible and can only be inspected via short-lived signed URLs by authenticated credentialing officers. Every view action is recorded in an immutable audit ledger."}
            </p>
          </section>

          <section className="rounded-xl border border-border bg-ink-surface p-6">
            <h2 className="text-base font-bold text-foreground mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              <span>{isRtl ? "3. مدة الاحتفاظ بالبيانات والحق في الحذف" : "3. Retention Period & Right to Erasure"}</span>
            </h2>
            <p>
              {isRtl
                ? "تحتفظ أمانة المؤتمر بملفات الهوية طوال دورة المؤتمر وحتى 30 يوماً بعد انتهاء الفعاليات لإتمام إصدار الشهادات الرسمية والاعتمادات، وبعدها يتم حذف نسخ الوثائق الحساسة تلقائياً من خوادمنا. يحق للمستخدم طلب شطب بياناته في أي وقت."
                : "Sensitive identity documents are retained for the conference lifecycle and automatically scheduled for deletion 30 days post-conference. Users retain the full right under GDPR to request data erasure or export at any time via the secretariat."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
