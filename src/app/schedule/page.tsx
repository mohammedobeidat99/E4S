"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { SCHEDULE_SLOTS, CONFERENCE_TRACKS } from "@/config/site";
import { Calendar, Clock, MapPin, Filter, Mic, Award, Download, Check } from "lucide-react";

export default function SchedulePage() {
  const { isRtl } = useI18n();
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [downloaded, setDownloaded] = useState(false);

  const days = [
    { day: 1, date: "Dec 15, 2027", labelEn: "Day 1: Opening & Keynotes", labelAr: "اليوم الأول: الافتتاح والجلسات الرئيسية" },
    { day: 2, date: "Dec 16, 2027", labelEn: "Day 2: Technical Sessions", labelAr: "اليوم الثاني: الجلسات التقنية المتخصصة" },
    { day: 3, date: "Dec 17, 2027", labelEn: "Day 3: Posters & Awards", labelAr: "اليوم الثالث: الملصقات والتكريم الختامي" },
  ];

  const filteredSlots = SCHEDULE_SLOTS.filter((slot) => {
    if (slot.day !== activeDay) return false;
    if (selectedTrack !== "all" && slot.trackId && slot.trackId !== selectedTrack) return false;
    return true;
  });

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-8 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>{isRtl ? "برنامج المؤتمر الرسمي" : "OFFICIAL CONFERENCE SCHEDULE"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
              {isRtl ? "جدول أعمال وجلسات المؤتمر" : "Conference Program & Sessions"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground max-w-xl">
              {isRtl
                ? "ثلاثة أيام من الكلمات الرئيسية، والجلسات العلمية المحكمة، وورش العمل التفاعلية في مركز الحسين الثقافي."
                : "Three full days of visionary keynotes, peer-reviewed technical tracks, and panels at King Hussein Cultural Center."}
            </p>
          </div>

          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-ink-surface hover:border-brand-lime text-xs font-semibold text-foreground transition-all"
          >
            {downloaded ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4 text-brand-lime" />}
            <span>{downloaded ? (isRtl ? "تم تحميل البرنامج" : "Program Downloaded") : (isRtl ? "تحميل البرنامج كاملاً (PDF)" : "Download Full Program (PDF)")}</span>
          </button>
        </div>

        {/* Day Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {days.map((d) => (
            <button
              key={d.day}
              onClick={() => setActiveDay(d.day)}
              className={`p-4 rounded-xl border text-start transition-all ${
                activeDay === d.day
                  ? "border-brand-lime bg-brand-lime/10 shadow-glow-sm"
                  : "border-border bg-ink-surface hover:border-border"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-mono font-bold text-muted-foreground uppercase">
                  {d.date}
                </span>
                {activeDay === d.day && (
                  <span className="w-2 h-2 rounded-full bg-brand-lime animate-pulse" />
                )}
              </div>
              <h3 className="text-sm font-bold text-foreground">
                {isRtl ? d.labelAr : d.labelEn}
              </h3>
            </button>
          ))}
        </div>

        {/* Track Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8 p-2 rounded-xl bg-ink-surface border border-border">
          <div className="flex items-center gap-1.5 px-3 text-xs text-muted-foreground font-semibold">
            <Filter className="w-3.5 h-3.5 text-brand-lime" />
            <span>{isRtl ? "تصفية حسب المسار:" : "Filter by Track:"}</span>
          </div>

          <button
            onClick={() => setSelectedTrack("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedTrack === "all"
                ? "bg-white/10 text-brand-lime border border-brand-lime/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isRtl ? "جميع المسارات" : "All Tracks"}
          </button>

          {CONFERENCE_TRACKS.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTrack(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedTrack === t.id
                  ? "bg-brand-lime text-ink-void font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              {t.code}
            </button>
          ))}
        </div>

        {/* Session Slots Timeline */}
        <div className="space-y-4">
          {filteredSlots.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-border bg-ink-surface text-muted-foreground text-sm">
              {isRtl ? "لا توجد جلسات تطابق هذا المسار في اليوم المحدد." : "No sessions found matching this track on the selected day."}
            </div>
          ) : (
            filteredSlots.map((slot) => {
              const typeColorMap = {
                keynote: "bg-brand-gradient text-ink-void font-bold",
                technical_session: "bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20",
                workshop: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                panel: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
                break: "bg-white/5 text-muted-foreground",
                ceremony: "bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold",
              };

              return (
                <div
                  key={slot.id}
                  className="rounded-xl border border-border bg-ink-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-brand-lime/30 transition-all"
                >
                  {/* Left: Time & Room */}
                  <div className="md:w-56 shrink-0 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-sm font-black font-display text-foreground">
                      <Clock className="w-4 h-4 text-brand-lime shrink-0" />
                      <span>{slot.startTime} – {slot.endTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 text-brand-emerald shrink-0" />
                      <span>{isRtl ? slot.roomAr : slot.roomEn}</span>
                    </div>
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold mt-1 ${typeColorMap[slot.type]}`}>
                        {slot.type.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Middle: Title & Speakers */}
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-foreground leading-snug">
                      {isRtl ? slot.titleAr : slot.titleEn}
                    </h4>

                    {slot.speakers && slot.speakers.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-brand-emerald">
                        <Mic className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-semibold">{slot.speakers.join(", ")}</span>
                      </div>
                    )}
                  </div>

                  {/* Right Track Code Tag */}
                  {slot.trackId && (
                    <div className="shrink-0">
                      <span className="px-3 py-1 rounded text-xs font-mono font-bold bg-white/5 text-brand-lime border border-brand-lime/20">
                        {slot.trackId.toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
