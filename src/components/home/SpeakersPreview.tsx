"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { HomeBlock } from "@/contracts/cms";
import { Speaker } from "@/types/speaker";
import { speakerService } from "@/services/speakerService";
import { ArrowRight, ArrowLeft, Building2 } from "lucide-react";

interface SpeakersPreviewProps {
  block?: HomeBlock;
}

export function SpeakersPreview({ block }: SpeakersPreviewProps) {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const [speakers, setSpeakers] = useState<Speaker[]>([]);

  useEffect(() => {
    const unsubscribe = speakerService.subscribe((list) => {
      setSpeakers(list);
    });
    return () => unsubscribe();
  }, []);

  const badgeText = isRtl
    ? block?.badgeAr || "الهيئة العلمية والمتحدثون"
    : block?.badgeEn || "FEATURED KEYNOTES";

  const headlineText = isRtl
    ? block?.headlineAr || "المتحدثون الرئيسيون في المؤتمر"
    : block?.headlineEn || "Distinguished Keynote Speakers";

  const subtitleText = isRtl
    ? block?.subtitleAr ||
      "يشارك في أعمال المؤتمر نخبة من كبار العلماء والباحثين ورؤساء مراكز التطوير التكنولوجي من كبرى المؤسسات الأكاديمية والصناعية."
    : block?.subtitleEn ||
      "Hear from world-renowned scholars and industry pioneers shaping the frontier of energy, engineering, and sustainability.";

  // Prioritize keynotes and take up to 4 for the homepage preview
  const displaySpeakers = speakers
    .sort((a, b) => {
      if (a.isKeynote && !b.isKeynote) return -1;
      if (!a.isKeynote && b.isKeynote) return 1;
      return (a.order || 99) - (b.order || 99);
    })
    .slice(0, 4);

  return (
    <section className="py-20 bg-background transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-emerald">
              <span className="size-2 rounded-full bg-brand-emerald" />
              <span>{badgeText}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {headlineText}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {subtitleText}
            </p>
          </div>

          <Link
            href="/speakers"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-emerald text-foreground transition-all shrink-0 shadow-sm"
          >
            <span>
              {isRtl
                ? `عرض كافة المتحدثين${speakers.length > 0 ? ` (${speakers.length} متحدثاً)` : ""}`
                : `View All Speakers${speakers.length > 0 ? ` (${speakers.length} Faculty)` : ""}`}
            </span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>

        {/* Clean Speaker Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displaySpeakers.map((spk) => {
            const photo = spk.imageUrl || spk.photoUrl || "/speakers/default.jpg";
            return (
              <div
                key={spk.id}
                className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between hover:border-brand-emerald/50 transition-all duration-200 shadow-sm"
              >
                <div>
                  {/* Speaker Photo */}
                  <div className="relative h-64 w-full bg-muted overflow-hidden">
                    <Image
                      src={photo}
                      alt={spk.nameEn || "Speaker"}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className="object-cover object-center transition-transform duration-300 hover:scale-105"
                    />
                    {spk.isKeynote && (
                      <div className="absolute top-3 start-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime text-ink-void shadow-sm">
                        {isRtl ? "متحدث رئيسي" : "Keynote"}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-foreground">
                      {isRtl ? spk.nameAr || spk.nameEn : spk.nameEn}
                    </h3>
                    <p className="text-xs text-brand-lime font-medium mt-0.5">
                      {isRtl ? spk.titleAr || spk.titleEn : spk.titleEn}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                      <Building2 className="size-3.5 shrink-0" />
                      <span className="truncate">{isRtl ? spk.affiliationAr || spk.affiliationEn : spk.affiliationEn}</span>
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                      {isRtl ? spk.bioAr || spk.bioEn : spk.bioEn}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-0">
                  <Link
                    href={`/speakers#${spk.id}`}
                    className="text-xs font-semibold text-brand-emerald hover:underline inline-flex items-center gap-1"
                  >
                    <span>{isRtl ? "السيرة الذاتية والجلسة" : "Biography & Session"}</span>
                    <ArrowIcon className="size-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
