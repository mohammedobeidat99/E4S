"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import {
  Award,
  Check,
  Send,
  CheckCircle2,
  Building2,
  Sparkles,
  Download,
  Users,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import {
  SPONSOR_TIER_CONFIG,
  SponsorTier,
  SponsorProfile,
} from "@/contracts/sponsors";
import {
  getSponsors,
  submitSponsorInquiry,
} from "@/services/sponsorService";

export default function SponsorsPage() {
  const { isRtl } = useI18n();
  const [sponsors, setSponsors] = useState<SponsorProfile[]>([]);
  const [selectedTier, setSelectedTier] = useState<SponsorTier>("diamond");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    country: "United States",
    targetTier: "diamond" as SponsorTier,
    message: "",
  });

  useEffect(() => {
    getSponsors().then(setSponsors);
  }, []);

  const handleOpenInquiry = (tier: SponsorTier) => {
    setSelectedTier(tier);
    setFormData((prev) => ({ ...prev, targetTier: tier }));
    setShowInquiryModal(true);
    setInquirySubmitted(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSponsorInquiry(formData);
    setInquirySubmitted(true);
  };

  const tiers: SponsorTier[] = ["diamond", "platinum", "gold", "silver", "academic_partner"];

  return (
    <div className="py-12 sm:py-20 min-h-screen bg-[#0b0f19] text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-lime/10 border border-brand-lime/30 text-brand-lime text-xs font-bold tracking-wider uppercase mb-4 shadow-[0_0_15px_rgba(163,230,53,0.15)]">
            <Award className="w-3.5 h-3.5" />
            <span>{isRtl ? "شراكات الابتكار والصناعة 2027" : "Industry Alliances & Sponsorship"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-white tracking-tight leading-tight">
            {isRtl
              ? "باقات الرعاية والشراكة الاستراتيجية"
              : "Sponsorship Packages & Strategic Partnerships"}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-gray-300 leading-relaxed">
            {isRtl
              ? "انضم إلى رواد الطاقة والهندسة والبيئة والاستدامة في مؤتمر E4S 2027 بجامعة ولاية كارولاينا الشمالية الزراعية والتقنية (15-16 يونيو 2027). اعرض حلولك التقنية وتواصل مع نخبة الباحثين وصناع القرار."
              : "Align your brand with world-class clean energy, engineering, and climate pioneers at E4S 2027 hosted by North Carolina A&T State University (June 15-16, 2027). Showcase cutting-edge innovations directly to global decision-makers."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => handleOpenInquiry("diamond")}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90 transition-all shadow-[0_0_20px_rgba(163,230,53,0.25)] flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{isRtl ? "طلب ملف الرعاية والتواصل" : "Request Sponsorship Prospectus"}</span>
            </button>
            <a
              href="#confirmed-sponsors"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#141c2e] hover:bg-white/10 border border-white/10 text-gray-200 transition-all flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "الشركاء والرعاة المعتمدون" : "Confirmed Partners"}</span>
            </a>
          </div>
        </div>

        {/* Confirmed Sponsors Showcase */}
        <div id="confirmed-sponsors" className="rounded-2xl border border-white/10 bg-[#141c2e]/60 p-6 sm:p-8 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-lime" />
                <span>{isRtl ? "الشركاء الرسميون لمؤتمر E4S 2027" : "E4S 2027 Strategic Partners & Sponsors"}</span>
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {isRtl
                  ? "المؤسسات والشركات العالمية الرائدة الداعمة لمؤتمر الطاقة والهندسة والبيئة والاستدامة"
                  : "Leading energy systems corporations and accredited research centers accelerating the sustainable transition."}
              </p>
            </div>
            <span className="text-xs text-brand-lime font-mono">
              {sponsors.length} {isRtl ? "شركاء مؤكدون" : "Confirmed Partners"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sponsors.map((sp) => {
              const tierConfig = SPONSOR_TIER_CONFIG[sp.tier];
              return (
                <div
                  key={sp.id}
                  className="rounded-xl border border-white/10 bg-[#0b0f19]/80 p-5 hover:border-brand-lime/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                        {isRtl ? tierConfig?.titleAr : tierConfig?.titleEn}
                      </span>
                      {sp.boothNumber && (
                        <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">
                          Booth {sp.boothNumber}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-brand-lime transition-colors">
                      {isRtl && sp.companyNameAr ? sp.companyNameAr : sp.companyName}
                    </h3>
                    <p className="text-xs text-gray-400 mt-2 line-clamp-3 leading-relaxed">
                      {isRtl && sp.descriptionAr ? sp.descriptionAr : sp.descriptionEn}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                    {sp.websiteUrl && (
                      <a
                        href={sp.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-emerald hover:underline flex items-center gap-1 font-medium"
                      >
                        <span>{isRtl ? "زيارة الموقع" : "Visit Website"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <span className="text-[11px] text-gray-500">
                      {sp.boothDimensionsM2 > 0 ? `${sp.boothDimensionsM2} m² Exhibition` : "Academic"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tier Cards Grid */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black font-display text-white">
              {isRtl ? "مستويات وباقات الرعاية الرسمية" : "Official Sponsorship Tiers & Packages"}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-2">
              {isRtl
                ? "جميع الباقات تشمل مزايا حصرية لربط المؤسسة بجمهور المؤتمر المباشر والافتراضي"
                : "Select the optimal tier to maximize visibility, plenary speaking presence, and high-impact delegation."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {tiers.map((tKey) => {
              const cfg = SPONSOR_TIER_CONFIG[tKey];
              const isHighlight = tKey === "diamond";
              return (
                <div
                  key={tKey}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-all relative ${
                    isHighlight
                      ? "border-brand-lime bg-gradient-to-b from-[#141c2e] to-[#0b0f19] shadow-[0_0_30px_rgba(163,230,53,0.15)]"
                      : "border-white/10 bg-[#141c2e]/60 hover:border-white/20"
                  }`}
                >
                  {isHighlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-lime text-[#0b0f19] text-[10px] font-black tracking-wider uppercase">
                      Most Prestigious
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {isRtl ? cfg.titleAr : cfg.titleEn}
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-display text-white mt-2">
                      ${cfg.priceUsd.toLocaleString()}
                      <span className="text-xs text-gray-400 font-normal"> / USD</span>
                    </div>

                    <div className="mt-5 space-y-2.5 text-xs text-gray-300 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                        <span>
                          {cfg.boothSizeM2 > 0
                            ? `${cfg.boothSizeM2} m² Exhibition Booth`
                            : "Institutional Branding"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                        <span>{cfg.delegatePasses} Full Delegate Passes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                        <span>{cfg.vipGalaSeats} VIP Gala Dinner Seats</span>
                      </div>
                      {cfg.plenarySpeakingMinutes > 0 && (
                        <div className="flex items-center gap-2 font-semibold text-brand-lime">
                          <Check className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                          <span>{cfg.plenarySpeakingMinutes} Min Plenary Keynote Address</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-lime shrink-0" />
                        <span>
                          Catalog: {cfg.digitalCatalogAd.replace("_", " ")}
                        </span>
                      </div>
                      {cfg.hasLanyardLogo && (
                        <div className="flex items-center gap-2 text-brand-emerald">
                          <Check className="w-3.5 h-3.5 text-brand-emerald shrink-0" />
                          <span>Exclusive Lanyard Logo</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleOpenInquiry(tKey)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isHighlight
                          ? "bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90"
                          : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                      }`}
                    >
                      <span>{isRtl ? "احجز هذه الباقة" : "Inquire Package"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Exhibition Floor Info Banner */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#141c2e] via-[#0b0f19] to-[#141c2e] p-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 justify-center sm:justify-start">
              <Building2 className="w-5 h-5 text-brand-lime" />
              <span>{isRtl ? "معرض الابتكار والتقنيات النظيفة" : "Clean Energy & Technology Expo Pavilion"}</span>
            </h3>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              {isRtl
                ? "يقام المعرض في القاعة الكبرى بجامعة ولاية كارولاينا الشمالية الزراعية والتقنية يومي 15-16 يونيو 2027، مع تركيب الأجنحة يوم 14 يونيو. جميع الأجنحة مزودة بالكهرباء وخدمة إنترنت فائقة السرعة."
                : "Hosted at the Grand Ballroom & Pavilion at North Carolina A&T State University on June 15-16, 2027. Dedicated booth setup on June 14. High-capacity power grid and dedicated gigabit Wi-Fi included."}
            </p>
          </div>
          <button
            onClick={() => handleOpenInquiry("gold")}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#141c2e] hover:bg-white/10 border border-brand-lime/40 text-brand-lime transition-all shrink-0"
          >
            {isRtl ? "حجز جناح معرض" : "Reserve Exhibition Booth"}
          </button>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-white/15 bg-[#141c2e] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setShowInquiryModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-lg font-bold"
            >
              ×
            </button>

            {inquirySubmitted ? (
              <div className="text-center py-8 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-brand-lime mx-auto animate-bounce" />
                <h3 className="text-xl font-bold text-white">
                  {isRtl ? "تم استلام طلب الرعاية بنجاح" : "Partnership Inquiry Received"}
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed max-w-sm mx-auto">
                  {isRtl
                    ? "سيتواصل فريق العلاقات الصناعية في مؤتمر E4S 2027 معك عبر البريد الإلكتروني لتزويدك بملف الرعاية الرسمي والعقد الاستثماري."
                    : "The E4S 2027 Industry Relations Secretariat will reach out shortly with the detailed sponsorship prospectus and commitment agreement."}
                </p>
                <button
                  onClick={() => setShowInquiryModal(false)}
                  className="mt-4 px-6 py-2 rounded-xl text-xs font-bold bg-brand-lime text-[#0b0f19]"
                >
                  {isRtl ? "إغلاق" : "Close"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-brand-lime" />
                    <span>{isRtl ? "طلب حجز باقة رعاية" : "Sponsorship & Booth Inquiry"}</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {isRtl
                      ? `باقة الرعاية المختارة: ${SPONSOR_TIER_CONFIG[formData.targetTier]?.titleAr}`
                      : `Selected Package: ${SPONSOR_TIER_CONFIG[formData.targetTier]?.titleEn} ($${SPONSOR_TIER_CONFIG[formData.targetTier]?.priceUsd.toLocaleString()})`}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-gray-400 mb-1">{isRtl ? "اسم الشركة / المؤسسة" : "Company / Organization"}</label>
                    <input
                      required
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="e.g. NextEra Energy"
                      className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">{isRtl ? "اسم ممثل الشركة" : "Contact Person"}</label>
                    <input
                      required
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">{isRtl ? "البريد الإلكتروني للعمل" : "Work Email"}</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">{isRtl ? "رقم الهاتف" : "Phone Number"}</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (xxx) xxx-xxxx"
                      className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block text-gray-400 mb-1">{isRtl ? "باقة الرعاية المطلوبة" : "Target Sponsorship Tier"}</label>
                  <select
                    value={formData.targetTier}
                    onChange={(e) => setFormData({ ...formData, targetTier: e.target.value as SponsorTier })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                  >
                    {tiers.map((t) => (
                      <option key={t} value={t}>
                        {SPONSOR_TIER_CONFIG[t].titleEn} (${SPONSOR_TIER_CONFIG[t].priceUsd.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs">
                  <label className="block text-gray-400 mb-1">{isRtl ? "رسالة أو متطلبات إضافية" : "Additional Inquiries or Custom Booth Requests"}</label>
                  <textarea
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us about your exhibition or sponsorship objectives..."
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInquiryModal(false)}
                    className="px-4 py-2 rounded-xl text-xs bg-white/5 hover:bg-white/10 text-gray-300"
                  >
                    {isRtl ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isRtl ? "إرسال الطلب" : "Submit Request"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
