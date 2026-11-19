"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { CONFERENCE_TRACKS, IMPORTANT_DATES, SITE_CONFIG } from "@/config/site";
import { PaperTemplate, TemplateSectionSettings } from "@/types/template";
import { templateService, DEFAULT_SECTION_SETTINGS, INITIAL_TEMPLATES } from "@/services/templateService";
import {
  FileText,
  Download,
  CheckCircle2,
  Calendar,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

export default function CallForPapersPage() {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [templates, setTemplates] = useState<PaperTemplate[]>(INITIAL_TEMPLATES);
  const [sectionSettings, setSectionSettings] = useState<TemplateSectionSettings>(DEFAULT_SECTION_SETTINGS);

  useEffect(() => {
    const unsubscribe = templateService.subscribe((tpls, sets) => {
      setTemplates(tpls);
      setSectionSettings(sets);
    });
    return () => unsubscribe();
  }, []);

  const handleDownload = (template: PaperTemplate) => {
    if (template.fileUrl) {
      // Create download trigger
      const link = document.createElement("a");
      link.href = template.fileUrl;
      link.download = template.fileName || template.titleEn || "template";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setDownloadSuccess(template.titleEn);
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-4">
            <FileText className="w-3.5 h-3.5" />
            <span>{isRtl ? "دعوة تقديم الأوراق العلمية" : "CALL FOR RESEARCH PAPERS"}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "دعوة تقديم الأوراق البحثية — مؤتمر E4S 2027" : "Call for Papers — E4S 2027 Edition"}
          </h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            {isRtl
              ? "يدعو مؤتمر E4S الدولي 2027 برعاية واستضافة جامعة ولاية كارولاينا الشمالية الزراعية والتقنية الباحثين والعلماء لتقديم أوراقهم البحثية الأصلية في أربعة مسارات علمية تغطي 24 محوراً بحثياً في مجالات الطاقة، والهندسة، والبيئة، والاستدامة."
              : "E4S International Conference 2027, hosted by North Carolina A&T State University, invites prospective authors to submit original, unpublished research papers across four dedicated technical tracks spanning 24 multidisciplinary topics."}
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold bg-brand-gradient text-ink-void hover:shadow-glow-md transition-all"
            >
              <span>{isRtl ? "إنشاء حساب وتقديم ورقة" : "Register & Submit Paper"}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <a
              href="#templates"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-border bg-ink-surface hover:bg-ink-surface/80 text-foreground transition-all"
            >
              <Download className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "تحميل القوالب المعتمدة" : "Download Templates"}</span>
            </a>
          </div>
        </div>

        {/* Verification Prerequisite Notice */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 mb-12 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-foreground text-sm">
              {isRtl ? "ملاحظة هامة للمؤلفين حول توثيق الهوية" : "Mandatory Account Verification Before Submission"}
            </p>
            <p className="text-muted-foreground mt-1 leading-relaxed">
              {isRtl
                ? "للحفاظ على جودة ونزاهة المخرجات العلمية، يتطلب نظام المؤتمر أن يكون حساب المؤلف الرئيسي موثقاً عبر رفع بطاقة الهوية الوطنية أو جواز السفر، واعتماده من قِبل اللجنة الإدارية قبل فتح نموذج إرسال الأوراق."
                : "To safeguard scientific credibility, authors must complete identity verification (National ID or Passport) during registration. Paper submissions are enabled once the administration approves your credentials."}
            </p>
          </div>
        </div>

        {/* Tracks Detailed Breakdown */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold font-display text-foreground mb-6">
            {isRtl ? "المسارات ومحاور الأبحاث" : "Submission Tracks & Topics"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CONFERENCE_TRACKS.map((track) => (
              <div
                key={track.id}
                id={track.id}
                className="rounded-xl border border-border bg-ink-surface p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                      {track.code}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {isRtl ? `رئيس المسار: ${track.chairName}` : `Chair: ${track.chairName}`}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground">
                    {isRtl ? track.titleAr : track.titleEn}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    {isRtl ? track.descriptionAr : track.descriptionEn}
                  </p>

                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-[11px] font-bold text-foreground mb-2">
                      {isRtl ? "الموضوعات والمجالات المستهدفة:" : "Scope Topics:"}
                    </p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {(isRtl ? track.topicsAr : track.topicsEn).map((top, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald" />
                          <span>{top}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex justify-end">
                  <Link
                    href={`/portal/submissions/new?track=${track.id}`}
                    className="text-xs font-semibold text-brand-lime hover:underline flex items-center gap-1"
                  >
                    <span>{isRtl ? "تقديم ورقة في هذا المسار" : "Submit Manuscript to This Track"}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formatting Guidelines & Templates Download */}
        {sectionSettings.isVisible && (
          <div id="templates" className="mb-16 rounded-2xl border border-border bg-ink-surface p-8 shadow-sm">
            <div className="max-w-2xl mb-8">
              <h2 className="text-2xl font-bold font-display text-foreground">
                {isRtl
                  ? sectionSettings.sectionTitleAr || "إرشادات التنسيق وقوالب الأوراق"
                  : sectionSettings.sectionTitleEn || "Formatting Guidelines & Templates"}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {isRtl
                  ? sectionSettings.guidelinesAr ||
                    "يجب ألا تتجاوز الأوراق البحثية الكاملة 8 صفحات (شاملة المراجع والجداول). تخضع جميع الأوراق للتحكيم المزدوج الأعمى، لذا يجب إخفاء أسماء المؤلفين وانتماءاتهم من النسخة المرفوعة أول مرة."
                  : sectionSettings.guidelinesEn ||
                    "Full research papers must not exceed 8 pages including references. Submissions undergo double-blind review; please ensure author names and affiliations are removed from the initial review manuscript."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates
                .filter((t) => t.isPublished)
                .map((tpl) => {
                  const badgeColor =
                    tpl.formatBadge.toUpperCase() === "DOCX"
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      : tpl.formatBadge.toUpperCase() === "LATEX"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : tpl.formatBadge.toUpperCase() === "PDF"
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      : "bg-brand-lime/10 text-brand-lime border-brand-lime/20";

                  const checklistItems = isRtl
                    ? tpl.checklistItemsAr || tpl.checklistItemsEn
                    : tpl.checklistItemsEn;

                  return (
                    <div
                      key={tpl.id}
                      className="rounded-xl border border-border bg-ink-raised/60 p-5 flex flex-col justify-between hover:border-brand-lime/40 transition-all duration-200"
                    >
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${badgeColor}`}
                        >
                          {tpl.formatBadge}
                        </span>

                        <h3 className="text-base font-bold text-foreground mt-2">
                          {isRtl ? tpl.titleAr || tpl.titleEn : tpl.titleEn}
                        </h3>

                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                          {isRtl ? tpl.descriptionAr || tpl.descriptionEn : tpl.descriptionEn}
                        </p>

                        {/* Checklist items if provided */}
                        {checklistItems && checklistItems.length > 0 && (
                          <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                            {checklistItems.map((item, idx) => (
                              <li key={idx} className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-6">
                        {tpl.actionType === "download" ? (
                          <button
                            onClick={() => handleDownload(tpl)}
                            className="w-full py-2.5 rounded-lg border border-border hover:border-brand-lime bg-ink-surface text-xs font-semibold text-foreground hover:text-brand-lime transition-all flex items-center justify-center gap-2 shadow-xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {isRtl
                                ? tpl.actionLabelAr || "تحميل القالب"
                                : tpl.actionLabelEn || "Download Template"}
                            </span>
                          </button>
                        ) : (
                          <Link
                            href={tpl.fileUrl || "/register"}
                            className="w-full py-2.5 rounded-lg bg-brand-gradient text-xs font-bold text-ink-void text-center hover:opacity-95 transition-opacity block shadow-xs"
                          >
                            {isRtl
                              ? tpl.actionLabelAr || "البدء بالتقديم"
                              : tpl.actionLabelEn || "Proceed to Submit"}
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {downloadSuccess && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center animate-fade-in">
                {isRtl
                  ? `تم بدء تحميل ملف قالب (${downloadSuccess}) بنجاح!`
                  : `Official ${downloadSuccess} template package ready and download started.`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
