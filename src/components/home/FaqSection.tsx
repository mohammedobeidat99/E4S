"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { FAQ_LIST } from "@/config/site";
import { HomeBlock } from "@/contracts/cms";
import { ChevronDown, HelpCircle, Search, Mail } from "lucide-react";
import Link from "next/link";

interface FaqSectionProps {
  block?: HomeBlock;
}

export function FaqSection({ block }: FaqSectionProps) {
  const { isRtl } = useI18n();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  const badgeText = isRtl
    ? block?.badgeAr || "الأسئلة الشائعة"
    : block?.badgeEn || "FREQUENTLY ASKED QUESTIONS";

  const headlineText = isRtl
    ? block?.headlineAr || "كل ما تود معرفته عن مؤتمر E4S 2027"
    : block?.headlineEn || "Frequently Asked Questions";

  const subtitleText = isRtl
    ? block?.subtitleAr ||
      "إجابات وافية حول شروط المشاركة، وآلية تدقيق الهوية، ومعايير التحكيم والنشر."
    : block?.subtitleEn ||
      "Clear answers regarding participation eligibility, ID verification, and peer review standards.";

  const filteredFaqs = FAQ_LIST.filter((f) => {
    const q = isRtl ? f.qAr : f.qEn;
    const a = isRtl ? f.aAr : f.aEn;
    return (
      q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <section className="py-20 bg-muted/30 border-t border-border transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
            <HelpCircle className="size-3.5" />
            <span>{badgeText}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
            {headlineText}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground text-pretty">
            {subtitleText}
          </p>
        </div>

        {/* Filter input */}
        <div className="max-w-md mx-auto mb-8 relative">
          <Search className="size-4 absolute start-3.5 top-3 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRtl ? "ابحث في الأسئلة الشائعة..." : "Search questions, ID verification, visas..."}
            className="w-full ps-10 pe-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none transition-all shadow-sm"
          />
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-200 shadow-sm"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-start gap-4 hover:bg-muted/50 transition-colors"
                >
                  <span className="text-sm font-bold text-foreground">
                    {isRtl ? faq.qAr : faq.qEn}
                  </span>
                  <ChevronDown
                    className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-brand-lime" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 sm:px-5 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground animate-in fade-in duration-150">
                    {isRtl ? faq.aAr : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-xs text-muted-foreground">
            {isRtl ? "لم تجد إجابة لسؤالك؟" : "Didn't find an answer to your question?"}
          </p>
          <Link
            href="/contact"
            className="mt-2 text-xs font-semibold text-brand-lime hover:underline inline-flex items-center gap-1.5"
          >
            <Mail className="size-3.5" />
            <span>{isRtl ? "تواصل مع أمانة سر المؤتمر" : "Contact the Conference Secretariat"}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
