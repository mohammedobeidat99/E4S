"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { MapPin, Plane, Hotel, ShieldCheck, Mail, Compass, ExternalLink, Tag } from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import { PartnerHotel, HotelSectionSettings } from "@/types/hotel";
import { hotelService, DEFAULT_HOTEL_SETTINGS, INITIAL_HOTELS } from "@/services/hotelService";

export default function VenuePage() {
  const { isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);
  const [hotels, setHotels] = useState<PartnerHotel[]>(INITIAL_HOTELS);
  const [hotelSettings, setHotelSettings] = useState<HotelSectionSettings>(DEFAULT_HOTEL_SETTINGS);

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});

    const unsubscribe = hotelService.subscribe((htls, sets) => {
      setHotels(htls);
      setHotelSettings(sets);
    });
    return () => unsubscribe();
  }, []);

  const venueName = isRtl
    ? settings?.venueNameAr || "حرم جامعة ولاية كارولاينا الشمالية الزراعية والتقنية"
    : settings?.venueNameEn || "North Carolina Agricultural and Technical State University Campus";

  const venueCity = isRtl
    ? settings?.venueCityAr || "غرينزبورو، كارولاينا الشمالية، الولايات المتحدة الأمريكية"
    : settings?.venueCityEn || "Greensboro, North Carolina, USA";

  return (
    <div className="py-12 sm:py-16 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald text-xs font-semibold mb-3">
            <MapPin className="size-3.5" />
            <span>{isRtl ? "المكان وتسهيلات السفر — الولايات المتحدة" : "CONFERENCE VENUE & TRAVEL — USA"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "موقع المؤتمر وحرم جامعة ولاية كارولاينا الشمالية A&T" : "Venue, Accommodation & Travel in Greensboro, NC"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "يقام مؤتمر E4S الدولي 2027 في رحاب جامعة ولاية كارولاينا الشمالية الزراعية والتقنية بمدينة غرينزبورو، كارولاينا الشمالية، الولايات المتحدة الأمريكية، مع توفير كافة التسهيلات اللوجستية وتأشيرات السفر للمشاركين الدوليين."
              : "E4S International Conference 2027 convenes at North Carolina A&T State University in Greensboro, North Carolina, USA, featuring world-class auditoriums, modern laboratories, and comprehensive travel support."}
          </p>
        </div>

        {/* Venue Spotlight Card */}
        <div className="rounded-2xl border border-border bg-card overflow-hidden mb-12 grid grid-cols-1 lg:grid-cols-12 shadow-sm">
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                OFFICIAL VENUE • USA
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-3">
                {venueName}
              </h2>
              <p className="text-xs text-brand-emerald font-semibold mt-1">
                1601 E Market St, Greensboro, North Carolina 27411, United States
              </p>

              <p className="mt-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {isRtl
                  ? "إحدى أقدم وأعرق المؤسسات الأكاديمية والبحثية الرائدة في مجالات الهندسة، والتكنولوجيا النظيفة، وعلوم البيئة في الولايات المتحدة، والمصنفة ضمن كبرى مراكز الابتكار المستدام."
                  : "A distinguished premier public high-research university globally renowned for doctoral engineering programs, energy innovation, nanomanufacturing centers, and cutting-edge agricultural stewardship."}
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-muted/60 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "سعة المدرج الرئيسي" : "Auditorium Capacity"}</span>
                  <span className="font-bold text-foreground">2,500+ Delegates</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/60 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "المسارات الأربعة" : "Scientific Tracks"}</span>
                  <span className="font-bold text-foreground">4 Dedicated Halls</span>
                </div>
                <div className="p-3 rounded-lg bg-muted/60 border border-border">
                  <span className="text-muted-foreground block text-[10px] uppercase">{isRtl ? "معرض الابتكار" : "Expo & Posters"}</span>
                  <span className="font-bold text-foreground">3,200 m²</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>GPS: 36.0726° N, 79.7733° W</span>
              <a
                href="https://maps.google.com/?q=North+Carolina+A%26T+State+University"
                target="_blank"
                rel="noreferrer"
                className="text-brand-lime hover:underline flex items-center gap-1 font-semibold"
              >
                <span>{isRtl ? "فتح الخريطة (Google Maps)" : "Open in Google Maps"}</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-muted/30 relative min-h-[300px] flex items-center justify-center p-8 border-t lg:border-t-0 lg:border-s border-border text-center">
            <div className="max-w-xs">
              <Compass className="size-12 text-brand-lime mx-auto mb-3 opacity-80" />
              <h3 className="text-base font-bold text-foreground">
                {isRtl ? "مركز التكنولوجيا في كارولاينا الشمالية" : "Piedmont Triad Innovation Hub"}
              </h3>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                {isRtl
                  ? "موقع استراتيجي وسط ولاية كارولاينا الشمالية، يرتبط بمطارات دولية سريعة ومراكز تصنيع وتكنولوجيا متقدمة."
                  : "Located at the heart of North Carolina's research and industrial corridor, connected to major aviation hubs and green innovation parks."}
              </p>
            </div>
          </div>
        </div>

        {/* Airport & Visa Guidance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Airport Transfer */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-brand-lime/10 text-brand-lime">
                <Plane className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "الوصول والانتقال من المطار (PTI / CLT / RDU)" : "Airport Transit (PTI / CLT / RDU)"}
                </h3>
                <span className="text-xs text-muted-foreground">Piedmont Triad & Regional Hubs</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isRtl
                ? "يبعد مطار بيدمونت ترياد الدولي (PTI) 15 دقيقة فقط عن حرم الجامعة، كما تتوفر رحلات ربط مباشرة وسريعة عبر مطاري شارلوت دوغلاس (CLT) ورالي درم (RDU) مع توفير حافلات مخصصة لوفود المؤتمر."
                : "Piedmont Triad International Airport (PTI) is 15 minutes from campus. Charlotte Douglas (CLT) and Raleigh-Durham (RDU) provide extensive international connections with conference shuttle links."}
            </p>
          </div>

          {/* Visa Support */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-brand-emerald/10 text-brand-emerald">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "تأشيرات الدخول لأمريكا (B1/B2 & ESTA)" : "U.S. Visa & ESTA Facilitation"}
                </h3>
                <span className="text-xs text-muted-foreground">Official Notarized Invitations</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isRtl
                ? "يحصل جميع الباحثين والمشاركين المعتمدين على خطاب دعوة رسمي أمريكي مصدق من أمانة المؤتمر لتسهيل استخراج تأشيرة الدخول للولايات المتحدة (B1/B2) عبر بوابتهم الإلكترونية فور قبول أبحاثهم."
                : "Authors with accepted submissions and accredited delegates receive an official stamped U.S. Conference Invitation Letter to expedite B1/B2 consular visa and ESTA clearance."}
            </p>
          </div>
        </div>

        {/* Partner Hotels */}
        {hotelSettings.isVisible && (
          <div>
            <h2 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
              <Hotel className="size-5 text-brand-lime" />
              <span>
                {isRtl
                  ? hotelSettings.sectionTitleAr || "الفنادق الشريكة وأسعار الإقامة المخفضة"
                  : hotelSettings.sectionTitleEn || "Partner Accommodation & Special Delegate Rates"}
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {hotels
                .filter((h) => h.isPublished)
                .map((h) => (
                  <div key={h.id} className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between shadow-sm hover:border-brand-lime/40 transition-all duration-200">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-brand-lime">
                        {isRtl ? h.starsAr || h.starsEn : h.starsEn}
                      </span>
                      <h3 className="text-base font-bold text-foreground mt-1">
                        {isRtl ? h.nameAr || h.nameEn : h.nameEn}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {isRtl ? h.distanceAr || h.distanceEn : h.distanceEn}
                      </p>
                      <div className="mt-4 p-3 rounded-lg bg-muted border border-border text-xs font-semibold text-brand-emerald">
                        {isRtl ? h.rateAr || h.rateEn : h.rateEn}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                      <span>
                        {isRtl ? `رمز الخصم: ${h.promoCode} عند الحجز` : `Promo code: ${h.promoCode} at booking`}
                      </span>

                      {h.bookingUrl && (
                        <a
                          href={h.bookingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-brand-emerald hover:underline flex items-center gap-1 font-sans"
                        >
                          <span>{isRtl ? "حجز" : "Book"}</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
