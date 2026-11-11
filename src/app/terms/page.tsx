"use client";

import React from "react";
import { useI18n } from "@/context/I18nContext";
import { ShieldCheck, FileCheck, AlertTriangle } from "lucide-react";

export default function TermsPage() {
  const { isRtl } = useI18n();

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <FileCheck className="w-3.5 h-3.5" />
            <span>{isRtl ? "الشروط والأحكام" : "TERMS & CONDITIONS"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "شروط المشاركة وتقديم الأبحاث" : "Conference Terms & Submission Policies"}
          </h1>
          <p className="mt-2 text-xs text-muted-foreground font-mono">
            Xmerg Conference — 1st Edition • Effective: 2026
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <div className="rounded-xl border border-border bg-ink-surface p-6">
            <h2 className="text-base font-bold text-foreground mb-2">
              {isRtl ? "1. إقرار أصالة الأبحاث وعدم الانتحال العلمي" : "1. Originality & Non-Plagiarism Declaration"}
            </h2>
            <p>
              {isRtl
                ? "يقر المؤلف بأن الورقة البحثية المقدمة تمثل عملاً أصلياً غير منشور سابقاً ولم يتم تقديمه إلى أي مؤتمر أو مجلة أخرى بالتزامن. تخضع جميع الأوراق لفحص الاقتباس والانتحال العلمي الآلي، وتُرفض الأوراق المتجاوزة لنسبة 15% مباشرة."
                : "Authors must certify that submitted manuscripts represent novel, unpublished original scholarship not concurrently under consideration elsewhere. All manuscripts are screened against automated plagiarism indexes with a strict threshold."}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-ink-surface p-6">
            <h2 className="text-base font-bold text-foreground mb-2">
              {isRtl ? "2. التزام الحضور والإلقاء" : "2. Author Presentation Commitment"}
            </h2>
            <p>
              {isRtl
                ? "يشترط لإدراج الورقة المقبولة في سجل وقائع المؤتمر الرسمي قيام أحد مؤلفي البحث بالتسجيل الرسمي وتقديم البحث حضورياً في الجلسة المحددة في عمان."
                : "For an accepted paper to appear in the official Xmerg 2026 Proceedings and scientific index repositories, at least one co-author must register and present the manuscript during the scheduled conference session."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
