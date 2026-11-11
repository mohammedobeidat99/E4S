"use client";

import React from "react";
import { useI18n } from "@/context/I18nContext";
import { MapPin, Plane, Hotel, ShieldCheck, Mail, Compass, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export default function VenuePage() {
  const { isRtl } = useI18n();

  const hotels = [
    {
      name: "The St. Regis San Francisco",
      stars: "5-Star Luxury",
      distanceEn: "3 mins walk from venue",
      distanceAr: "3 دقائق مشياً من موقع المؤتمر",
      rateEn: "Special Delegate Rate: $220 / night",
      rateAr: "سعر تفضيلي للمشاركين: 220$ / الليلة",
    },
    {
      name: "San Francisco Marriott Marquis",
      stars: "4-Star Executive",
      distanceEn: "Adjacent to Moscone Center",
      distanceAr: "ملاصق لمركز موسكون مباشرة",
      rateEn: "Special Delegate Rate: $195 / night",
      rateAr: "سعر تفضيلي للمشاركين: 195$ / الليلة",
    },
    {
      name: "W San Francisco",
      stars: "4-Star Tech & Modern",
      distanceEn: "2 mins from venue",
      distanceAr: "دقيقتان من موقع المؤتمر",
      rateEn: "Special Delegate Rate: $180 / night",
      rateAr: "سعر تفضيلي للمشاركين: 180$ / الليلة",
    },
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald text-xs font-semibold mb-3">
            <MapPin className="w-3.5 h-3.5" />
            <span>{isRtl ? "المكان وتسهيلات السفر — أمريكا" : "CONFERENCE VENUE & TRAVEL — USA"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "موقع المؤتمر والإقامة في سان فرانسيسكو، أمريكا" : "Venue, Accommodation & Travel in San Francisco"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "يقام مؤتمر إكسميرج في مركز موسكون للمؤتمرات الشهير في سان فرانسيسكو، كاليفورنيا، الولايات المتحدة الأمريكية، مع توفير كافة التسهيلات اللوجستية وتأشيرات السفر للمشاركين الدوليين."
              : "Xmerg 2027 takes place at the world-renowned Moscone Center in San Francisco, California, USA, with comprehensive logistic and visa facilitation for global delegates."}
          </p>
        </div>

        {/* Venue Spotlight Card */}
        <div className="rounded-2xl border border-border bg-ink-surface overflow-hidden mb-12 grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                OFFICIAL VENUE • USA
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-3">
                {isRtl ? "مركز موسكون للمؤتمرات والمعارض التقنية" : "The Moscone Center & Tech Summit Hall"}
              </h2>
              <p className="text-xs text-brand-emerald font-semibold mt-1">
                747 Howard Street, San Francisco, California 94103, United States
              </p>

              <p className="mt-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {isRtl
                  ? "أحد أبرز مراكز المؤتمرات التقنية في العالم وعاصمة الابتكار التكنولوجي؛ مجهز بأحدث البنى التحتية الذكية، وقاعات العرض العملاقة، وشبكات الجيل القادم، ومساحات مخصصة لورش العمل والمعارض العلمية."
                  : "One of the world's flagship technology convention complexes situated in Silicon Valley's epicenter, equipped with advanced smart infrastructure, ultra-high-speed connectivity, and expansive keynote auditoriums."}
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-white/5 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "السعة الكلية" : "Auditorium Capacity"}</span>
                  <span className="font-bold text-foreground">3,500+ Delegates</span>
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "قاعات الجلسات" : "Breakout Halls"}</span>
                  <span className="font-bold text-foreground">8 Dedicated Tracks</span>
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "المعرض التقني" : "Expo Area"}</span>
                  <span className="font-bold text-foreground">5,000 m²</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>GPS: 37.7842° N, 122.4016° W</span>
              <a
                href="https://maps.google.com/?q=The+Moscone+Center+San+Francisco"
                target="_blank"
                rel="noreferrer"
                className="text-brand-lime hover:underline flex items-center gap-1 font-semibold"
              >
                <span>{isRtl ? "فتح الخريطة (Google Maps)" : "Open in Google Maps"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-ink-raised relative min-h-[300px] flex items-center justify-center p-8 border-t lg:border-t-0 lg:border-s border-border text-center">
            <div className="max-w-xs">
              <Compass className="w-12 h-12 text-brand-lime mx-auto mb-3 opacity-80" />
              <h3 className="text-base font-bold text-foreground">
                {isRtl ? "قلب وادي السيليكون وسان فرانسيسكو" : "Silicon Valley & Downtown Center"}
              </h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                {isRtl
                  ? "موقع حيوي متصل بقطارات BART وحافلات المطار السريعة، تحيط به مقرات كبرى شركات الذكاء الاصطناعي والجامعات المرموقة كستانفورد وبيركلي."
                  : "Centrally connected via BART rapid rail and airport expresses, adjacent to leading AI labs and prestigious universities like Stanford and UC Berkeley."}
              </p>
            </div>
          </div>
        </div>

        {/* Airport & Visa Guidance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Airport Transfer */}
          <div className="rounded-xl border border-border bg-ink-surface p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-brand-lime/10 text-brand-lime">
                <Plane className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "الوصول والانتقال من المطار" : "Airport Transit (SFO / OAK)"}
                </h3>
                <span className="text-xs text-muted-foreground">San Francisco International Airport</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isRtl
                ? "يبعد مطار سان فرانسيسكو الدولي (SFO) 20 دقيقة فقط عبر قطار BART المباشر لمحطة شارع بويل (Powell St Station) الملاصقة لمركز المؤتمرات، مع توفير باصات نقل خاصة للمشاركين."
                : "San Francisco International Airport (SFO) connects directly in 20 minutes via BART rapid transit to Powell Street Station adjacent to the convention campus."}
            </p>
          </div>

          {/* Visa Support */}
          <div className="rounded-xl border border-border bg-ink-surface p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-brand-emerald/10 text-brand-emerald">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "تأشيرات الدخول لأمريكا (B1/B2 & ESTA)" : "U.S. Visa & ESTA Facilitation"}
                </h3>
                <span className="text-xs text-muted-foreground">International Delegations</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isRtl
                ? "يحصل جميع الباحثين المقبولة أوراقهم على خطاب دعوة رسمي أمريكي مختوم ومصدق لتسهيل استخراج تأشيرة الدخول للولايات المتحدة (B1/B2 Visa) عبر بوابتهم الإلكترونية فور اعتماد التحقق."
                : "Authors with accepted papers receive an official notarized U.S. Conference Invitation Letter for B1/B2 consular visa or ESTA expedited processing directly via their portal."}
            </p>
          </div>
        </div>

        {/* Partner Hotels */}
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
            <Hotel className="w-5 h-5 text-brand-lime" />
            <span>{isRtl ? "الفنادق الشريكة وأسعار الإقامة المخفضة" : "Partner Accommodation & Special Delegate Rates"}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hotels.map((h, i) => (
              <div key={i} className="rounded-xl border border-border bg-ink-surface p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-brand-lime">{h.stars}</span>
                  <h3 className="text-base font-bold text-foreground mt-1">{h.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{isRtl ? h.distanceAr : h.distanceEn}</p>
                  <div className="mt-4 p-3 rounded-lg bg-white/5 border border-border text-xs font-semibold text-brand-emerald">
                    {isRtl ? h.rateAr : h.rateEn}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border text-[11px] text-muted-foreground">
                  {isRtl ? "رمز الخصم: XMERG2027 عند الحجز" : "Promo code: XMERG2027 at booking"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
