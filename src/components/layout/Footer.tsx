"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { E4SLogo } from "@/components/brand/E4SLogo";
import { Mail, MapPin, Calendar, ShieldCheck } from "lucide-react";
import { CONFERENCE_TRACKS, SITE_CONFIG } from "@/config/site";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";

export function Footer() {
  const { t, isRtl } = useI18n();
  const pathname = usePathname();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);

  useEffect(() => {
    let isMounted = true;
    settingsService.getSettings().then((s) => {
      if (isMounted) setSettings(s);
    }).catch(() => {});

    const handleSettingsUpdate = (e: any) => {
      if (e?.detail) {
        setSettings(e.detail);
      } else {
        settingsService.getSettings().then((s) => {
          if (isMounted) setSettings(s);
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

  // Portals and Dashboards have their own minimal footers
  if (pathname.startsWith("/portal") || pathname.startsWith("/admin")) {
    return null;
  }

  const confName = isRtl
    ? settings?.nameAr || "مؤتمر E4S الدولي 2027"
    : settings?.nameEn || "E4S International Conference 2027";

  const datesText = isRtl
    ? "15 – 16 حزيران 2027"
    : "June 15 – 16, 2027";

  const venueText = isRtl
    ? `${settings?.venueNameAr || "جامعة ولاية كارولاينا الشمالية A&T"}، ${settings?.venueCityAr || "غرينزبورو، كارولاينا الشمالية، الولايات المتحدة"}`
    : `${settings?.venueNameEn || "North Carolina A&T State University"}, ${settings?.venueCityEn || "Greensboro, North Carolina, USA"}`;

  const email = settings?.secretariatEmail || SITE_CONFIG.secretariatEmail || "secretariat@e4sconference.org";

  return (
    <footer className="bg-card border-t border-border pt-16 pb-12 text-muted-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-border">
          {/* Col 1: Brand & Identity */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <E4SLogo size="lg" showTagline={true} />
              <p className="mt-4 text-sm leading-relaxed text-foreground/80 max-w-sm">
                {isRtl
                  ? "المؤتمر الدولي للطاقة والهندسة والبيئة من أجل الاستدامة (E4S 2027) برعاية واستضافة جامعة ولاية كارولاينا الشمالية الزراعية والتقنية."
                  : "International Conference on Energy, Engineering, and Environment for Sustainability (E4S 2027), hosted by North Carolina A&T State University."}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 text-xs text-foreground/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-lime shrink-0" />
                <span className="font-semibold">{datesText}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-emerald shrink-0" />
                <span>{venueText}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-lime shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-brand-lime transition-colors underline-offset-4 hover:underline"
                >
                  {email}
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Scientific Tracks */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "المسارات العلمية" : "Scientific Tracks"}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {CONFERENCE_TRACKS.map((trk) => (
                <li key={trk.id}>
                  <Link
                    href={`/call-for-papers#${trk.id}`}
                    className="hover:text-brand-lime transition-colors block"
                  >
                    <span className="text-[10px] text-brand-lime font-mono me-1.5">{trk.code}:</span>
                    {isRtl ? trk.titleAr : trk.titleEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Authors & Submissions */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "المؤلفون والتقديم" : "Authors & Papers"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/call-for-papers" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "إرشادات تقديم الأوراق" : "Author Guidelines"}
                </Link>
              </li>
              <li>
                <Link href="/call-for-papers#templates" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "تحميل قوالب الأوراق (Word / LaTeX)" : "Manuscript Templates (Word/LaTeX)"}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "إنشاء حساب باحث والتحقق" : "Register & Verify Account"}
                </Link>
              </li>
              <li>
                <Link href="/portal/submissions/new" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "تقديم ورقة جديدة" : "Submit New Paper"}
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "البرنامج الزمني للمؤتمر" : "Conference Program"}
                </Link>
              </li>
              <li>
                <Link href="/exhibit" className="hover:text-brand-lime transition-colors">
                  Exhibitors
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "السياسات والاعتماد" : "Governance & Integrity"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/policies" className="hover:text-brand-lime transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-emerald" />
                  <span>Conference Policies &amp; Governance</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-brand-lime transition-colors">
                  Privacy &amp; Credential Protection
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-lime transition-colors">
                  Terms &amp; Participation Policies
                </Link>
              </li>
              <li>
                <Link href="/about#committee" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "اللجنة العلمية والتوجيهية" : "Steering Committee"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "الدعم وأمانة المؤتمر" : "Conference Secretariat"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner with Wordmark Tagline */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2027 {confName}. {isRtl ? (settings?.hostAr || "برعاية جامعة ولاية كارولاينا الشمالية الزراعية والتقنية") : `Hosted by ${settings?.hostEn || "North Carolina A&T State University"}`}.</p>

          <div className="font-display font-bold uppercase tracking-tagline text-[11px] text-brand-lime">
            {isRtl ? (settings?.taglineAr || "أفكار  ابتكار  أثر") : (settings?.taglineEn || "IDEAS   INNOVATION   IMPACT")}
          </div>
        </div>
      </div>
    </footer>
  );
}
