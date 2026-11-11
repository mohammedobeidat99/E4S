"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { IMPORTANT_DATES } from "@/config/site";
import { Calendar, ArrowRight, ArrowLeft, CalendarPlus, AlertCircle } from "lucide-react";

export function KeyDatesTimeline() {
  const { t, isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const handleDownloadCalendar = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Xmerg Conference//USA 2027//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
SUMMARY:Xmerg Conference — 1st Edition
DESCRIPTION:Innovations Start Here. Premier academic summit on AI, 6G, Cybersecurity, and CleanTech.
LOCATION:The Moscone Center, San Francisco, California, USA
DTSTART:20271215T060000Z
DTEND:20271217T170000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "xmerg-2027-calendar.ics");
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
              <span className="size-2 rounded-full bg-brand-lime" />
              <span>{isRtl ? "المواعيد النهائية والجدول الزمني" : "IMPORTANT MILESTONES"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {isRtl ? "المواعيد الهامة ومراحل التحكيم" : "Important Dates & Submission Deadlines"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {isRtl
                ? "يُرجى الالتزام التام بالمواعيد المحددة لضمان استكمال إجراءات التحكيم وإدراج الأبحاث في برنامج المؤتمر."
                : "Strict adherence to submission deadlines is required. Dates apply to all four technical tracks."}
            </p>
          </div>

          <button
            onClick={handleDownloadCalendar}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:border-brand-lime text-foreground transition-all shrink-0 shadow-sm"
          >
            <CalendarPlus className="size-4 text-brand-lime" />
            <span>{isRtl ? "إضافة للأجندة (iCal)" : "Add to Calendar (.ics)"}</span>
          </button>
        </div>

        {/* 5 Clean Milestone Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {IMPORTANT_DATES.map((item, index) => {
            const dateObj = new Date(item.date);
            const monthName = dateObj.toLocaleDateString("en-US", { month: "short" });
            const dayNum = dateObj.getDate();
            const yearNum = dateObj.getFullYear();

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-all duration-200 ${
                  item.isCritical
                    ? "border-brand-lime/60 bg-card shadow-sm ring-1 ring-brand-lime/30"
                    : "border-border bg-card shadow-sm hover:border-border/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-border mb-3 text-xs">
                    <span className="font-mono text-muted-foreground font-semibold">
                      0{index + 1}
                    </span>
                    {item.isCritical && (
                      <span className="text-[10px] font-bold uppercase text-brand-lime">
                        {isRtl ? "موعد حاسم" : "Critical"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-3xl font-extrabold font-display text-foreground tabular-nums">
                      {dayNum}
                    </span>
                    <span className="text-xs font-bold uppercase text-brand-lime">
                      {monthName} {yearNum}
                    </span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-semibold text-foreground leading-snug">
                    {isRtl ? item.titleAr : item.titleEn}
                  </h3>
                </div>

                <div className="mt-6 pt-3 border-t border-border flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                  <Calendar className="size-3.5 text-brand-emerald shrink-0" />
                  <span>{item.date}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Calm CTA Strip */}
        <div className="mt-12 p-6 rounded-xl border border-border bg-card flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <h4 className="text-sm sm:text-base font-bold text-foreground">
              {isRtl ? "هل أنت مستعد لتقديم مساهمتك البحثية؟" : "Ready to submit your research manuscript?"}
            </h4>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {isRtl
                ? "سجّل حساب باحث الآن واستكمل التحقق لتتمكن من تقديم الورقة قبل الموعد النهائي."
                : "Register and verify your account to submit before the submission cutoff date."}
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shrink-0 shadow-sm"
          >
            <span>{isRtl ? "إنشاء حساب وبدء التقديم" : "Register & Submit"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
