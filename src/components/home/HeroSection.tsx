"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import {
  Calendar,
  MapPin,
  ArrowRight,
  ArrowLeft,
  FileText,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export function HeroSection() {
  const { t, isRtl } = useI18n();

  // Conference Date: December 15, 2027
  const targetDate = new Date("2027-12-15T09:00:00Z").getTime();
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
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[340px] bg-gradient-to-b from-brand-lime/10 via-brand-emerald/5 to-transparent blur-3xl pointer-events-none -z-0 opacity-60 dark:opacity-80" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Calm Conference Edition Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-card text-foreground/80 shadow-sm mb-6 text-xs font-medium">
          <span className="size-2 rounded-full bg-brand-lime" />
          <span className="font-semibold text-foreground">
            {isRtl ? "مؤتمر إكسميرج — الدورة الأولى" : "Xmerg Conference — 1st Edition"}
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="text-muted-foreground">
            {isRtl ? "أمريكا 2027" : "USA 2027"}
          </span>
        </div>

        {/* Clear & Confident Headline - Generous line-height so Arabic letters & dots are never clipped */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-display tracking-tight text-foreground leading-[1.35] sm:leading-[1.3] md:leading-[1.25] text-balance max-w-4xl pt-1 pb-1">
          {isRtl ? (
            <>
              ملتقى <span className="text-brand-lime">العلوم المتقدمة</span> والتقنيات الواعدة
            </>
          ) : (
            <>
              Innovations <span className="text-brand-lime">Start Here</span>.
            </>
          )}
        </h1>

        {/* Calm Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl text-pretty font-normal">
          {isRtl
            ? "المنتدى العلمي الدولي الأول في المنطقة المخصص لبحث أحدث الابتكارات في الذكاء الاصطناعي، والشبكات الموزعة للجيل السادس، والأمن السيبراني، والحوسبة المستدامة."
            : "The premier international academic conference converging frontier research across autonomous artificial intelligence, 6G distributed networks, cyber-physical security, and clean computing."}
        </p>

        {/* Clean Date & Location Row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground shadow-sm">
            <Calendar className="size-4 text-brand-lime shrink-0" />
            <span>{isRtl ? "15 – 17 كانون الأول 2027" : "December 15 – 17, 2027"}</span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground shadow-sm">
            <MapPin className="size-4 text-brand-emerald shrink-0" />
            <span>{isRtl ? "مركز موسكون، سان فرانسيسكو، أمريكا" : "The Moscone Center, San Francisco, USA"}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg text-sm font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover shadow-sm transition-all"
          >
            <span>{t("hero.cta.register")}</span>
            <ArrowIcon className="size-4" />
          </Link>

          <Link
            href="/call-for-papers"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border bg-card hover:bg-muted text-foreground transition-all shadow-sm"
          >
            <FileText className="size-4 text-brand-lime" />
            <span>{t("hero.cta.submit")}</span>
          </Link>

          <Link
            href="/schedule"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>{isRtl ? "استعراض البرنامج ←" : "Explore Schedule →"}</span>
          </Link>
        </div>

        {/* Minimalist, Calm Countdown Card */}
        <div className="mt-14 w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-border text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {isRtl ? "العد التنازلي للافتتاح" : "Countdown to Opening Ceremony"}
            </span>
            <span className="text-brand-lime font-mono font-medium">
              Dec 15, 2027
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3 pt-5">
            <div className="rounded-lg bg-muted/60 p-3 text-center border border-border/60">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-nums block">
                {timeLeft.days}
              </span>
              <span className="text-[11px] text-muted-foreground uppercase mt-0.5 block">
                {t("countdown.days")}
              </span>
            </div>

            <div className="rounded-lg bg-muted/60 p-3 text-center border border-border/60">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-nums block">
                {String(timeLeft.hours).padStart(2, "0")}
              </span>
              <span className="text-[11px] text-muted-foreground uppercase mt-0.5 block">
                {t("countdown.hours")}
              </span>
            </div>

            <div className="rounded-lg bg-muted/60 p-3 text-center border border-border/60">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-nums block">
                {String(timeLeft.minutes).padStart(2, "0")}
              </span>
              <span className="text-[11px] text-muted-foreground uppercase mt-0.5 block">
                {t("countdown.minutes")}
              </span>
            </div>

            <div className="rounded-lg bg-muted/60 p-3 text-center border border-border/60">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-brand-lime tabular-nums block">
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
              <span className="text-[11px] text-muted-foreground uppercase mt-0.5 block">
                {t("countdown.seconds")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
