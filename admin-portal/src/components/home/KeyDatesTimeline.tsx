"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { IMPORTANT_DATES } from "@/config/site";
import { settingsService } from "@/services/settingsService";
import { HomeBlock } from "@/contracts/cms";
import { Calendar, ArrowRight, ArrowLeft, CalendarPlus, AlertCircle } from "lucide-react";

interface KeyDatesTimelineProps {
  block?: HomeBlock;
}

export function KeyDatesTimeline({ block }: KeyDatesTimelineProps) {
  const { t, isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [dates, setDates] = useState<any[]>(IMPORTANT_DATES);

  useEffect(() => {
    async function loadTimelines() {
      try {
        if ("getTimelines" in settingsService) {
          const liveTimelines = await (settingsService as any).getTimelines();
          if (liveTimelines && liveTimelines.length > 0) {
            const authorTimeline = liveTimelines.find((tl: any) => tl.id === "authors") || liveTimelines[0];
            if (authorTimeline?.milestones && authorTimeline.milestones.length > 0) {
              const mapped = authorTimeline.milestones.map((m: any) => ({
                id: m.id,
                titleEn: m.actionEn,
                titleAr: m.actionAr,
                date: m.date,
                isCritical: m.deadlineType === "submission_close" || m.deadlineType === "event",
              }));
              setDates(mapped);
            }
          }
        }
      } catch {}
    }
    loadTimelines();
  }, []);

  const badgeText = isRtl
    ? block?.badgeAr || "المواعيد النهائية والجدول الزمني"
    : block?.badgeEn || "IMPORTANT MILESTONES";

  const headlineText = isRtl
    ? block?.headlineAr || "المواعيد الهامة ومراحل التسليم"
    : block?.headlineEn || "Important Dates & Submission Deadlines";

  const subtitleText = isRtl
    ? block?.subtitleAr ||
      "يُرجى الالتزام التام بالمواعيد المحددة لضمان استكمال إجراءات التحكيم وإدراج الأبحاث في وقائع المؤتمر."
    : block?.subtitleEn ||
      "Strict adherence to submission deadlines is required. Dates apply to all four technical tracks.";

  const handleDownloadCalendar = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//E4S International Conference 2027//USA//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
SUMMARY:E4S International Conference 2027
DESCRIPTION:Ideas • Innovation • Impact. Advancing research in Energy, Engineering, and Environment for Sustainability.
LOCATION:North Carolina A&T State University, Greensboro, North Carolina, USA
DTSTART:20270615T090000Z
DTEND:20270616T180000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "e4s-2027-calendar.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="py-20 bg-muted/30 border-t border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
              <span className="size-2 rounded-full bg-brand-lime animate-pulse" />
              <span>{badgeText}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {headlineText}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {subtitleText}
            </p>
          </div>

          <button
            onClick={handleDownloadCalendar}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-border/80 bg-card/80 backdrop-blur-sm hover:border-brand-lime/50 hover:shadow-glow-sm text-foreground transition-all shrink-0 shadow-sm"
          >
            <CalendarPlus className="size-4 text-brand-lime" />
            <span>{isRtl ? "إضافة للتقويم (.ics)" : "Add to Calendar (.ics)"}</span>
          </button>
        </div>

        {/* Milestones Horizontal Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dates.slice(0, 8).map((milestone, idx) => {
            const dateObj = new Date(milestone.date);
            const day = isNaN(dateObj.getTime()) ? "15" : dateObj.toLocaleDateString("en-US", { day: "numeric" });
            const month = isNaN(dateObj.getTime()) ? "JUN" : dateObj.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
            const year = isNaN(dateObj.getTime()) ? "2027" : dateObj.toLocaleDateString("en-US", { year: "numeric" });

            return (
              <div
                key={milestone.id || idx}
                className={`p-5 rounded-xl border bg-card/80 backdrop-blur-sm transition-all flex flex-col justify-between ${
                  milestone.isCritical
                    ? "border-brand-lime/40 shadow-glow-sm"
                    : "border-border/80 hover:border-brand-lime/30"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-3 pb-2 border-b border-border/70">
                    <span className="font-mono font-bold text-foreground/80">0{idx + 1}</span>
                    {milestone.isCritical && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                        {isRtl ? "موعد حاسم" : "CRITICAL"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold font-mono text-foreground">{day}</span>
                    <span className="text-xs font-bold text-brand-lime font-mono">{month} {year}</span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-foreground leading-snug">
                    {isRtl ? milestone.titleAr : milestone.titleEn}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-1.5 text-[11px] text-muted-foreground font-mono">
                  <Calendar className="size-3 text-brand-lime" />
                  <span>{milestone.date}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
