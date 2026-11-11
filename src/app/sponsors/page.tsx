"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { Award, Check, Mail, Send, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export default function SponsorsPage() {
  const { isRtl } = useI18n();
  const [submitted, setSubmitted] = useState(false);

  const packages = [
    {
      name: "Diamond Partner",
      nameAr: "الشريك الماسي",
      investment: "$15,000",
      color: "border-brand-lime bg-brand-lime/[0.04]",
      badgeColor: "bg-brand-lime text-ink-void",
      featuresEn: [
        "Exclusive 24 m² Prime Exhibition Pavilion",
        "5-Minute Address at Opening Plenary Ceremony",
        "10 Full Conference VIP Delegate Passes",
        "Prominent Logo on all Official Proceedings & Banners",
        "Full-Page Ad in Conference Digital Catalog",
        "VIP Gala Dinner Table for 10 Guests",
      ],
      featuresAr: [
        "جناح عرض رئيسي بمساحة 24 م² في مدخل المعرض",
        "كلمة ترحيبية مدتها 5 دقائق في الجلسة الافتتاحية",
        "10 بطاقات مشاركة VIP شاملة جميع الفعاليات",
        "شعار بارز في كافة المطبوعات الرسمية والموقع الإلكتروني",
        "إعلان ملون صفحة كاملة في دليل المؤتمر الرسمي",
        "طاولة ضيافة خاصة لـ 10 أشخاص في العشاء الملكي الختامي",
      ],
    },
    {
      name: "Platinum Sponsor",
      nameAr: "الراعي البلاتيني",
      investment: "$9,500",
      color: "border-brand-emerald bg-brand-emerald/[0.04]",
      badgeColor: "bg-brand-emerald text-white",
      featuresEn: [
        "16 m² Exhibition Booth",
        "Co-Hosting Recognition for Technical Track",
        "6 Full Conference VIP Delegate Passes",
        "Logo on Web Portal, Badges & Signage",
        "Half-Page Ad in Conference Catalog",
        "4 VIP Gala Dinner Passes",
      ],
      featuresAr: [
        "جناح عرض مميز بمساحة 16 م² في صالة الابتكار",
        "رعاية مسار علمي تقني محدد بالاسم والشعار",
        "6 بطاقات حضور شاملة VIP",
        "شعار الراعي على بطاقات الحضور والمنصة الرقمية",
        "إعلان نصف صفحة في دليل المؤتمر",
        "4 بطاقات لعشاء المؤتمر الرسمي",
      ],
    },
    {
      name: "Gold Sponsor",
      nameAr: "الراعي الذهبي",
      investment: "$5,000",
      color: "border-amber-500/40 bg-amber-500/[0.03]",
      badgeColor: "bg-amber-500 text-ink-void",
      featuresEn: [
        "9 m² Standard Exhibition Stand",
        "3 Full Delegate Registrations",
        "Logo on Conference Website & Mobile Program",
        "Inclusion of Promotional Items in Delegate Bags",
        "2 VIP Gala Dinner Passes",
      ],
      featuresAr: [
        "مساحة عرض قياسية 9 م²",
        "3 بطاقات حضور معتمدة لوفد الشركة",
        "الشعار على الموقع الإلكتروني والكتيب الرقمي",
        "إدراج مطبوعات تسويقية في حقيبة المشاركين",
        "بطاقتان لحفل العشاء الختامي",
      ],
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>{isRtl ? "شراكات الابتكار والرعاية" : "PARTNERSHIP OPPORTUNITIES"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "باقات الرعاية والشراكة الاستراتيجية" : "Sponsorship Packages & Industry Alliances"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "فرصة استثنائية للمؤسسات التقنية والصناعية الرائدة لعرض ابتكاراتها والتواصل مع نخبة من الباحثين وصنّاع القرار الإقليميين والدوليين."
              : "Position your brand at the vanguard of frontier computing, engaging leading researchers, tech executives, and government leaders."}
          </p>
        </div>

        {/* Tier Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {packages.map((pkg, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-8 flex flex-col justify-between transition-all ${pkg.color}`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase ${pkg.badgeColor}`}>
                    {isRtl ? pkg.nameAr : pkg.name}
                  </span>
                  <span className="text-2xl font-black font-display text-foreground">
                    {pkg.investment}
                  </span>
                </div>

                <div className="mt-6 space-y-3">
                  {(isRtl ? pkg.featuresAr : pkg.featuresEn).map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-foreground/90">
                      <Check className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <a
                  href="#inquiry"
                  className="w-full py-3 rounded-lg text-xs font-bold bg-white/5 hover:bg-brand-lime hover:text-ink-void border border-border transition-all block text-center"
                >
                  {isRtl ? "طلب هذا العرض" : "Inquire for this Package"}
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Sponsorship Inquiry Form */}
        <div id="inquiry" className="max-w-2xl mx-auto rounded-2xl border border-border bg-ink-surface p-8">
          <h3 className="text-xl font-bold font-display text-foreground mb-2">
            {isRtl ? "طلب ملف الرعاية والمناقشة المباشرة" : "Request Sponsorship Prospectus"}
          </h3>
          <p className="text-xs text-muted-foreground mb-6">
            {isRtl
              ? "أدخل بيانات شركتك وسيقوم مسؤول الشراكات الاستراتيجية بالتواصل معكم خلال 24 ساعة."
              : "Fill in your organization details to receive the comprehensive partnership brochure."}
          </p>

          {submitted ? (
            <div className="p-6 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-center">
              <CheckCircle2 className="w-10 h-10 text-brand-emerald mx-auto mb-2" />
              <h4 className="text-sm font-bold text-foreground">
                {isRtl ? "تم استلام طلبكم بنجاح!" : "Thank You for Your Interest"}
              </h4>
              <p className="text-xs text-muted-foreground mt-1">
                {isRtl
                  ? "تم إرسال الملف التفصيلي إلى بريدكم وسيتواصل معكم فريق العلاقات خلال ساعات."
                  : "Our corporate relations chair will contact you shortly with custom sponsorship terms."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "اسم المؤسسة / الشركة" : "Company / Organization"}
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Apex Global Tech"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الاسم الكامل للمسؤول" : "Contact Person"}
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Eng. Khalid Mansour"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "البريد الإلكتروني المهني" : "Work Email"}
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="partner@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الباقة المستهدفة" : "Target Package"}
                  </label>
                  <select className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none">
                    <option value="diamond">Diamond Partner ($15,000)</option>
                    <option value="platinum">Platinum Sponsor ($9,500)</option>
                    <option value="gold">Gold Sponsor ($5,000)</option>
                    <option value="custom">Custom Academic / Expo Sponsor</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-opacity flex items-center justify-center gap-2 mt-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isRtl ? "إرسال طلب الرعاية" : "Submit Sponsorship Request"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
