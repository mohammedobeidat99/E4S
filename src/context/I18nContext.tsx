"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Locale = "en" | "ar";

export interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

export const DICTIONARY: Translations = {
  // Navigation
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.about": { en: "About", ar: "عن المؤتمر" },
  "nav.cfp": { en: "Call for Papers", ar: "تقديم الأوراق" },
  "nav.schedule": { en: "Program", ar: "البرنامج" },
  "nav.speakers": { en: "Speakers", ar: "المتحدثون" },
  "nav.venue": { en: "Venue", ar: "المكان" },
  "nav.sponsors": { en: "Sponsors", ar: "الرعاة" },
  "nav.contact": { en: "Contact", ar: "اتصل بنا" },
  "nav.portal": { en: "Author Portal", ar: "بوابة الباحث" },
  "nav.admin": { en: "Dashboard", ar: "لوحة التحكم" },
  "nav.login": { en: "Sign In", ar: "تسجيل الدخول" },
  "nav.register": { en: "Register", ar: "حساب جديد" },
  "nav.logout": { en: "Sign Out", ar: "تسجيل الخروج" },

  // Hero & General
  "hero.tagline": { en: "INNOVATIONS START HERE", ar: "الابتكارات تبدأ من هنا" },
  "hero.edition": { en: "1st Edition • October 18–20, 2026", ar: "الدورة الأولى • 18–20 تشرين الأول 2026" },
  "hero.title": { en: "Converging Frontier Science & Sovereign Technologies", ar: "ملتقى العلوم المتقدمة والتقنيات السيادية الواعدة" },
  "hero.subtitle": {
    en: "The inaugural international forum uniting world-leading scholars, sovereign labs, and industrial visionaries to shape autonomous intelligence, distributed resilience, and clean compute.",
    ar: "المنتدى الدولي الأول الجامع لنخبة العلماء ومختبرات الابتكار وقادة الصناعة لرسم ملامح الذكاء الذاتي والشبكات الموزعة والحوسبة الخضراء المستدامة.",
  },
  "hero.cta.register": { en: "Register as Attendee", ar: "سجّل الآن للحضور" },
  "hero.cta.submit": { en: "Submit Paper", ar: "قدّم ورقة بحثية" },
  "hero.dates": { en: "December 15 – 17, 2027", ar: "15 – 17 كانون الأول 2027" },
  "hero.venue": { en: "The Moscone Center • San Francisco, USA", ar: "مركز موسكون • سان فرانسيسكو، أمريكا" },

  // Countdown
  "countdown.days": { en: "Days", ar: "أيام" },
  "countdown.hours": { en: "Hours", ar: "ساعات" },
  "countdown.minutes": { en: "Mins", ar: "دقائق" },
  "countdown.seconds": { en: "Secs", ar: "ثوانٍ" },

  // Tracks section
  "tracks.title": { en: "Conference Scientific Tracks", ar: "المسارات العلمية للمؤتمر" },
  "tracks.subtitle": { en: "Four peer-reviewed disciplines exploring cross-disciplinary breakthroughs", ar: "أربعة مسارات بحثية محكمة تستكشف الابتكارات البينية" },

  // Speakers section
  "speakers.title": { en: "Distinguished Keynotes", ar: "المتحدثون الرئيسيون" },
  "speakers.subtitle": { en: "Pioneering minds sharing transformative insights", ar: "نخبة من الرواد لمشاركة الرؤى العلمية المستقبلية" },

  // Dates section
  "dates.title": { en: "Important Deadlines", ar: "تواريخ هامة ومواعيد التسليم" },
  "dates.subtitle": { en: "Mark your calendar for paper submissions and registration milestones", ar: "جدول المواعيد النهائية لتسليم الأوراق والتسجيل" },

  // Auth & Roles
  "role.attendee": { en: "Attendee", ar: "مشارك" },
  "role.author": { en: "Author / Researcher", ar: "باحث / مؤلف" },
  "role.reviewer": { en: "Peer Reviewer", ar: "محكّم علمي" },
  "role.admin": { en: "Primary Administrator", ar: "المدير الرئيسي للداشبورد" },

  // Verification status
  "status.pending_verification": { en: "Pending ID Verification", ar: "قيد تدقيق الهوية" },
  "status.approved": { en: "Identity Verified", ar: "تم التحقق والاعتماد" },
  "status.rejected": { en: "Verification Rejected", ar: "تم رفض التوثيق" },
  "status.needs_correction": { en: "Action Required / Re-upload", ar: "مطلوب تصحيح الوثيقة" },

  // Paper status
  "paper.submitted": { en: "Submitted", ar: "تم التقديم" },
  "paper.under_review": { en: "Under Review", ar: "قيد التحكيم" },
  "paper.revision_required": { en: "Major Revision Required", ar: "مطلوب تعديلات جوهرية" },
  "paper.accepted_with_minor_revision": { en: "Accepted with Minor Revisions", ar: "مقبول مع تعديلات طفيفة" },
  "paper.accepted": { en: "Accepted for Presentation", ar: "مقبول للعرض" },
  "paper.rejected": { en: "Declined", ar: "غير مقبول" },
  "paper.camera_ready": { en: "Camera-Ready Received", ar: "تم استلام النسخة النهائية" },
  "paper.scheduled": { en: "Programmed / Scheduled", ar: "مُدرج في جدول الجلسات" },

  // Common UI
  "ui.loading": { en: "Loading...", ar: "جاري التحميل..." },
  "ui.save": { en: "Save Changes", ar: "حفظ التعديلات" },
  "ui.cancel": { en: "Cancel", ar: "إلغاء" },
  "ui.view": { en: "View Details", ar: "عرض التفاصيل" },
  "ui.edit": { en: "Edit", ar: "تعديل" },
  "ui.delete": { en: "Delete", ar: "حذف" },
  "ui.download": { en: "Download", ar: "تحميل" },
  "ui.upload": { en: "Upload File", ar: "رفع ملف" },
  "ui.search": { en: "Search...", ar: "بحث..." },
  "ui.filter": { en: "Filter", ar: "تصفية" },
  "ui.all": { en: "All", ar: "الكل" },
  "ui.back": { en: "Back", ar: "رجوع" },
  "ui.next": { en: "Next Step", ar: "الخطوة التالية" },
  "ui.submit": { en: "Submit", ar: "إرسال" },
  "ui.confirm": { en: "Confirm", ar: "تأكيد" },
  "ui.demo_accounts": { en: "Instant Demo Credentials", ar: "حسابات تجريبية سريعة" },
};

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  isRtl: boolean;
  dir: "rtl" | "ltr";
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = localStorage.getItem("xmerg_locale") as Locale | null;
    if (saved && (saved === "en" || saved === "ar")) {
      setLocaleState(saved);
      document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = saved;
    } else {
      document.documentElement.dir = "ltr";
      document.documentElement.lang = "en";
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("xmerg_locale", newLocale);
    document.documentElement.dir = newLocale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = newLocale;
  };

  const isRtl = locale === "ar";
  const dir = isRtl ? "rtl" : "ltr";

  const t = (key: string): string => {
    const entry = DICTIONARY[key];
    if (!entry) return key;
    return entry[locale] || entry.en || key;
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, isRtl, dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
