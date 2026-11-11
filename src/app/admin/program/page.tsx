"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { SCHEDULE_SLOTS } from "@/config/site";
import { Calendar, Clock, MapPin, Plus, CheckCircle2 } from "lucide-react";

export default function AdminProgramPage() {
  const { isRtl } = useI18n();
  const [activeDay, setActiveDay] = useState(1);

  const slots = SCHEDULE_SLOTS.filter((s) => s.day === activeDay);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة جدول الجلسات والقاعات" : "Program Scheduling & Hall Allocation"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl ? "توزيع الأوراق المقبولة والجلسات الرئيسية على قاعات مركز الحسين الثقافي" : "Manage auditorium slots, technical session tracks, and hall assignments"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeDay === d
                  ? "bg-brand-lime text-ink-void font-bold"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              Day {d} (Oct {17 + d})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className="p-5 rounded-2xl border border-border bg-ink-surface flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-ink-raised border border-border font-mono text-xs font-bold text-brand-lime shrink-0">
                {slot.startTime} – {slot.endTime}
              </div>
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-white/5 text-muted-foreground">
                  {slot.type.replace("_", " ")}
                </span>
                <h3 className="text-sm font-bold text-foreground mt-1">
                  {isRtl ? slot.titleAr : slot.titleEn}
                </h3>
                <span className="text-xs text-brand-emerald flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isRtl ? slot.roomAr : slot.roomEn}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {slot.trackId ? `Track: ${slot.trackId.toUpperCase()}` : "Plenary"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
