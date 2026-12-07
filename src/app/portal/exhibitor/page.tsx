"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Store,
  Building2,
  Users,
  CheckCircle2,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Check,
  X,
  Briefcase,
  GraduationCap,
  Rocket,
  Monitor,
  Layers,
} from "lucide-react";
import {
  ExhibitorProfile,
  ExhibitorPackageId,
  EXHIBITOR_PACKAGES,
  EXHIBITOR_ADD_ONS,
  getExhibitorPackageConfig,
  calculateExhibitorTotal,
  getExhibitorByUser,
  saveExhibitor,
} from "@/services/exhibitorService";
import { InvoiceContract } from "@/contracts/sponsors";
import { getInvoices } from "@/services/invoiceService";
import { notificationService } from "@/services/notificationService";

const PACKAGE_ICONS: Record<
  ExhibitorPackageId,
  React.ComponentType<{ className?: string }>
> = {
  premier: Store,
  standard: Building2,
  university_research: GraduationCap,
  career_fair: Briefcase,
  startup: Rocket,
  virtual: Monitor,
};

export default function ExhibitorPortalPage() {
  const { user } = useAuth();
  const [exhibitor, setExhibitor] = useState<ExhibitorProfile | null>(null);
  const [invoices, setInvoices] = useState<InvoiceContract[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selection state (starts unselected for new exhibitors so they choose explicitly inside the portal)
  const [selectedPackageId, setSelectedPackageId] =
    useState<ExhibitorPackageId | null>(null);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [isSubmittingPackage, setIsSubmittingPackage] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // New exhibitor staff pass modal
  const [newBadge, setNewBadge] = useState({ fullName: "", email: "", title: "" });
  const [showAddBadgeModal, setShowAddBadgeModal] = useState(false);

  const loadExhibitorData = async () => {
    if (!user?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const found = await getExhibitorByUser(user.id, user.email);
      setExhibitor(found);
      if (found) {
        setSelectedPackageId(found.packageId);
        setSelectedAddOnIds(found.addOnIds || []);
      }

      const allInvoices = await getInvoices();
      const matched = allInvoices.filter(
        (inv) =>
          inv.recipientEmail?.toLowerCase() === user.email.toLowerCase() ||
          (found &&
            inv.organization?.toLowerCase() === found.companyName?.toLowerCase())
      );
      setInvoices(matched);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadExhibitorData();
  }, [user?.id, user?.email]);

  const toggleAddOn = (addOnId: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(addOnId)
        ? prev.filter((id) => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const handleConfirmPackage = async () => {
    if (!user || !selectedPackageId) return;
    setIsSubmittingPackage(true);
    setSavedNotice(null);
    setErrorNotice(null);
    try {
      const pkg = getExhibitorPackageConfig(selectedPackageId);
      const totalUsd = calculateExhibitorTotal(selectedPackageId, selectedAddOnIds);
      const nowIso = new Date().toISOString();
      const companyName =
        exhibitor?.companyName ||
        user.exhibitorDetails?.companyName ||
        user.institution ||
        user.fullName;

      const profileToSave: ExhibitorProfile = {
        id: exhibitor?.id || `exh-${user.id.slice(0, 12)}`,
        userId: user.id,
        companyName,
        packageId: selectedPackageId,
        addOnIds: selectedAddOnIds,
        totalUsd,
        logoUrl: exhibitor?.logoUrl || "",
        websiteUrl: exhibitor?.websiteUrl || "",
        descriptionEn: exhibitor?.descriptionEn || "",
        contactEmail: user.email,
        contactPhone: exhibitor?.contactPhone || user.phoneNumber || "",
        boothNumber:
          exhibitor?.boothNumber ||
          (selectedPackageId === "virtual" ? "Virtual Booth" : "Pending Allocation"),
        boothDimensions: pkg.boothSize,
        allocatedBadges: exhibitor?.allocatedBadges || [
          {
            fullName: user.fullName,
            email: user.email,
            title: user.position || "Lead Exhibitor",
          },
        ],
        status: exhibitor?.status === "confirmed" ? "confirmed" : "pending_payment",
        createdAt: exhibitor?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      await saveExhibitor(profileToSave, user.id);

      const addOnTitles = EXHIBITOR_ADD_ONS.filter((a) =>
        selectedAddOnIds.includes(a.id)
      ).map((a) => a.title);

      await notificationService
        .createNotification({
          userId: "admin",
          titleEn: `Exhibitor Package Booked: ${pkg.title}`,
          titleAr: `حجز باقة عارض جديدة: ${pkg.title}`,
          messageEn: `${companyName} (${user.email}) booked ${pkg.title}${
            addOnTitles.length > 0 ? ` + ${addOnTitles.join(", ")}` : ""
          } (Total: $${totalUsd.toLocaleString()}).`,
          messageAr: `حجز العارض ${companyName} باقة ${pkg.title} بمبلغ $${totalUsd.toLocaleString()}.`,
          type: "success",
          actionLink: "/admin/sponsors",
        })
        .catch(() => {});

      setExhibitor(profileToSave);
      setSavedNotice(
        `Saved ${pkg.title} (Total: $${totalUsd.toLocaleString()}). The E4S 2027 Exhibition Desk will confirm your booth location and send your invoice shortly.`
      );
    } catch (err: any) {
      setErrorNotice(
        err?.message || "Failed to save exhibitor package. Please try again."
      );
    } finally {
      setIsSubmittingPackage(false);
    }
  };

  const handleAddBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitor || !user || !newBadge.fullName.trim() || !newBadge.email.trim())
      return;
    setErrorNotice(null);
    try {
      const updated: ExhibitorProfile = {
        ...exhibitor,
        allocatedBadges: [...(exhibitor.allocatedBadges || []), newBadge],
        updatedAt: new Date().toISOString(),
      };
      await saveExhibitor(updated, user.id);
      setExhibitor(updated);
      setNewBadge({ fullName: "", email: "", title: "" });
      setShowAddBadgeModal(false);
      setSavedNotice("Exhibitor staff pass added successfully.");
    } catch (err: any) {
      setErrorNotice(
        err?.message || "Failed to add exhibitor staff pass. Please try again."
      );
    }
  };

  const handleRemoveBadge = async (index: number) => {
    if (!exhibitor || !user) return;
    setErrorNotice(null);
    try {
      const updatedBadges = [...(exhibitor.allocatedBadges || [])];
      updatedBadges.splice(index, 1);
      const updated: ExhibitorProfile = {
        ...exhibitor,
        allocatedBadges: updatedBadges,
        updatedAt: new Date().toISOString(),
      };
      await saveExhibitor(updated, user.id);
      setExhibitor(updated);
    } catch (err: any) {
      setErrorNotice(
        err?.message || "Failed to remove exhibitor staff pass. Please try again."
      );
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-muted-foreground text-xs">
        <div className="w-6 h-6 border-2 border-brand-lime border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading Exhibitor Portal...
      </div>
    );
  }

  const activePkgCfg = exhibitor ? getExhibitorPackageConfig(exhibitor.packageId) : null;
  const extraPassCount = exhibitor?.addOnIds?.includes("additional_pass") ? 1 : 0;
  const maxBadges = activePkgCfg ? activePkgCfg.passLimit + extraPassCount : 0;
  const pickerTotal = selectedPackageId
    ? calculateExhibitorTotal(selectedPackageId, selectedAddOnIds)
    : 0;
  const chosenPkg = selectedPackageId
    ? getExhibitorPackageConfig(selectedPackageId)
    : null;
  const displayCompany =
    exhibitor?.companyName ||
    user?.exhibitorDetails?.companyName ||
    user?.institution ||
    user?.fullName ||
    "Your Company";

  const hasUnsavedChanges =
    selectedPackageId !== null &&
    (!exhibitor ||
      selectedPackageId !== exhibitor.packageId ||
      JSON.stringify([...selectedAddOnIds].sort()) !==
        JSON.stringify([...(exhibitor.addOnIds || [])].sort()));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-border">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-xs font-bold mb-2">
          <Store className="w-3.5 h-3.5" />
          <span>
            {activePkgCfg && exhibitor
              ? `${activePkgCfg.title} • $${exhibitor.totalUsd.toLocaleString()}`
              : "E4S 2027 Exhibition Packages"}
          </span>
        </div>
        <h1 className="text-2xl font-black font-display text-foreground">
          {displayCompany} — Exhibitor Booth Hub
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Select or update your exhibitor booth package and optional add-ons directly below, and manage your booth staff passes and billing.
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
      {exhibitor && activePkgCfg && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
              <Store className="w-4 h-4 text-brand-lime" />
              <span>Exhibition Booth</span>
            </div>
            <div className="text-xl font-black text-foreground mt-2">
              {exhibitor.boothNumber || "Pending Allocation"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {exhibitor.boothDimensions || activePkgCfg.boothSize}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
              <Users className="w-4 h-4 text-emerald-500" />
              <span>Exhibitor Passes</span>
            </div>
            <div className="text-xl font-black text-foreground mt-2">
              {exhibitor.allocatedBadges?.length || 0} / {maxBadges}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {Math.max(0, maxBadges - (exhibitor.allocatedBadges?.length || 0))} passes remaining
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-semibold">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Booking Status</span>
            </div>
            <div className="text-xl font-black mt-2 uppercase text-brand-lime">
              {exhibitor.status.replace(/_/g, " ")}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Total Fee: ${exhibitor.totalUsd.toLocaleString()} USD
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid: Left = Packages & Add-Ons Inline, Right = Passes & Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: All 6 Exhibitor Packages + 7 Add-Ons Inline */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Store className="w-4 h-4 text-brand-lime" />
                <span>Exhibitor Booth Packages</span>
              </h2>
              <span className="text-[11px] text-muted-foreground">
                Select a package and optional add-ons, then save
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EXHIBITOR_PACKAGES.map((pkg) => {
                const Icon = PACKAGE_ICONS[pkg.id];
                const isSelected = selectedPackageId === pkg.id;
                const isCurrent = exhibitor?.packageId === pkg.id;

                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`cursor-pointer rounded-2xl border p-5 flex flex-col justify-between bg-card shadow-sm transition-all ${
                      isSelected
                        ? "border-brand-lime ring-2 ring-brand-lime/30"
                        : "border-border hover:border-brand-lime/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/25">
                          <Icon className="w-3 h-3" />
                          <span>{pkg.boothSize}</span>
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                            Current Plan
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-foreground">{pkg.title}</h3>
                      <div className="text-xl font-black font-mono text-brand-lime mt-1">
                        {pkg.priceDisplay}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Includes {pkg.passLimit} Exhibitor Pass{pkg.passLimit > 1 ? "es" : ""}
                      </p>

                      <ul className="mt-3 pt-3 border-t border-border space-y-1.5 text-xs text-muted-foreground">
                        {pkg.includes.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-brand-lime shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className={`mt-4 w-full py-2 rounded-xl text-center text-xs font-bold transition-all ${
                        isSelected
                          ? "bg-brand-lime text-ink-void"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isSelected ? "Selected Package" : "Select Package"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Exhibitor Add-Ons */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand-lime" />
                  <span>Optional Exhibitor Add-Ons</span>
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Enhance your booth with product demos, corner upgrades, lead retrieval, or extra passes.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-brand-lime">
                {selectedAddOnIds.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EXHIBITOR_ADD_ONS.map((addon) => {
                const checked = selectedAddOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddOn(addon.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                      checked
                        ? "border-brand-lime bg-brand-lime/10"
                        : "border-border bg-background hover:border-brand-lime/40"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-foreground">{addon.title}</div>
                      {addon.description && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {addon.description}
                        </div>
                      )}
                      <div className="text-xs font-mono font-bold text-brand-lime mt-1">
                        {addon.priceDisplay}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        checked
                          ? "bg-brand-lime border-brand-lime text-ink-void"
                          : "border-border bg-card"
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Confirm / Save Bar */}
          <div className="sticky bottom-4 z-30 rounded-2xl border-2 border-brand-lime/50 bg-card/95 backdrop-blur-md p-4 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              {chosenPkg ? (
                <>
                  <div className="text-xs text-muted-foreground font-semibold">
                    Selected: <span className="text-foreground font-bold">{chosenPkg.title}</span>
                    {selectedAddOnIds.length > 0 && (
                      <span>
                        {" "}
                        + {selectedAddOnIds.length} add-on{selectedAddOnIds.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div className="text-xl font-black font-mono text-brand-lime mt-0.5">
                    Total: ${pickerTotal.toLocaleString()} USD
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-foreground">
                    No Exhibitor Package Selected Yet
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Click one of the 6 exhibitor packages above to activate your booth.
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={!selectedPackageId || isSubmittingPackage || (!hasUnsavedChanges && Boolean(exhibitor))}
              onClick={handleConfirmPackage}
              className="px-5 py-2.5 rounded-xl bg-brand-lime hover:opacity-95 text-ink-void text-xs font-bold shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isSubmittingPackage
                  ? "Saving..."
                  : !exhibitor
                  ? "Confirm & Activate Booth"
                  : hasUnsavedChanges
                  ? "Save Package & Add-Ons"
                  : "Package Saved"}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Booth Staff Passes & Invoices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Booth Staff Passes */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>Booth Staff Passes</span>
              </h2>
              {exhibitor && (exhibitor.allocatedBadges?.length || 0) < maxBadges && (
                <button
                  type="button"
                  onClick={() => setShowAddBadgeModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-lime text-ink-void text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Staff</span>
                </button>
              )}
            </div>

            {!exhibitor ? (
              <p className="text-muted-foreground">
                Select and confirm an exhibitor package to unlock your booth staff pass allocation.
              </p>
            ) : (
              <div className="space-y-2.5">
                {(exhibitor.allocatedBadges || []).map((badge, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-foreground truncate">
                        {badge.fullName}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {badge.email} {badge.title ? `• ${badge.title}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveBadge(idx)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Remove pass"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Billing & Invoices */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Exhibitor Invoices &amp; Billing</span>
            </h2>

            {invoices.length === 0 ? (
              <p className="text-muted-foreground leading-relaxed">
                {exhibitor
                  ? `No official invoices issued yet. Once the E4S 2027 Exhibition Desk processes your booking ($${exhibitor.totalUsd.toLocaleString()} USD), your invoice will appear here.`
                  : "Confirm your exhibitor booth package to receive your official invoice from the E4S 2027 Exhibition Desk."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3.5 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-mono font-bold text-foreground">
                        {inv.invoiceNumber}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        ${inv.totalUsd?.toLocaleString()} USD • Due{" "}
                        {new Date(inv.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        inv.status === "paid"
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-amber-500/15 text-amber-500"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddBadgeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-sm font-bold text-foreground">
                Add Exhibitor Staff Pass
              </h3>
              <button
                type="button"
                onClick={() => setShowAddBadgeModal(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddBadge} className="space-y-3">
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newBadge.fullName}
                  onChange={(e) =>
                    setNewBadge({ ...newBadge, fullName: e.target.value })
                  }
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newBadge.email}
                  onChange={(e) =>
                    setNewBadge({ ...newBadge, email: e.target.value })
                  }
                  placeholder="jane@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Job Title / Role
                </label>
                <input
                  type="text"
                  value={newBadge.title}
                  onChange={(e) =>
                    setNewBadge({ ...newBadge, title: e.target.value })
                  }
                  placeholder="Product Specialist"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBadgeModal(false)}
                  className="px-4 py-2 rounded-xl border border-border text-muted-foreground hover:text-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-lime text-ink-void font-bold hover:opacity-95"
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
