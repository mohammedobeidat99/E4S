"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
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
  Mail,
  MessageSquare,
  UserPlus,
} from "lucide-react";
import {
  SPONSOR_TIER_CONFIG,
  SponsorTier,
  SponsorProfile,
  SponsorsSectionConfig,
  DEFAULT_SPONSORS_SECTION_CONFIG,
} from "@/contracts/sponsors";
import {
  subscribeSponsors,
  subscribeSponsorsSectionConfig,
  submitSponsorInquiry,
} from "@/services/sponsorService";

export default function SponsorsPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [sponsors, setSponsors] = useState<SponsorProfile[]>([]);
  const [sectionConfig, setSectionConfig] = useState<SponsorsSectionConfig>(
    DEFAULT_SPONSORS_SECTION_CONFIG
  );
  const [selectedTier, setSelectedTier] = useState<SponsorTier>("diamond");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    country: "United States",
    targetTier: "diamond" as SponsorTier,
    message: "",
  });

  const sponsorActionHref = user ? "/portal/sponsor" : "/register?role=sponsor";
  const sponsorActionLabel = user ? "Open Sponsor Portal" : "Register as Sponsor";

  useEffect(() => {
    const unsubSponsors = subscribeSponsors(setSponsors);
    const unsubCfg = subscribeSponsorsSectionConfig(setSectionConfig);
    return () => {
      unsubSponsors();
      unsubCfg();
    };
  }, []);

  const visibleConfirmedSponsors = sponsors.filter(
    (sp) => sp.status === "confirmed" && sp.isVisible !== false
  );

  const handleOpenInquiry = (tier: SponsorTier) => {
    setSelectedTier(tier);
    setFormData((prev) => ({ ...prev, targetTier: tier }));
    setShowInquiryModal(true);
    setInquirySubmitted(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const tierCfg = SPONSOR_TIER_CONFIG[formData.targetTier];
      const topic = `${tierCfg?.titleEn || formData.targetTier} (${tierCfg?.priceDisplay || `$${tierCfg?.priceUsd?.toLocaleString()}`})`;

      // 1. Send real email to admin@e4s-usa.com via /api/inquiry
      const mailPromise = fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Sponsorship",
          topic,
          companyName: formData.companyName,
          contactPerson: formData.contactPerson,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
        }),
      }).catch(() => null);

      // 2. Save to Firestore with a 4s timeout so it never hangs
      const dbPromise = Promise.race([
        submitSponsorInquiry(formData).catch(() => null),
        new Promise((resolve) => setTimeout(resolve, 4000)),
      ]);

      await Promise.all([mailPromise, dbPromise]);
      setInquirySubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to send your question. Please email admin@e4s-usa.com directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tiers: SponsorTier[] = [
    "diamond",
    "platinum",
    "gold",
    "silver",
    "academic_partner",
    "institutional",
  ];

  return (
    <div className="py-12 sm:py-20 min-h-screen bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-lime/10 border border-brand-lime/30 text-brand-lime text-xs font-bold tracking-wider uppercase mb-4">
            <Award className="w-3.5 h-3.5" />
            <span>{isRtl ? "شراكات الابتكار والصناعة 2027" : "Industry Alliances & Sponsorship"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight leading-tight">
            {isRtl
              ? "باقات الرعاية والشراكة الاستراتيجية"
              : "Sponsorship Packages & Strategic Partnerships"}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {isRtl
              ? "انضم إلى رواد الطاقة والهندسة والبيئة والاستدامة في مؤتمر E4S 2027 بجامعة ولاية كارولاينا الشمالية الزراعية والتقنية (15-16 يونيو 2027). اعرض حلولك التقنية وتواصل مع نخبة الباحثين وصناع القرار."
              : "Align your brand with world-class clean energy, engineering, and climate pioneers at E4S 2027 hosted by North Carolina A&T State University (June 15-16, 2027). Showcase cutting-edge innovations directly to global decision-makers."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={sponsorActionHref}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shadow-sm hover:shadow flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{sponsorActionLabel}</span>
            </Link>
            <button
              type="button"
              onClick={() => handleOpenInquiry("diamond")}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-card hover:bg-muted border border-border hover:border-brand-lime text-foreground transition-all flex items-center gap-2 shadow-sm"
            >
              <Mail className="w-4 h-4 text-brand-lime" />
              <span>Ask a Question (No Account Needed)</span>
            </button>
            <a
              href="mailto:admin@e4s-usa.com?subject=E4S%202027%20Sponsorship%20Inquiry"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-card hover:bg-muted border border-border text-foreground transition-all flex items-center gap-2 shadow-sm"
            >
              <Send className="w-4 h-4 text-brand-lime" />
              <span>Email admin@e4s-usa.com</span>
            </a>
          </div>
        </div>

        {/* Confirmed Sponsors Showcase — Controlled by Admin (Show/Hide Section + Individual Sponsors) */}
        {sectionConfig.showSection && (
        <div id="confirmed-sponsors" className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-lime" />
                <span>{sectionConfig.sectionTitle || "E4S 2027 Strategic Sponsors"}</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {sectionConfig.sectionSubtitle ||
                  "Leading energy systems corporations and accredited research centers accelerating the sustainable transition."}
              </p>
            </div>
            <span className="text-xs text-brand-lime font-mono font-bold">
              {visibleConfirmedSponsors.length} Confirmed Sponsors
            </span>
          </div>

          {visibleConfirmedSponsors.length === 0 ? (
            <div className="py-10 text-center rounded-xl border border-dashed border-border bg-background/50">
              <Award className="w-8 h-8 text-brand-lime/70 mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-foreground">
                Official E4S 2027 Sponsors will be announced soon
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Become one of our founding sponsors by selecting a sponsorship tier below.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleConfirmedSponsors.map((sp) => {
                  const tierConfig = SPONSOR_TIER_CONFIG[sp.tier];
                  return (
                    <div
                      key={sp.id}
                      className="rounded-xl border border-border bg-background p-5 hover:border-brand-lime/40 transition-all flex flex-col justify-between group shadow-sm"
                    >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                        {tierConfig?.titleEn}
                      </span>
                      {sp.boothNumber && (
                        <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
                          Booth {sp.boothNumber}
                        </span>
                      )}
                    </div>
                    {sp.logoUrl && (
                      <div className="w-full h-24 rounded-lg bg-white p-3 border border-border flex items-center justify-center mb-4 overflow-hidden">
                        <img
                          src={sp.logoUrl}
                          alt={sp.companyName}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    )}
                    <h3 className="text-base font-bold text-foreground group-hover:text-brand-lime transition-colors">
                      {sp.companyName}
                    </h3>
                    {sp.descriptionEn && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                        {sp.descriptionEn}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between">
                    {sp.websiteUrl ? (
                      <a
                        href={sp.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-lime hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>Visit Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span />
                    )}
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {sp.boothDimensionsM2 > 0 ? `${sp.boothDimensionsM2} m² Exhibition` : "Partner"}
                    </span>
                  </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
        )}

        {/* Tier Cards Grid */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black font-display text-foreground">
              {isRtl ? "مستويات وباقات الرعاية الرسمية" : "Official Sponsorship Tiers & Packages"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              {isRtl
                ? "جميع الباقات تشمل مزايا حصرية لربط المؤسسة بجمهور المؤتمر المباشر والافتراضي"
                : "Select the optimal tier to maximize visibility, plenary speaking presence, and high-impact delegation."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tiers.map((tKey) => {
              const cfg = SPONSOR_TIER_CONFIG[tKey];
              const isHighlight = tKey === "diamond";
              return (
                <div
                  key={tKey}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all relative ${
                    isHighlight
                      ? "border-brand-lime bg-card shadow-lg ring-1 ring-brand-lime/40"
                      : "border-border bg-card hover:border-border/80 shadow-sm"
                  }`}
                >
                  {isHighlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-lime text-ink-void text-[10px] font-black tracking-wider uppercase shadow-sm">
                      Most Prestigious
                    </div>
                  )}

                  <div className="flex flex-col flex-1">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      {isRtl ? cfg.titleAr : cfg.titleEn}
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-display text-foreground mt-2">
                      {cfg.priceDisplay ? (
                        <span>{cfg.priceDisplay}</span>
                      ) : (
                        <>
                          ${cfg.priceUsd.toLocaleString()}
                          <span className="text-xs text-muted-foreground font-normal"> / USD</span>
                        </>
                      )}
                    </div>

                    <div className="mt-5 space-y-2.5 text-xs text-muted-foreground border-t border-border pt-4 flex-1">
                      {cfg.benefits.map((benefit, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                          <span className="text-foreground/90 font-medium leading-snug">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border space-y-2">
                    <Link
                      href={sponsorActionHref}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isHighlight
                          ? "bg-brand-lime text-ink-void hover:bg-brand-limeHover"
                          : "bg-muted hover:bg-muted/80 text-foreground border border-border hover:border-brand-lime"
                      }`}
                    >
                      <span>{user ? "Select in Sponsor Portal" : "Register & Subscribe"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenInquiry(tKey)}
                      className="w-full py-2 rounded-xl text-[11px] font-semibold text-muted-foreground hover:text-brand-lime hover:bg-brand-lime/5 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Have a question? Email us</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact & Custom Sponsorship Banner */}
        <div className="rounded-2xl border border-border bg-card p-8 text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 justify-center sm:justify-start">
              <MessageSquare className="w-5 h-5 text-brand-lime" />
              <span>Have Questions or Need a Custom Sponsorship Package?</span>
            </h3>
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Not ready to create an account yet? Send your question directly to our Industry Relations Desk at{" "}
              <a href="mailto:admin@e4s-usa.com" className="text-brand-lime font-semibold hover:underline">
                admin@e4s-usa.com
              </a>{" "}
              or submit a quick inquiry below—no registration required.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenInquiry("gold")}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-card hover:bg-muted border border-border hover:border-brand-lime text-foreground transition-all shadow-sm flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-brand-lime" />
              <span>Ask a Question</span>
            </button>
            <Link
              href={sponsorActionHref}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shadow-sm flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{sponsorActionLabel}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-border bg-card max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-foreground">
            <button
              onClick={() => setShowInquiryModal(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground text-lg font-bold"
            >
              ×
            </button>

            {inquirySubmitted ? (
              <div className="text-center py-8 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-brand-lime mx-auto animate-bounce" />
                <h3 className="text-xl font-bold text-foreground">
                  {isRtl ? "تم استلام طلب الرعاية بنجاح" : "Partnership Inquiry Received"}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                  {isRtl
                    ? "سيتواصل فريق العلاقات الصناعية في مؤتمر E4S 2027 معك عبر البريد الإلكتروني لتزويدك بملف الرعاية الرسمي والعقد الاستثماري."
                    : "The E4S 2027 Industry Relations Secretariat will reach out shortly with the detailed sponsorship prospectus and commitment agreement."}
                </p>
                <button
                  onClick={() => setShowInquiryModal(false)}
                  className="mt-4 px-6 py-2 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover"
                >
                  {isRtl ? "إغلاق" : "Close"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4 text-brand-lime" />
                    <span>Ask About Sponsorship (No Account Required)</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Topic: <strong className="text-foreground">{SPONSOR_TIER_CONFIG[formData.targetTier]?.titleEn}</strong> ({SPONSOR_TIER_CONFIG[formData.targetTier]?.priceDisplay || `$${SPONSOR_TIER_CONFIG[formData.targetTier]?.priceUsd.toLocaleString()}`})
                  </p>
                  <div className="mt-3 p-2.5 rounded-xl bg-brand-lime/10 border border-brand-lime/25 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-foreground/90">Prefer direct email?</span>
                    <a
                      href={`mailto:admin@e4s-usa.com?subject=${encodeURIComponent(`E4S 2027 Sponsorship Question — ${SPONSOR_TIER_CONFIG[formData.targetTier]?.titleEn}`)}`}
                      className="font-bold text-brand-lime hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" />
                      <span>admin@e4s-usa.com</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-muted-foreground mb-1">{isRtl ? "اسم الشركة / المؤسسة" : "Company / Organization"}</label>
                    <input
                      required
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="e.g. NextEra Energy"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1">{isRtl ? "اسم ممثل الشركة" : "Contact Person"}</label>
                    <input
                      required
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1">{isRtl ? "البريد الإلكتروني للعمل" : "Work Email"}</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1">{isRtl ? "رقم الهاتف" : "Phone Number"}</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (xxx) xxx-xxxx"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block text-muted-foreground mb-1">{isRtl ? "باقة الرعاية المطلوبة" : "Target Sponsorship Tier"}</label>
                  <select
                    value={formData.targetTier}
                    onChange={(e) => setFormData({ ...formData, targetTier: e.target.value as SponsorTier })}
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                  >
                    {tiers.map((t) => (
                      <option key={t} value={t}>
                        {SPONSOR_TIER_CONFIG[t].titleEn} ({SPONSOR_TIER_CONFIG[t].priceDisplay || `$${SPONSOR_TIER_CONFIG[t].priceUsd.toLocaleString()}`})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs">
                  <label className="block text-muted-foreground mb-1">{isRtl ? "رسالة أو متطلبات إضافية" : "Additional Inquiries or Custom Booth Requests"}</label>
                  <textarea
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us about your exhibition or sponsorship objectives..."
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none resize-none"
                  />
                </div>

                {submitError && (
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold">
                    {submitError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border">
                  <Link
                    href={sponsorActionHref}
                    className="text-[11px] font-bold text-brand-lime hover:underline"
                  >
                    Ready to subscribe? {sponsorActionLabel} →
                  </Link>
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowInquiryModal(false)}
                      className="px-4 py-2 rounded-xl text-xs bg-muted hover:bg-muted/80 text-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? "Sending..." : "Send Question"}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
