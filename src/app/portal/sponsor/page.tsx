"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Award,
  Building2,
  Users,
  CheckCircle2,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Globe,
  RefreshCw,
  Check,
  X,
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
  const [showPackagePicker, setShowPackagePicker] = useState(false);
  const [subscribingTier, setSubscribingTier] = useState<SponsorTier | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // New badge delegate form
  const [newBadge, setNewBadge] = useState({ fullName: "", email: "", title: "" });
  const [showAddBadgeModal, setShowAddBadgeModal] = useState(false);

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
      setShowPackagePicker(!found);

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
        boothNumber: sponsor?.boothNumber || (tierCfg.boothSizeM2 > 0 ? "Pending Allocation" : "N/A"),
        boothDimensionsM2: tierCfg.boothSizeM2,
        allocatedBadges: sponsor?.allocatedBadges || [
          {
            fullName: user.fullName,
            email: user.email,
            title: user.sponsorDetails?.representativeTitle || user.position || "Primary Representative",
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
      setShowPackagePicker(false);
      setSavedNotice(
        `Subscribed to ${tierCfg.titleEn} (${tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}). The Conference Secretariat will issue your official invoice shortly.`
      );
    } catch (err: any) {
      setErrorNotice(err?.message || "Failed to save sponsorship package. Please try again.");
    } finally {
      setSubscribingTier(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsor || !user) return;
    setIsSavingProfile(true);
    setErrorNotice(null);
    try {
      await saveSponsor({ ...sponsor, updatedAt: new Date().toISOString() }, user.id);
      setSavedNotice("Sponsor organization profile saved successfully.");
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err: any) {
      setErrorNotice(err?.message || "Failed to save profile. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsor || !user || !newBadge.fullName.trim() || !newBadge.email.trim()) return;
    setErrorNotice(null);
    try {
      const updated: SponsorProfile = {
        ...sponsor,
        allocatedBadges: [...(sponsor.allocatedBadges || []), newBadge],
        updatedAt: new Date().toISOString(),
      };
      await saveSponsor(updated, user.id);
      setSponsor(updated);
      setNewBadge({ fullName: "", email: "", title: "" });
      setShowAddBadgeModal(false);
      setSavedNotice("Delegation pass added successfully.");
    } catch (err: any) {
      setErrorNotice(err?.message || "Failed to add delegation pass. Please try again.");
    }
  };

  const handleRemoveBadge = async (index: number) => {
    if (!sponsor || !user) return;
    setErrorNotice(null);
    try {
      const updatedBadges = [...(sponsor.allocatedBadges || [])];
      updatedBadges.splice(index, 1);
      const updated: SponsorProfile = {
        ...sponsor,
        allocatedBadges: updatedBadges,
        updatedAt: new Date().toISOString(),
      };
      await saveSponsor(updated, user.id);
      setSponsor(updated);
    } catch (err: any) {
      setErrorNotice(err?.message || "Failed to remove delegation pass. Please try again.");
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

  // Package Selection View (shown for new sponsors or when clicking "Change Package")
  if (!sponsor || showPackagePicker) {
    return (
      <div className="space-y-6">
        {errorNotice && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold">
            {errorNotice}
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-[11px] font-bold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>E4S 2027 Sponsorship Packages</span>
            </span>
            <h1 className="text-2xl font-black font-display text-foreground">
              {sponsor ? "Change or Upgrade Your Sponsorship Package" : "Select Your Sponsorship Package"}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Choose your partnership tier below to activate your Sponsor Dashboard, exhibition booth allocation, and team delegation passes.
            </p>
          </div>
          {sponsor && (
            <button
              type="button"
              onClick={() => setShowPackagePicker(false)}
              className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground"
            >
              Back to My Package
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TIER_ORDER.map((tierKey) => {
            const cfg = SPONSOR_TIER_CONFIG[tierKey];
            const isCurrent = sponsor?.tier === tierKey;
            const isBusy = subscribingTier === tierKey;

            return (
              <div
                key={tierKey}
                className={`rounded-2xl border p-6 flex flex-col justify-between bg-card shadow-sm transition-all ${
                  isCurrent
                    ? "border-brand-lime ring-1 ring-brand-lime/30"
                    : "border-border hover:border-brand-lime/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/25">
                      {cfg.boothSizeM2 > 0 ? `${cfg.boothSizeM2} m² Booth` : "Brand Recognition"}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                        Current Plan
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-foreground">{cfg.titleEn}</h3>
                  <div className="text-2xl font-black font-mono text-brand-lime mt-1">
                    {cfg.priceDisplay || `$${cfg.priceUsd.toLocaleString()}`}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {cfg.delegatePasses} Delegation Passes • {cfg.vipGalaSeats} VIP Gala Seats
                  </p>

                  <ul className="mt-4 pt-4 border-t border-border space-y-2 text-xs text-muted-foreground">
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
                  className={`mt-6 w-full py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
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
    );
  }

  const tierCfg = SPONSOR_TIER_CONFIG[sponsor.tier] || SPONSOR_TIER_CONFIG.gold;
  const maxBadges = tierCfg.delegatePasses || 4;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-xs font-bold mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>
              {tierCfg.titleEn} • {tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}
            </span>
          </div>
          <h1 className="text-2xl font-black font-display text-foreground">
            {sponsor.companyName} — Sponsor Hub
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage your sponsorship subscription, exhibition booth details, company branding, and delegation passes for E4S 2027.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPackagePicker(true)}
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-card hover:border-brand-lime text-xs font-bold text-foreground transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5 text-brand-lime" />
          <span>Change / Upgrade Package</span>
        </button>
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
            <Users className="w-4 h-4 text-emerald-500" />
            <span>Delegation Passes</span>
          </div>
          <div className="text-xl font-black text-foreground mt-2">
            {sponsor.allocatedBadges?.length || 0} / {maxBadges}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {Math.max(0, maxBadges - (sponsor.allocatedBadges?.length || 0))} passes remaining
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>Subscription Status</span>
          </div>
          <div className="text-xl font-black mt-2 uppercase text-brand-lime">
            {sponsor.status.replace(/_/g, " ")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Fee: {tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Organization Profile & Branding */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm text-xs"
        >
          <h2 className="text-sm font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-lime" />
            <span>Company Branding &amp; Directory Profile</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-foreground mb-1">Organization Name</label>
              <input
                type="text"
                required
                value={sponsor.companyName}
                onChange={(e) => setSponsor({ ...sponsor, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Contact Phone</label>
              <input
                type="text"
                value={sponsor.contactPhone || ""}
                onChange={(e) => setSponsor({ ...sponsor, contactPhone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-foreground mb-1">Website URL</label>
              <input
                type="url"
                value={sponsor.websiteUrl || ""}
                onChange={(e) => setSponsor({ ...sponsor, websiteUrl: e.target.value })}
                placeholder="https://company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Official Logo URL</label>
              <input
                type="url"
                value={sponsor.logoUrl || ""}
                onChange={(e) => setSponsor({ ...sponsor, logoUrl: e.target.value })}
                placeholder="https://company.com/logo.svg"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1">Company Bio / Program Description</label>
            <textarea
              rows={3}
              value={sponsor.descriptionEn || ""}
              onChange={(e) => setSponsor({ ...sponsor, descriptionEn: e.target.value })}
              placeholder="Short description featured in the E4S 2027 conference catalog and website..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-5 py-2.5 rounded-xl bg-brand-lime hover:opacity-95 text-ink-void font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {isSavingProfile ? "Saving..." : "Save Organization Profile"}
            </button>
          </div>
        </form>

        {/* Right: Team Delegation Passes & Invoices */}
        <div className="lg:col-span-5 space-y-6">
          {/* Delegation Passes */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-bold text-foreground">Delegation Passes</h2>
              {(sponsor.allocatedBadges?.length || 0) < maxBadges && (
                <button
                  type="button"
                  onClick={() => setShowAddBadgeModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-lime text-ink-void font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {(sponsor.allocatedBadges || []).map((b, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-border bg-muted/40 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-foreground block truncate">{b.fullName}</span>
                    <span className="text-[11px] text-muted-foreground block truncate">
                      {b.title} • {b.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBadge(i)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                    title="Remove pass"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Billing & Invoices */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-sm text-xs">
            <h2 className="text-sm font-bold text-foreground pb-3 border-b border-border">
              Billing &amp; Invoices
            </h2>
            {invoices.length === 0 ? (
              <p className="text-muted-foreground leading-relaxed">
                Your official sponsorship invoice for <strong>{tierCfg.titleEn}</strong> ({tierCfg.priceDisplay || `$${tierCfg.priceUsd.toLocaleString()}`}) is being prepared by the E4S 2027 Secretariat and will appear here once issued.
              </p>
            ) : (
              <div className="space-y-2">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3 rounded-xl border border-border bg-muted/40 flex items-center justify-between"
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

      {/* Add Delegation Pass Modal */}
      {showAddBadgeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-sm font-bold text-foreground">Add Team Delegation Pass</h3>
              <button
                type="button"
                onClick={() => setShowAddBadgeModal(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBadge} className="space-y-3">
              <div>
                <label className="block font-semibold text-foreground mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newBadge.fullName}
                  onChange={(e) => setNewBadge({ ...newBadge, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newBadge.email}
                  onChange={(e) => setNewBadge({ ...newBadge, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">Job Title</label>
                <input
                  type="text"
                  value={newBadge.title}
                  onChange={(e) => setNewBadge({ ...newBadge, title: e.target.value })}
                  placeholder="e.g. VP of Engineering"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBadgeModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card text-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-lime text-ink-void font-bold"
                >
                  Add Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
