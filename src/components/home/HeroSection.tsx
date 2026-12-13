"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import { HomeBlock } from "@/contracts/cms";
import { E4SMotif } from "@/components/brand/E4SMotif";
import {
  Calendar,
  MapPin,
  ArrowRight,
  ArrowLeft,
  FileText,
  UserPlus,
  Handshake,
  Store,
  Sparkles,
} from "lucide-react";

interface HeroSectionProps {
  block?: HomeBlock;
}

export function HeroSection({ block }: HeroSectionProps) {
  const { t, isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);

  useEffect(() => {
    let isMounted = true;
    settingsService.getSettings().then((s) => {
      if (isMounted && s) setSettings(s);
    }).catch(() => {});

    const handleSettingsUpdate = (e: any) => {
      if (e?.detail) {
        setSettings(e.detail);
      } else {
        settingsService.getSettings().then((s) => {
          if (isMounted && s) setSettings(s);
        }).catch(() => {});
      }
    };

    window.addEventListener("e4s_settings_updated", handleSettingsUpdate);
    window.addEventListener("storage", handleSettingsUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("e4s_settings_updated", handleSettingsUpdate);
      window.removeEventListener("storage", handleSettingsUpdate);
    };
  }, []);

  // Conference Target Date: defaults to June 15, 2027 or live settings
  const targetDateStr = settings?.startDate || "2027-06-15";
  const targetDate = new Date(`${targetDateStr}T09:00:00Z`).getTime();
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

  // Resolve dynamic texts from live conference settings or CMS block fallback
  const defaultHeadlineEn = "E4S International Conference 2027";
  const defaultHeadlineAr = "مؤتمر E4S الدولي 2027";
  const headlineText = isRtl
    ? (settings?.nameAr || block?.headlineAr || defaultHeadlineAr)
    : (settings?.nameEn || block?.headlineEn || defaultHeadlineEn);

  const defaultTaglineEn = "Ideas  Innovation  Impact";
  const defaultTaglineAr = "أفكار  ابتكار  أثر";
  const taglineText = isRtl
    ? (settings?.taglineAr || defaultTaglineAr)
    : (settings?.taglineEn || defaultTaglineEn);

  const defaultSubtitleEn =
    "The E4S International Conference 2027 (Energy, Engineering, and Environment for Sustainability) is an international conference dedicated to advancing research, fostering innovation, and strengthening global collaboration in energy, engineering, environmental stewardship, and sustainable development. Hosted by North Carolina A&T State University.";
  const defaultSubtitleAr =
    "المنتدى العلمي الدولي متعدد التخصصات لتعزيز أبحاث الطاقة، والابتكار الهندسي، والحفاظ على البيئة، والتنمية المستدامة برعاية جامعة ولاية كارولاينا الشمالية الزراعية والتقنية.";
  const rawSubtitleText = isRtl
    ? block?.subtitleAr || defaultSubtitleAr
    : block?.subtitleEn || defaultSubtitleEn;

  // Prevent duplicate tagline or stale legacy default subtitle from overriding the official conference description
  const subtitleText =
    rawSubtitleText === taglineText ||
    rawSubtitleText === "Ideas • Innovation • Impact" ||
    rawSubtitleText === "أفكار • ابتكار • أثر" ||
    rawSubtitleText.startsWith("An international multidisciplinary conference advancing research")
      ? (isRtl ? defaultSubtitleAr : defaultSubtitleEn)
      : rawSubtitleText;

  const datesText = isRtl
    ? (settings?.startDate && settings?.endDate
        ? `${settings.startDate} إلى ${settings.endDate}`
        : "15 – 16 حزيران 2027")
    : (settings?.startDate && settings?.endDate
        ? `${settings.startDate} – ${settings.endDate}`
        : "June 15 – 16, 2027");

  const venueCity = isRtl
    ? settings?.venueCityAr || "غرينزبورو، كارولاينا الشمالية، الولايات المتحدة"
    : settings?.venueCityEn || "Greensboro, North Carolina, USA";

  const venueName = isRtl
    ? settings?.venueNameAr || "جامعة ولاية كارولاينا الشمالية A&T"
    : settings?.venueNameEn || "North Carolina A&T State University";

  const defaultBadgeEn = `${venueName}  |  ${datesText}`;
  const defaultBadgeAr = `${venueName}  |  ${datesText}`;
  const badgeText = isRtl
    ? (block?.badgeAr || defaultBadgeAr)
    : (block?.badgeEn || defaultBadgeEn);

  const ctaPrimaryText = isRtl
    ? block?.ctaTextAr || "تقديم ملخص بحثي"
    : block?.ctaTextEn || "Submit Abstract";
  const ctaPrimaryUrl = block?.ctaUrl || "/call-for-papers";

  return (
    <section className="relative pt-12 pb-20 sm:pt-16 sm:pb-24 md:pt-20 md:pb-28 bg-background transition-colors duration-200 overflow-hidden">
      {/* Background Hero Image uploaded via Admin CMS */}
      {block?.imageUrl && (
        <div className="absolute inset-0 z-0 opacity-15 dark:opacity-20 pointer-events-none">
          <Image
            src={block.imageUrl}
            alt="Hero Background"
            fill
            priority
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>
      )}

      {/* Ambient luminous glow for modern depth and clarity */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[340px] bg-gradient-to-b from-brand-lime/15 via-brand-emerald/10 to-transparent blur-3xl pointer-events-none -z-0 opacity-70" />
      <E4SMotif className="opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Clear & Confident Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-display tracking-tight text-foreground leading-[1.3] sm:leading-[1.25] text-balance max-w-4xl pt-1 pb-1">
          {headlineText}
        </h1>

        {/* Polished Theme Dock: Ideas | Innovation | Impact (Without Dots) */}
        <div className="mt-4 flex items-center justify-center">
          <div className="inline-flex items-center justify-center px-6 sm:px-8 py-2 rounded-full border border-border/80 bg-card/80 backdrop-blur-md shadow-sm gap-4 sm:gap-6 text-sm sm:text-base md:text-lg font-bold tracking-wide">
            <span className="text-foreground/90 font-bold">Ideas</span>
            <span className="h-4 w-px bg-border/80" />
            <span className="text-brand-lime font-extrabold">Innovation</span>
            <span className="h-4 w-px bg-border/80" />
            <span className="text-foreground/90 font-bold">Impact</span>
          </div>
        </div>

        {/* Authoritative Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl text-pretty font-normal">
          {subtitleText}
        </p>

        {/* Date & Location Badges */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/80 bg-card/80 backdrop-blur-sm text-foreground shadow-sm">
            <Calendar className="size-4 text-brand-lime shrink-0" />
            <span className="font-semibold">{datesText}</span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/80 bg-card/80 backdrop-blur-sm text-foreground shadow-sm">
            <MapPin className="size-4 text-brand-lime shrink-0" />
            <span>{venueName}, {venueCity}</span>
          </div>
        </div>

        {/* Call to Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
          <Link
            href="/schedule"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all min-h-[44px]"
          >
            <Calendar className="size-4 text-brand-lime" />
            <span>Program</span>
          </Link>

          <a
            href="#special-programs"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all min-h-[44px]"
          >
            <FileText className="size-4" />
            <span>Special Programs</span>
          </a>

          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all min-h-[44px]"
          >
            <UserPlus className="size-4 text-brand-lime" />
            <span>{isRtl ? "التسجيل للحضور" : "Register"}</span>
          </Link>

          <Link
            href="/sponsors"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all min-h-[44px]"
          >
            <Handshake className="size-4 text-brand-lime" />
            <span>{isRtl ? "كن راعياً للحدث" : "Become a Sponsor"}</span>
          </Link>

          <Link
            href="/exhibit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold border border-border/80 bg-card/60 backdrop-blur-sm hover:bg-card hover:border-brand-lime/40 text-foreground shadow-sm transition-all min-h-[44px]"
          >
            <Store className="size-4 text-brand-lime" />
            <span>Exhibitors</span>
          </Link>
        </div>

        {/* Official Key Stats Bar */}
        <div className="mt-12 w-full max-w-3xl text-start">
          <div className="mb-3 px-1">
            <h2 className="text-base sm:text-lg font-bold font-display text-foreground">
              E4S 2027 at a Glance
            </h2>
            <p className="text-xs sm:text-sm italic text-muted-foreground mt-0.5">
              Our anticipated participation, international reach, and research contributions.
            </p>
          </div>

          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/80 shadow-sm text-center">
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

          <p className="mt-2.5 px-1 text-[11px] sm:text-xs text-muted-foreground">
            Figures represent conference planning targets and are subject to change.
          </p>
        </div>

        {/* Dynamic Countdown Box */}
        <div className="mt-10 w-full max-w-lg p-5 rounded-xl border border-border/80 bg-card/80 backdrop-blur-sm shadow-sm text-center">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-3 font-semibold">
            <span>{isRtl ? "العد التنازلي لحفل الافتتاح" : "Countdown to Opening Ceremony"}</span>
            <span className="text-brand-lime font-mono">{datesText}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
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
