"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Globe,
  Layers,
  Plus,
  Send,
  Sparkles,
  Store,
  Briefcase,
  GraduationCap,
  Rocket,
  Monitor,
  X,
  Mail,
  UserPlus,
  MessageSquare,
} from "lucide-react";
import { submitSponsorInquiry } from "@/services/sponsorService";
import {
  ExhibitorProfile,
  ExhibitorsSectionConfig,
  DEFAULT_EXHIBITORS_SECTION_CONFIG,
  subscribeExhibitors,
  subscribeExhibitorsSectionConfig,
  getExhibitorPackageConfig,
} from "@/services/exhibitorService";

interface ExhibitorPackage {
  id: string;
  title: string;
  priceUsd: number;
  priceDisplay: string;
  badge?: string;
  highlight?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  includes: string[];
}

interface ExhibitorAddOn {
  id: string;
  title: string;
  priceUsd: number;
  priceDisplay: string;
  description?: string;
}

const EXHIBITOR_PACKAGES: ExhibitorPackage[] = [
  {
    id: "premier",
    title: "Premier Exhibitor",
    priceUsd: 4500,
    priceDisplay: "$4,500",
    badge: "Premier Choice",
    highlight: true,
    icon: Store,
    includes: [
      "3m × 3m premium exhibition booth",
      "Prime exhibition location",
      "4 exhibitor passes",
      "Company profile on conference website",
      "Logo in conference program book",
      "Promotional material in attendee bags",
      "Access to networking reception",
      "Lead-generation opportunities",
    ],
  },
  {
    id: "standard",
    title: "Standard Exhibitor",
    priceUsd: 2500,
    priceDisplay: "$2,500",
    icon: Building2,
    includes: [
      "2m × 3m exhibition booth",
      "Standard exhibition location",
      "2 exhibitor passes",
      "Company listing on conference website",
      "Company listing in conference program",
      "Access to networking reception",
    ],
  },
  {
    id: "university_research",
    title: "University & Research Exhibitor",
    priceUsd: 1000,
    priceDisplay: "$1,000",
    icon: GraduationCap,
    includes: [
      "Dedicated exhibit space",
      "2 exhibitor passes",
      "University/research center profile on website",
      "Recognition in conference program",
      "Student recruitment opportunities",
      "Academic networking opportunities",
    ],
  },
  {
    id: "career_fair",
    title: "Career Fair Exhibitor",
    priceUsd: 2000,
    priceDisplay: "$2,000",
    icon: Briefcase,
    includes: [
      "Recruitment-focused exhibition booth",
      "2 recruiter passes",
      "Job opportunities highlighted to attendees",
      "Access to career networking activities",
      "Company profile in recruitment directory",
    ],
  },
  {
    id: "startup",
    title: "Startup Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    icon: Rocket,
    includes: [
      "Shared Startup Innovation Pavilion space",
      "1 exhibitor pass",
      "Startup directory listing",
      "Website recognition",
      "Eligibility for Startup Showcase participation",
      "Access to investor and industry networking",
    ],
  },
  {
    id: "virtual",
    title: "Virtual Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    icon: Monitor,
    includes: [
      "Virtual exhibitor profile",
      "Company logo and website link",
      "Promotional video placement",
      "Digital attendee engagement tools",
      "Virtual networking opportunities",
    ],
  },
];

const INCLUDED_IN_PERSON_BENEFITS: string[] = [
  "Company listing on the conference website",
  "Recognition in the conference program",
  "Wi-Fi access",
  "Access to networking sessions",
  "Opportunity to meet researchers, industry leaders, students, and policymakers",
];

const OPTIONAL_ADD_ONS: ExhibitorAddOn[] = [
  {
    id: "product_demo",
    title: "Product Demonstration Session",
    priceUsd: 1000,
    priceDisplay: "$1,000",
    description: "15-minute product or technology presentation",
  },
  {
    id: "corner_booth",
    title: "Corner Booth Upgrade",
    priceUsd: 500,
    priceDisplay: "$500",
    description: "Premium corner location",
  },
  {
    id: "bag_insert",
    title: "Conference Bag Insert",
    priceUsd: 500,
    priceDisplay: "$500",
    description: "One promotional item included in attendee bags",
  },
  {
    id: "additional_pass",
    title: "Additional Exhibitor Pass",
    priceUsd: 200,
    priceDisplay: "$200 per pass",
  },
  {
    id: "additional_table",
    title: "Additional Table",
    priceUsd: 250,
    priceDisplay: "$250",
  },
  {
    id: "lead_retrieval",
    title: "Lead Retrieval Package",
    priceUsd: 300,
    priceDisplay: "$300",
    description: "Lead capture and attendee contact collection",
  },
  {
    id: "job_board",
    title: "Job Board Posting",
    priceUsd: 250,
    priceDisplay: "$250",
    description: "Position listing on the conference career board and website.",
  },
];

