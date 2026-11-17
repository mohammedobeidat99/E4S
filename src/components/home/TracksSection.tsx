"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { CONFERENCE_TRACKS } from "@/config/site";
import {
  EnergyIcon,
  EngineeringIcon,
  EnvironmentIcon,
  SustainabilityIcon,
} from "@/components/brand/TrackIcons";
import { ArrowRight, ArrowLeft } from "lucide-react";

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string; variant?: "brand" | "mono" }>> = {
  energy: EnergyIcon,
  engineering: EngineeringIcon,
  environment: EnvironmentIcon,
  sustainability: SustainabilityIcon,
};

export function TracksSection() {
  const { t, isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-muted/30 border-y border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
              <span className="size-2 rounded-full bg-brand-lime animate-pulse" />
              <span>{isRtl ? "المسارات العلمية الأربعة" : "THE 4 CORE PILLARS"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {isRtl ? "المسارات العلمية والمحاور البحثية" : "Conference Scientific Tracks"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {isRtl
                ? "ترحب اللجنة العلمية بتقديم الأوراق البحثية والملخصات عبر 4 مسارات متخصصة تغطي 24 محوراً بحثياً مع تحكيم علمي دقيق."
                : "Explore our four dedicated tracks covering 24 critical multidisciplinary topics across energy, engineering, environmental stewardship, and sustainability."}
            </p>
          </div>

          <Link
            href="/call-for-papers"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-blue text-foreground transition-all shrink-0 shadow-sm"
          >
            <span>{isRtl ? "إرشادات التقديم وتفاصيل المحاور" : "Author Guidelines & Topics"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>

        {/* 4 Clean, Distinct Track Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONFERENCE_TRACKS.map((track) => {
            const IconComponent = TRACK_ICONS[track.id] || EnergyIcon;

            return (
              <div
                key={track.id}
                className="rounded-xl border border-border/80 bg-card/80 backdrop-blur-sm p-6 sm:p-7 shadow-sm hover:border-brand-lime/50 hover:shadow-glow-sm transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Track Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="size-9 rounded-lg bg-muted/60 flex items-center justify-center p-1.5 border border-border/80">
                        <IconComponent className="size-6" variant="brand" />
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {track.code}
                      </span>
                    </div>

                    <span className="text-[11px] font-medium text-muted-foreground px-2.5 py-0.5 rounded-full bg-muted border border-border">
                      {isRtl ? "تحكيم أعمى مزدوج" : "Double-Blind Review"}
                    </span>
                  </div>

                  {/* Track Title */}
                  <h3 className="text-xl font-bold text-foreground leading-snug">
                    {isRtl ? track.titleAr : track.titleEn}
                  </h3>

                  {/* Description */}
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed text-pretty">
                    {isRtl ? track.descriptionAr : track.descriptionEn}
                  </p>

                  {/* Topics Chips (6 topics per track) */}
                  <div className="mt-5 pt-4 border-t border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-2">
                      {isRtl ? "المحاور الستة المتخصصة:" : "6 CORE TOPICS:"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(isRtl ? track.topicsAr : track.topicsEn).map((topic, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2.5 py-1 rounded-md bg-muted/70 text-foreground/80 border border-border/70"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer: Track Chair */}
                {track.chairName && (
                  <div className="mt-6 pt-3.5 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                    <div>
                      <span className="font-semibold text-foreground/90">{track.chairName}</span>
                      <span className="block text-[10px]">{track.chairAffiliation}</span>
                    </div>
                    <Link
                      href={`/call-for-papers#${track.id}`}
                      className="text-xs font-semibold text-brand-lime hover:underline inline-flex items-center gap-1"
                    >
                      <span>{isRtl ? "تقديم ورقة" : "Submit"}</span>
                      <ArrowIcon className="size-3" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
