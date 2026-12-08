"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Award,
  Building2,
  Users,
  CheckCircle2,
  FileText,
  Sparkles,
  Check,
  ArrowRight,
} from "lucide-react";
import {
  SponsorProfile,
  SponsorTier,
  SPONSOR_TIER_CONFIG,
  InvoiceContract,
} from "@/contracts/sponsors";
import { getSponsors, saveSponsor } from "@/services/sponsorService";
import { getInvoices } from "@/services/invoiceService";
import { notificationService } from "@/services/notificationService";

const TIER_ORDER: SponsorTier[] = [
  "diamond",
  "platinum",
  "gold",
  "silver",
  "academic_partner",
  "institutional",
];

export default function SponsorPortalPage() {
  const { user } = useAuth();
  const [sponsor, setSponsor] = useState<SponsorProfile | null>(null);
  const [invoices, setInvoices] = useState<InvoiceContract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [subscribingTier, setSubscribingTier] = useState<SponsorTier | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const loadSponsorData = async () => {
    if (!user?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const allSponsors = await getSponsors();
      const found =
        allSponsors.find(
          (s) => s.contactEmail?.toLowerCase() === user.email.toLowerCase()
        ) || null;
      setSponsor(found);

      const allInvoices = await getInvoices();
      const matched = allInvoices.filter(
        (inv) =>
          inv.recipientEmail?.toLowerCase() === user.email.toLowerCase() ||
          (found && inv.organization?.toLowerCase() === found.companyName?.toLowerCase())
      );
      setInvoices(matched);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSponsorData();
  }, [user?.email]);

  const handleSubscribeTier = async (tier: SponsorTier) => {
    if (!user) return;
    setSubscribingTier(tier);
    setSavedNotice(null);
    setErrorNotice(null);
    try {
      const tierCfg = SPONSOR_TIER_CONFIG[tier];
      const nowIso = new Date().toISOString();
      const companyName =
        sponsor?.companyName ||
        user.sponsorDetails?.organizationName ||
        user.institution ||
        user.fullName;

      const profileToSave: SponsorProfile = {
        id: sponsor?.id || `spn-${user.id.slice(0, 12)}`,
        companyName,
        tier,
        logoUrl: sponsor?.logoUrl || "",
        websiteUrl: sponsor?.websiteUrl || "",
        descriptionEn: sponsor?.descriptionEn || "",
        contactEmail: user.email,
        contactPhone: sponsor?.contactPhone || user.phoneNumber || "",
        boothNumber:
          sponsor?.boothNumber ||
          (tierCfg.boothSizeM2 > 0 ? "Pending Allocation" : "N/A"),
        boothDimensionsM2: tierCfg.boothSizeM2,
        allocatedBadges: sponsor?.allocatedBadges || [
          {
            fullName: user.fullName,
            email: user.email,
            title:
              user.sponsorDetails?.representativeTitle ||
              user.position ||
              "Primary Representative",
          },
        ],
        status: sponsor?.status === "confirmed" ? "confirmed" : "pending_payment",
        createdAt: sponsor?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      await saveSponsor(profileToSave, user.id);

      await notificationService
        .createNotification({
          userId: "admin",
          titleEn: `Sponsor Package Selected: ${tierCfg.titleEn}`,
          titleAr: `اشتراك راعي جديد: ${tierCfg.titleEn}`,
          messageEn: `${companyName} (${user.email}) subscribed to ${tierCfg.titleEn} (${tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}).`,
          messageAr: `اشتركت جهة ${companyName} في باقة ${tierCfg.titleEn}.`,
          type: "success",
          actionLink: "/admin/sponsors",
        })
        .catch(() => {});

      setSponsor(profileToSave);
      setSavedNotice(
        `Active sponsorship updated to ${tierCfg.titleEn} (${tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}). The Conference Secretariat will issue your official invoice shortly.`
      );
    } catch (err: any) {
      setErrorNotice(
        err?.message || "Failed to save sponsorship package. Please try again."
      );
    } finally {
      setSubscribingTier(null);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-muted-foreground text-xs">
        <div className="w-6 h-6 border-2 border-brand-lime border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading Sponsor Portal...
      </div>
    );
  }

  const tierCfg = sponsor ? SPONSOR_TIER_CONFIG[sponsor.tier] || SPONSOR_TIER_CONFIG.gold : null;
  const maxBadges = tierCfg?.delegatePasses || 0;
  const displayCompany =
    sponsor?.companyName ||
    user?.sponsorDetails?.organizationName ||
    user?.institution ||
    user?.fullName ||
    "Your Organization";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-border">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-xs font-bold mb-2">
          <Award className="w-3.5 h-3.5" />
          <span>
            {tierCfg
              ? `${tierCfg.titleEn} • ${tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}`
              : "E4S 2027 Sponsorship Packages"}
          </span>
        </div>
        <h1 className="text-2xl font-black font-display text-foreground">
          {displayCompany} — Sponsor Hub
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Select or switch your sponsorship package directly below, manage team delegation passes, and track your invoices for E4S 2027.
        </p>
      </div>

      {errorNotice && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold">
          {errorNotice}
        </div>
      )}

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Overview KPI Cards */}
      {sponsor && tierCfg && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
              <Building2 className="w-4 h-4 text-brand-lime" />
              <span>Exhibition Booth</span>
            </div>
            <div className="text-xl font-black text-foreground mt-2">
              {sponsor.boothNumber || "Pending Allocation"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {sponsor.boothDimensionsM2 > 0
                ? `${sponsor.boothDimensionsM2} m² Exhibition Space`
                : "Brand & Program Recognition"}
            </div>
          </div>

          <Link
            href="/portal/badge"
            className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-brand-lime/50 transition-all block group"
          >
            <div className="text-xs text-muted-foreground flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>Delegation Passes</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-brand-lime group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div className="text-xl font-black text-foreground mt-2">
              {sponsor.allocatedBadges?.length || 0} / {maxBadges}
            </div>
            <div className="text-xs text-brand-lime mt-1 font-semibold">
              Manage Team Passes &amp; Badges →
            </div>
          </Link>
        </div>
      )}

      {/* Full-Width Sponsorship Packages Grid (3 Cards Side-by-Side) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-lime" />
            <span>Sponsorship Packages</span>
          </h2>
          <span className="text-[11px] text-muted-foreground">
            Click any tier to activate or switch
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {TIER_ORDER.map((tierKey) => {
              const cfg = SPONSOR_TIER_CONFIG[tierKey];
              const isCurrent = sponsor?.tier === tierKey;
              const isBusy = subscribingTier === tierKey;

              return (
                <div
                  key={tierKey}
                  className={`rounded-2xl border p-5 flex flex-col justify-between bg-card shadow-sm transition-all ${
                    isCurrent
                      ? "border-brand-lime ring-1 ring-brand-lime/30"
                      : "border-border hover:border-brand-lime/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/25">
                        {cfg.boothSizeM2 > 0 ? `${cfg.boothSizeM2} m² Booth` : "Brand Recognition"}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                          Current Plan
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-foreground">{cfg.titleEn}</h3>
                    <div className="text-xl font-black font-mono text-brand-lime mt-1">
                      {cfg.priceDisplay || `$${cfg.priceUsd.toLocaleString()}`}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {cfg.delegatePasses} Delegation Passes • {cfg.vipGalaSeats} VIP Gala Seats
                    </p>

                    <ul className="mt-3 pt-3 border-t border-border space-y-1.5 text-xs text-muted-foreground">
                      {cfg.benefits.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-lime shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={Boolean(subscribingTier) || isCurrent}
                    onClick={() => handleSubscribeTier(tierKey)}
                    className={`mt-5 w-full py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
                      isCurrent
                        ? "bg-muted text-muted-foreground cursor-default"
                        : "bg-brand-lime hover:opacity-95 text-ink-void shadow-sm"
                    }`}
                  >
                    {isBusy
                      ? "Activating Package..."
                      : isCurrent
                      ? "Active Subscription"
                      : sponsor
                      ? `Switch to ${cfg.titleEn}`
                      : `Subscribe to ${cfg.titleEn}`}
                  </button>
                </div>
              );
            })}
        </div>
      </div>

      {/* Bottom Full-Width Billing, Invoices & Subscription Status */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {sponsor && tierCfg && (
          <div className="md:col-span-4 rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
                <FileText className="w-4 h-4 text-amber-500" />
                <span>Subscription Status</span>
              </div>
              <div className="text-xl font-black mt-2 uppercase text-brand-lime">
                {sponsor.status.replace(/_/g, " ")}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Active Tier: <strong className="text-foreground">{tierCfg.titleEn}</strong>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-border text-xs text-muted-foreground">
              Total Fee:{" "}
              <span className="font-mono font-bold text-foreground">
                {tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}
              </span>
            </div>
          </div>
        )}

        <div
          className={`${
            sponsor && tierCfg ? "md:col-span-8" : "md:col-span-12"
          } rounded-2xl border border-border bg-card p-6 space-y-3 shadow-sm text-xs`}
        >
          <h2 className="text-sm font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>Billing &amp; Invoices</span>
          </h2>
          {invoices.length === 0 ? (
            <p className="text-muted-foreground leading-relaxed">
              {tierCfg ? (
                <>
                  Your official sponsorship invoice for <strong>{tierCfg.titleEn}</strong> (
                  {tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}) is being prepared by the E4S 2027 Secretariat and will appear here once issued.
                </>
              ) : (
                "Select a sponsorship package above to generate your official invoice from the E4S 2027 Secretariat."
              )}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-xl border border-border bg-muted/40 flex items-center justify-between"
                >
                  <div>
                    <span className="font-mono font-bold text-foreground block">
                      {inv.invoiceNumber}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      ${inv.totalUsd?.toLocaleString()} • {inv.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
