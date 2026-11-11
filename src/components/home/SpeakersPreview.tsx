"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { KEYNOTE_SPEAKERS } from "@/config/site";
import { ArrowRight, ArrowLeft, Mic, Building2 } from "lucide-react";

export function SpeakersPreview() {
  const { t, isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-background transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-emerald">
              <span className="size-2 rounded-full bg-brand-emerald" />
              <span>{isRtl ? "الهيئة العلمية والمتحدثون" : "FEATURED KEYNOTES"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {isRtl ? "المتحدثون الرئيسيون في المؤتمر" : "Distinguished Keynote Speakers"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {isRtl
                ? "يشارك في أعمال المؤتمر نخبة من كبار العلماء والباحثين ورؤساء مراكز التطوير التكنولوجي من كبرى المؤسسات الأكاديمية والصناعية."
                : "Hear from world-renowned scholars and industry pioneers shaping the frontier of science and sovereign computing."}
            </p>
          </div>

          <Link
            href="/speakers"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-emerald text-foreground transition-all shrink-0 shadow-sm"
          >
            <span>{isRtl ? "عرض كافة المتحدثين (16 متحدثاً)" : "View All Speakers (16 Faculty)"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>

        {/* 4 Clean Speaker Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {KEYNOTE_SPEAKERS.map((spk) => (
            <div
              key={spk.id}
              className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between hover:border-brand-emerald/50 transition-all duration-200 shadow-sm"
            >
              <div>
                {/* Speaker Photo */}
                <div className="relative h-64 w-full bg-muted overflow-hidden">
                  <Image
                    src={spk.imageUrl}
                    alt={spk.nameEn}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="object-cover object-center transition-transform duration-300 hover:scale-105"
                  />
                  {spk.isKeynote && (
                    <div className="absolute top-3 start-3 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald text-white shadow-sm">
                      {isRtl ? "متحدث رئيسي" : "Keynote"}
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="text-base font-bold text-foreground">
                    {isRtl ? spk.nameAr : spk.nameEn}
                  </h3>
                  <p className="text-xs text-brand-emerald font-semibold mt-0.5">
                    {isRtl ? spk.titleAr : spk.titleEn}
                  </p>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Building2 className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{isRtl ? spk.affiliationAr : spk.affiliationEn}</span>
                  </div>

                  {/* Talk Title */}
                  <div className="mt-4 pt-3 border-t border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground/80 block mb-1">
                      {isRtl ? "عنوان المحاضرة:" : "KEYNOTE TOPIC:"}
                    </span>
                    <p className="text-xs font-medium text-foreground/90 leading-snug line-clamp-2">
                      &ldquo;{isRtl ? spk.talkTitleAr : spk.talkTitleEn}&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                <Link
                  href="/speakers"
                  className="w-full py-2 rounded-lg text-xs font-semibold border border-border bg-muted hover:bg-card text-foreground transition-all flex items-center justify-center gap-1.5"
                >
                  <span>{isRtl ? "نبذة عن المحاضرة" : "Read Abstract"}</span>
                  <ArrowIcon className="size-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