export default function ExhibitPage() {
  const { user } = useAuth();
  const [exhibitors, setExhibitors] = useState<ExhibitorProfile[]>([]);
  const [exhibitorSectionConfig, setExhibitorSectionConfig] =
    useState<ExhibitorsSectionConfig>(DEFAULT_EXHIBITORS_SECTION_CONFIG);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string>("premier");
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    country: "United States",
    message: "",
  });

  const exhibitorActionHref = user ? "/portal/exhibitor" : "/register?role=exhibitor";
  const exhibitorActionLabel = user ? "Open Exhibitor Portal" : "Register as Exhibitor";

  useEffect(() => {
    const unsubExh = subscribeExhibitors(setExhibitors);
    const unsubCfg = subscribeExhibitorsSectionConfig(setExhibitorSectionConfig);
    return () => {
      unsubExh();
      unsubCfg();
    };
  }, []);

  const visibleConfirmedExhibitors = exhibitors.filter(
    (ex) => ex.status === "confirmed" && ex.isVisible !== false
  );

  const selectedPackage =
    EXHIBITOR_PACKAGES.find((p) => p.id === selectedPackageId) || EXHIBITOR_PACKAGES[0];

  const toggleAddOn = (addOnId: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(addOnId) ? prev.filter((id) => id !== addOnId) : [...prev, addOnId]
    );
  };

  const handleOpenInquiry = (pkgId: string, preselectAddOnId?: string) => {
    setSelectedPackageId(pkgId);
    if (preselectAddOnId && !selectedAddOnIds.includes(preselectAddOnId)) {
      setSelectedAddOnIds((prev) => [...prev, preselectAddOnId]);
    }
    setInquirySubmitted(false);
    setShowInquiryModal(true);
  };

  const selectedAddOns = OPTIONAL_ADD_ONS.filter((a) => selectedAddOnIds.includes(a.id));
  const estimatedTotal =
    selectedPackage.priceUsd + selectedAddOns.reduce((sum, a) => sum + a.priceUsd, 0);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const topic = `${selectedPackage.title} (${selectedPackage.priceDisplay})`;

      // 1. Send real email to admin@e4s-usa.com via /api/inquiry
      const mailPromise = fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Exhibition",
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
        submitSponsorInquiry({
          companyName: formData.companyName,
          contactPerson: formData.contactPerson,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
          targetTier: "institutional",
          message: `[EXHIBITOR QUESTION] Package: ${topic} | Notes: ${formData.message || "N/A"}`,
        }).catch(() => null),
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

  return (
    <div className="py-12 sm:py-20 min-h-screen bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Hero / Intro Section */}
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-lime/10 border border-brand-lime/30 text-brand-lime text-xs font-bold tracking-wider uppercase mb-4">
            <Store className="w-3.5 h-3.5" />
            <span>E4S 2027 Exhibition</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight leading-tight">
            Exhibit at E4S 2027
          </h1>

          <div className="mt-6 space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
            <p>
              The E4S International Conference brings together researchers, industry leaders,
              policymakers, entrepreneurs, investors, and students committed to advancing
              sustainable economic growth through innovation, technology, engineering, and
              environmental stewardship.
            </p>
            <p>
              The E4S Exhibition provides organizations with a unique opportunity to showcase
              products, services, technologies, research, and career opportunities to a highly
              engaged audience seeking practical solutions and meaningful partnerships.
            </p>
            <p>
              Whether you are introducing a new technology, recruiting future talent, promoting
              research initiatives, or expanding your professional network, E4S offers a platform to
              connect directly with decision-makers, academics, innovators, and emerging leaders
              worldwide.
            </p>
            <p className="text-foreground/90 font-medium">
              Explore our exhibitor packages below and discover how your organization can become
              part of the E4S experience.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={exhibitorActionHref}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shadow-sm hover:shadow flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{exhibitorActionLabel}</span>
            </Link>
            <button
              type="button"
              onClick={() => handleOpenInquiry("premier")}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-card hover:bg-muted border border-border hover:border-brand-lime text-foreground transition-all flex items-center gap-2 shadow-sm"
            >
              <Mail className="w-4 h-4 text-brand-lime" />
              <span>Ask a Question (No Account Needed)</span>
            </button>
            <a
              href="mailto:admin@e4s-usa.com?subject=E4S%202027%20Exhibition%20Inquiry"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-card hover:bg-muted border border-border text-foreground transition-all flex items-center gap-2 shadow-sm"
            >
              <Send className="w-4 h-4 text-brand-lime" />
              <span>Email admin@e4s-usa.com</span>
            </a>
            <a
              href="#optional-add-ons"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-card hover:bg-muted border border-border text-foreground transition-all flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4 text-brand-lime" />
              <span>Optional Add-Ons</span>
            </a>
          </div>
        </div>

        {/* Confirmed Exhibitors Showcase — Controlled by Admin (Show/Hide Section + Individual Exhibitors) */}
        {exhibitorSectionConfig.showSection && (
          <div
            id="confirmed-exhibitors"
            className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-border">
              <div>
                <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-lime" />
                  <span>
                    {exhibitorSectionConfig.sectionTitle || "E4S 2027 Confirmed Exhibitors"}
                  </span>
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {exhibitorSectionConfig.sectionSubtitle ||
                    "Innovative technology companies, research institutions, and clean-energy pioneers exhibiting at E4S 2027."}
                </p>
              </div>
              <span className="text-xs text-brand-lime font-mono font-bold">
                {visibleConfirmedExhibitors.length} Confirmed Exhibitors
              </span>
            </div>

            {visibleConfirmedExhibitors.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-border bg-background/50">
                <Store className="w-8 h-8 text-brand-lime/70 mx-auto mb-2.5" />
                <p className="text-sm font-semibold text-foreground">
                  Official E4S 2027 Exhibitors will be announced soon
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Reserve your exhibition booth below to be featured in our conference showcase.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {visibleConfirmedExhibitors.map((ex) => {
                  const pkgCfg = getExhibitorPackageConfig(ex.packageId);
                  return (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-border bg-background p-5 hover:border-brand-lime/40 transition-all flex flex-col justify-between group shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                            {pkgCfg.title}
                          </span>
                          {ex.boothNumber && (
                            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
                              Booth {ex.boothNumber}
                            </span>
                          )}
                        </div>
                        {ex.logoUrl && (
                          <div className="w-full h-24 rounded-lg bg-white p-3 border border-border flex items-center justify-center mb-4 overflow-hidden">
                            <img
                              src={ex.logoUrl}
                              alt={ex.companyName}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                        )}
                        <h3 className="text-base font-bold text-foreground group-hover:text-brand-lime transition-colors">
                          {ex.companyName}
                        </h3>
                        {ex.descriptionEn && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                            {ex.descriptionEn}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between">
                        {ex.websiteUrl ? (
                          <a
                            href={ex.websiteUrl}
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
                          {ex.boothDimensions || pkgCfg.boothSize}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* E4S 2027 Exhibitor Packages */}
        <section id="exhibitor-packages" className="space-y-8 scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black font-display text-foreground">
              E4S 2027 Exhibitor Packages
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              Choose the exhibition package tailored to your organization&apos;s goals—from prime
              exhibition booths and career recruitment to startup showcases and virtual presence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EXHIBITOR_PACKAGES.map((pkg) => {
              const Icon = pkg.icon;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all relative ${
                    pkg.highlight
                      ? "border-brand-lime bg-card shadow-lg ring-1 ring-brand-lime/40"
                      : "border-border bg-card hover:border-brand-lime/40 shadow-sm"
                  }`}
                >
                  {pkg.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-lime text-ink-void text-[10px] font-black tracking-wider uppercase shadow-sm whitespace-nowrap">
                      {pkg.badge}
                    </div>
                  )}

                  <div className="flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {pkg.title}
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-brand-lime/10 border border-brand-lime/20 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-brand-lime" />
                      </div>
                    </div>

                    <div className="text-2xl sm:text-3xl font-black font-display text-foreground mt-2">
                      {pkg.priceDisplay}
                      <span className="text-xs text-muted-foreground font-normal"> / USD</span>
                    </div>

                    <div className="mt-5 pt-4 border-t border-border flex-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
                        Includes:
                      </div>
                      <div className="space-y-2.5 text-xs text-muted-foreground">
                        {pkg.includes.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                            <span className="text-foreground/90 font-medium leading-snug">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border space-y-2">
                    <Link
                      href={exhibitorActionHref}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        pkg.highlight
                          ? "bg-brand-lime text-ink-void hover:bg-brand-limeHover"
                          : "bg-muted hover:bg-muted/80 text-foreground border border-border hover:border-brand-lime"
                      }`}
                    >
                      <span>{user ? "Book in Exhibitor Portal" : "Register & Book Booth"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenInquiry(pkg.id)}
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
        </section>

        {/* Included with All In-Person Exhibitor Packages */}
        <section className="rounded-2xl border border-brand-lime/30 bg-card p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-border">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-lime shrink-0" />
                <span>Included with All In-Person Exhibitor Packages</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Every on-site exhibition booth automatically receives these foundational conference
                benefits.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-[11px] font-bold uppercase tracking-wider self-start sm:self-center">
              <Globe className="w-3.5 h-3.5" />
              <span>Standard Benefits</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {INCLUDED_IN_PERSON_BENEFITS.map((benefit, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl border border-border bg-background/70"
              >
                <div className="w-6 h-6 rounded-full bg-brand-lime/15 border border-brand-lime/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-brand-lime" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-foreground/90 leading-snug">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Optional Add-Ons */}
        <section id="optional-add-ons" className="space-y-8 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-lime">
                Enhance Your Presence
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-display text-foreground mt-1">
                Optional Add-Ons
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-2xl">
                Customize your exhibition experience with product demonstrations, corner booth
                upgrades, lead retrieval tools, and recruitment visibility.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {OPTIONAL_ADD_ONS.map((addon) => (
              <div
                key={addon.id}
                className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between hover:border-brand-lime/40 transition-all shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground leading-snug">
                      {addon.title}
                    </h3>
                  </div>
                  <div className="text-xl font-black font-display text-brand-lime mt-2">
                    {addon.priceDisplay}
                  </div>
                  {addon.description && (
                    <p className="text-xs text-muted-foreground mt-2.5 leading-relaxed">
                      {addon.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => handleOpenInquiry(selectedPackageId, addon.id)}
                    className="w-full py-2 rounded-lg bg-muted hover:bg-muted/80 border border-border text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-brand-lime" />
                    <span>Add to Inquiry</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <div className="rounded-2xl border border-border bg-card p-8 text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 justify-center sm:justify-start">
              <MessageSquare className="w-5 h-5 text-brand-lime" />
              <span>Ready to Exhibit or Have Questions About a Booth?</span>
            </h3>
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Create your Exhibitor account to book your booth and add-ons directly in the portal, or email our Exhibition Desk at{" "}
              <a href="mailto:admin@e4s-usa.com" className="text-brand-lime font-semibold hover:underline">
                admin@e4s-usa.com
              </a>{" "}
              with any questions—no account needed to inquire.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenInquiry("premier")}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-card hover:bg-muted border border-border hover:border-brand-lime text-foreground transition-all shadow-sm flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-brand-lime" />
              <span>Ask a Question</span>
            </button>
            <Link
              href={exhibitorActionHref}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover transition-all shadow-sm flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{exhibitorActionLabel}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Exhibitor Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-border bg-card max-w-xl w-full p-6 sm:p-8 shadow-2xl relative text-foreground max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowInquiryModal(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-lg"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {inquirySubmitted ? (
              <div className="text-center py-8 space-y-4">
                <CheckCircle2 className="w-14 h-14 text-brand-lime mx-auto" />
                <h3 className="text-xl font-bold text-foreground">
                  Exhibitor Inquiry Received
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                  Thank you for your interest in exhibiting at E4S 2027. Our Exhibition &amp;
                  Partnerships team will contact you shortly with booth availability and booking
                  confirmation.
                </p>
                <button
                  onClick={() => setShowInquiryModal(false)}
                  className="mt-4 px-6 py-2.5 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:bg-brand-limeHover"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4 text-brand-lime" />
                    <span>Ask About Exhibiting (No Account Required)</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Topic: <strong className="text-foreground">{selectedPackage.title}</strong> ({selectedPackage.priceDisplay})
                  </p>
                  <div className="mt-3 p-2.5 rounded-xl bg-brand-lime/10 border border-brand-lime/25 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-foreground/90">Prefer direct email?</span>
                    <a
                      href={`mailto:admin@e4s-usa.com?subject=${encodeURIComponent(`E4S 2027 Exhibition Question — ${selectedPackage.title}`)}`}
                      className="font-bold text-brand-lime hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" />
                      <span>admin@e4s-usa.com</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-muted-foreground mb-1">
                      Company / Organization *
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="Organization Name"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1">Contact Person *</label>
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
                    <label className="block text-muted-foreground mb-1">Work Email *</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@organization.com"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1">Phone Number</label>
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
                  <label className="block text-muted-foreground mb-1">
                    Your Question or Booth Inquiry *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Ask us anything about booth availability, floor plan, add-ons, or custom exhibition options..."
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
                    href={exhibitorActionHref}
                    className="text-[11px] font-bold text-brand-lime hover:underline"
                  >
                    Ready to book? {exhibitorActionLabel} →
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
