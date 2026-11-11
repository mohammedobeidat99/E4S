"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { CONFERENCE_TRACKS } from "@/config/site";
import {
  Cpu,
  Network,
  ShieldCheck,
  Zap,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

const TRACK_ICONS = {
  aias: Cpu,
  ndnc: Network,
  ecps: ShieldCheck,
  cesc: Zap,
};

export function TracksSection() {
  const { t, isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="py-20 bg-muted/30 border-y border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Calm Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
              <span className="size-2 rounded-full bg-brand-lime" />
              <span>{isRtl ? "المسارات العلمية الأربعة" : "TECHNICAL TRACKS"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {isRtl ? "محاور المؤتمر والمسارات البحثية" : "Technical Tracks & Research Domains"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {isRtl
                ? "ترحب اللجنة العلمية بتقديم الأوراق البحثية الأصيلة عبر أربعة مسارات متخصصة تخضع للتحكيم الأعمى المزدوج."
                : "Submit original, rigorous contributions evaluated under strict double-blind peer review."}
            </p>
          </div>

          <Link
            href="/call-for-papers"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-lime text-foreground transition-all shrink-0 shadow-sm"
          >
            <span>{isRtl ? "إرشادات التقديم وقوالب الأبحاث" : "Author Guidelines & Templates"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>

        {/* 4 Clean, Distinct Track Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONFERENCE_TRACKS.map((track, idx) => {
            const IconComponent = TRACK_ICONS[track.id as keyof typeof TRACK_ICONS] || Cpu;

            return (
              <div
                key={track.id}
                className="rounded-xl border border-border bg-card p-6 sm:p-7 shadow-sm hover:border-brand-lime transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Track Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="size-8 rounded-lg bg-muted flex items-center justify-center text-brand-lime border border-border/80">
                        <IconComponent className="size-4" />
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {track.code}
                      </span>
                    </div>

                    <span className="text-[11px] font-medium text-muted-foreground px-2.5 py-0.5 rounded-full bg-muted border border-border">
                      {isRtl ? "تحكيم أعمى" : "Double-Blind"}
                    </span>
                  </div>

                  {/* Track Title */}
                  <h3 className="text-lg font-bold text-foreground leading-snug">
                    {isRtl ? track.titleAr : track.titleEn}
                  </h3>

                  {/* Description */}
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed text-pretty">
                    {isRtl ? track.descriptionAr : track.descriptionEn}
                  </p>

                  {/* Topics Chips */}
                  <div className="mt-5 pt-4 border-t border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-2">
                      {isRtl ? "أبرز المحاور:" : "KEY TOPICS:"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(isRtl ? track.topicsAr : track.topicsEn).map((topic, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-muted text-foreground/85 border border-border/60"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Chair & CTA */}
                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    <span className="block text-[10px] uppercase text-muted-foreground/70">
                      {isRtl ? "رئيس المسار" : "Track Chair"}
                    </span>
                    <span className="font-semibold text-foreground">{track.chairName}</span>
                  </div>

                  <Link
                    href="/portal/submissions/new"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shadow-sm"
                  >
                    <span>{isRtl ? "تقديم ورقة" : "Submit"}</span>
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
