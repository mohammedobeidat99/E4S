"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { SPONSORS_LIST } from "@/config/site";
import { Award, ArrowRight, ArrowLeft } from "lucide-react";

export function SponsorsSection() {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-background border-t border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-emerald">
            <Award className="size-3.5" />
            <span>{isRtl ? "الهيئات الراعية والشركاء" : "PARTNERS & SUPPORTERS"}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
            {isRtl ? "الشركاء والجهات الراعية للدورة الأولى" : "Partners & Supporting Organizations"}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground text-pretty">
            {isRtl
              ? "مؤسسات وهيئات وطنية ودولية تدعم ريادة الابتكار والبحث العلمي المتقدم."
              : "Premier academic councils, sovereign funds, and industry leaders supporting scientific innovation."}
          </p>
        </div>

        {/* Sponsors Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {SPONSORS_LIST.map((sp, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-card p-6 flex flex-col items-center justify-center text-center hover:border-brand-lime transition-all duration-200 shadow-sm"
            >
              <div className="size-14 rounded-xl bg-muted flex items-center justify-center text-foreground font-display font-black text-lg border border-border">
                {sp.logoText}
              </div>
              <h4 className="mt-3 text-xs font-bold text-foreground">
                {sp.name}
              </h4>
              <span className="mt-1 text-[10px] uppercase font-semibold text-brand-emerald">
                {isRtl ? sp.tierAr : sp.tier}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/sponsors"
            className="text-xs font-medium text-muted-foreground hover:text-brand-lime transition-colors inline-flex items-center gap-1.5"
          >
            <span>{isRtl ? "استكشف باقات الرعاية والفرص المتاحة" : "Explore sponsorship prospectus & partnership packages"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
