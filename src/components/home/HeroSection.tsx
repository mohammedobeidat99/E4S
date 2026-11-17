"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { E4SMotif } from "@/components/brand/E4SMotif";
import {
  Calendar,
  MapPin,
  ArrowRight,
  ArrowLeft,
  FileText,
  UserPlus,
  Handshake,
  Sparkles,
} from "lucide-react";

export function HeroSection() {
  const { t, isRtl } = useI18n();

  // Conference Target Date: June 15, 2027
  const targetDate = new Date("2027-06-15T09:00:00Z").getTime();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / (1000 * 60)) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="relative pt-12 pb-20 sm:pt-16 sm:pb-24 md:pt-20 md:pb-28 bg-background transition-colors duration-200 overflow-hidden">
      {/* Ambient luminous glow for modern depth and clarity */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[340px] bg-gradient-to-b from-brand-lime/15 via-brand-emerald/10 to-transparent blur-3xl pointer-events-none -z-0 opacity-70" />
      <E4SMotif className="opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Conference Host & Edition Capsule */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border/80 bg-card/80 backdrop-blur-sm text-foreground/90 shadow-sm mb-6 text-xs font-semibold">
          <span className="size-2 rounded-full bg-brand-lime animate-pulse" />
          <span>{isRtl ? "جامعة ولاية كارولاينا الشمالية A&T" : "North Carolina A&T State University"}</span>
          <span className="text-muted-foreground">•</span>
          <span className="text-brand-lime font-bold">{isRtl ? "15–16 حزيران 2027" : "June 15–16, 2027"}</span>
        </div>

        {/* Clear & Confident Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-display tracking-tight text-foreground leading-[1.3] sm:leading-[1.25] text-balance max-w-4xl pt-1 pb-1">
          {isRtl ? (
            <>
              مؤتمر <span className="text-brand-lime">E4S الدولي 2027</span>
              <span className="block text-2xl sm:text-3xl md:text-4xl font-semibold text-transparent bg-clip-text bg-brand-gradient mt-2">
                أفكار • ابتكار • أثر
              </span>
            </>
          ) : (
            <>
              E4S <span className="text-brand-lime">International Conference 2027</span>
              <span className="block text-xl sm:text-2xl md:text-3xl font-semibold text-transparent bg-clip-text bg-brand-gradient mt-2 tracking-normal font-sans italic">
                Ideas • Innovation • Impact
              </span>
            </>
          )}
        </h1>

        {/* Authoritative Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl text-pretty font-normal">
          {isRtl
            ? "المنتدى العلمي الدولي متعدد التخصصات لتعزيز أبحاث الطاقة، والابتكار الهندسي، والحفاظ على البيئة، والتنمية المستدامة برعاية جامعة ولاية كارولاينا الشمالية الزراعية والتقنية."
            : "An international multidisciplinary conference advancing research, innovation, and collaboration in energy, engineering, environmental stewardship, and sustainable development. Hosted by North Carolina A&T State University."}
        </p>

        {/* Date & Location Badges */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/80 bg-card/80 backdrop-blur-sm text-foreground shadow-sm">
            <Calendar className="size-4 text-brand-lime shrink-0" />
            <span className="font-semibold">{isRtl ? "15 – 16 حزيران 2027" : "June 15 – 16, 2027"}</span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/80 bg-card/80 backdrop-blur-sm text-foreground shadow-sm">
            <MapPin className="size-4 text-brand-lime shrink-0" />
            <span>{isRtl ? "جامعة ولاية كارولاينا الشمالية A&T، غرينزبورو، الولايات المتحدة الأمريكية" : "North Carolina A&T State University, Greensboro, USA"}</span>
          </div>
        </div>

        {/* 3 Call to Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
          <Link
            href="/call-for-papers"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all"
          >
            <FileText className="size-4" />
            <span>{isRtl ? "تقديم ملخص بحثي" : "Submit Abstract"}</span>
          </Link>

          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all"
          >
            <UserPlus className="size-4 text-brand-lime" />
            <span>{isRtl ? "التسجيل للحضور" : "Register"}</span>
          </Link>

          <Link
            href="/sponsors"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all"
          >
            <Handshake className="size-4 text-brand-lime" />
            <span>{isRtl ? "كن راعياً للحدث" : "Become a Sponsor"}</span>
          </Link>
        </div>

        {/* Official Key Stats Bar */}
        <div className="mt-12 w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/80 shadow-sm text-center">
          <div className="p-2 border-r border-border/60 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-brand-lime">200+</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{isRtl ? "مشارك وباحث" : "Participants"}</div>
          </div>
          <div className="p-2 sm:border-r border-border/60 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground">15+</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{isRtl ? "دولة مشاركة" : "Countries"}</div>
          </div>
          <div className="p-2 border-r border-border/60 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-brand-lime">100+</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{isRtl ? "ورقة بحثية محكمة" : "Research Papers"}</div>
          </div>
          <div className="p-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground">Hybrid</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{isRtl ? "حضوري وافتراضي" : "Format"}</div>
          </div>
        </div>

        {/* Dynamic Countdown Box */}
        <div className="mt-10 w-full max-w-lg p-5 rounded-xl border border-border/80 bg-card/80 backdrop-blur-sm shadow-sm text-center">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-3 font-semibold">
            <span>{isRtl ? "العد التنازلي لحفل الافتتاح" : "Countdown to Opening Ceremony"}</span>
            <span className="text-brand-lime font-mono">{isRtl ? "15 حزيران 2027" : "June 15, 2027"}</span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-lg bg-muted/60 border border-border/60">
              <span className="block text-xl sm:text-2xl font-bold font-mono text-foreground">{timeLeft.days}</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("countdown.days")}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-muted/60 border border-border/60">
              <span className="block text-xl sm:text-2xl font-bold font-mono text-foreground">
                {String(timeLeft.hours).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("countdown.hours")}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-muted/60 border border-border/60">
              <span className="block text-xl sm:text-2xl font-bold font-mono text-foreground">
                {String(timeLeft.minutes).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("countdown.minutes")}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-muted/60 border border-border/60">
              <span className="block text-xl sm:text-2xl font-bold font-mono text-brand-lime">
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("countdown.seconds")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
