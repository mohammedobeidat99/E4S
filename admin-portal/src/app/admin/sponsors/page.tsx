"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import {
  Award,
  DollarSign,
  Building2,
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  ExternalLink,
  ShieldAlert,
  Search,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  X,
} from "lucide-react";
import {
  SponsorProfile,
  SponsorInquiry,
  InvoiceContract,
  SPONSOR_TIER_CONFIG,
  SponsorTier,
  ExhibitorBooth,
  SponsorsSectionConfig,
  DEFAULT_SPONSORS_SECTION_CONFIG,
} from "@/contracts/sponsors";
import {
  getSponsors,
  getSponsorInquiries,
  getExhibitorBooths,
  updateInquiryStatus,
  saveSponsor,
  deleteSponsor,
  reserveBooth,
  getSponsorsSectionConfig,
  saveSponsorsSectionConfig,
} from "@/services/sponsorService";
import {
  ExhibitorProfile,
  ExhibitorPackageId,
  EXHIBITOR_PACKAGES,
  ExhibitorsSectionConfig,
  DEFAULT_EXHIBITORS_SECTION_CONFIG,
  getExhibitorPackageConfig,
  getAllExhibitors,
  saveExhibitor,
  deleteExhibitor,
  getExhibitorsSectionConfig,
  saveExhibitorsSectionConfig,
} from "@/services/exhibitorService";
import {
  getInvoices,
  createInvoice,
  markInvoicePaid,
} from "@/services/invoiceService";

export default function AdminSponsorsPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [sponsors, setSponsors] = useState<SponsorProfile[]>([]);
  const [exhibitors, setExhibitors] = useState<ExhibitorProfile[]>([]);
  const [inquiries, setInquiries] = useState<SponsorInquiry[]>([]);
  const [booths, setBooths] = useState<ExhibitorBooth[]>([]);
  const [invoices, setInvoices] = useState<InvoiceContract[]>([]);
  const [activeTab, setActiveTab] = useState<"sponsors" | "exhibitors" | "invoices" | "inquiries" | "booths">("sponsors");
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionConfig, setSectionConfig] = useState<SponsorsSectionConfig>(
    DEFAULT_SPONSORS_SECTION_CONFIG
  );
  const [isTogglingSection, setIsTogglingSection] = useState(false);

  const [exhibitorSectionConfig, setExhibitorSectionConfig] =
    useState<ExhibitorsSectionConfig>(DEFAULT_EXHIBITORS_SECTION_CONFIG);
  const [isTogglingExhibitorSection, setIsTogglingExhibitorSection] = useState(false);

  // Add / Edit Exhibitor Modal State
  const [showExhibitorModal, setShowExhibitorModal] = useState(false);
  const [editingExhibitorId, setEditingExhibitorId] = useState<string | null>(null);
  const [isSavingExhibitor, setIsSavingExhibitor] = useState(false);
  const [exhibitorForm, setExhibitorForm] = useState({
    companyName: "",
    packageId: "premier" as ExhibitorPackageId,
    status: "confirmed" as ExhibitorProfile["status"],
    isVisible: true,
    boothNumber: "",
    boothDimensions: "3m × 3m Premium Booth",
    websiteUrl: "",
    logoUrl: "",
    descriptionEn: "",
    contactEmail: "",
    contactPhone: "",
  });

  // Add / Edit Sponsor Modal State
  const [showSponsorModal, setShowSponsorModal] = useState(false);
  const [editingSponsorId, setEditingSponsorId] = useState<string | null>(null);
  const [isSavingSponsor, setIsSavingSponsor] = useState(false);
  const [sponsorForm, setSponsorForm] = useState({
    companyName: "",
    tier: "diamond" as SponsorTier,
    status: "confirmed" as SponsorProfile["status"],
    isVisible: true,
    boothNumber: "",
    boothDimensionsM2: 24,
    websiteUrl: "",
    logoUrl: "",
    descriptionEn: "",
    contactEmail: "",
    contactPhone: "",
  });

  // Invoice creation modal
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    recipientName: "",
    recipientEmail: "",
    organization: "",
    billingAddress: "",
    description: "E4S 2027 Sponsorship Package",
    amountUsd: 15000,
  });

  const loadData = async () => {
    const [sp, exh, inq, bth, inv, cfg, exhCfg] = await Promise.all([
      getSponsors(),
      getAllExhibitors(),
      getSponsorInquiries(),
      getExhibitorBooths(),
      getInvoices(),
      getSponsorsSectionConfig(),
      getExhibitorsSectionConfig(),
    ]);
    setSponsors(sp);
    setExhibitors(exh);
    setInquiries(inq);
    setBooths(bth);
    setInvoices(inv);
    setSectionConfig(cfg);
    setExhibitorSectionConfig(exhCfg);
  };

  const handleToggleExhibitorSectionVisibility = async () => {
    setIsTogglingExhibitorSection(true);
    try {
      const updated = await saveExhibitorsSectionConfig({
        showSection: !exhibitorSectionConfig.showSection,
      });
      setExhibitorSectionConfig(updated);
    } finally {
      setIsTogglingExhibitorSection(false);
    }
  };

  const handleOpenAddExhibitor = () => {
    setEditingExhibitorId(null);
    setExhibitorForm({
      companyName: "",
      packageId: "premier",
      status: "confirmed",
      isVisible: true,
      boothNumber: "",
      boothDimensions: "3m × 3m Premium Booth",
      websiteUrl: "",
      logoUrl: "",
      descriptionEn: "",
      contactEmail: "",
      contactPhone: "",
    });
    setShowExhibitorModal(true);
  };

  const handleOpenEditExhibitor = (ex: ExhibitorProfile) => {
    setEditingExhibitorId(ex.id);
    setExhibitorForm({
      companyName: ex.companyName || "",
      packageId: ex.packageId || "standard",
      status: ex.status || "confirmed",
      isVisible: ex.isVisible !== false,
      boothNumber: ex.boothNumber || "",
      boothDimensions: ex.boothDimensions || getExhibitorPackageConfig(ex.packageId).boothSize,
      websiteUrl: ex.websiteUrl || "",
      logoUrl: ex.logoUrl || "",
      descriptionEn: ex.descriptionEn || "",
      contactEmail: ex.contactEmail || "",
      contactPhone: ex.contactPhone || "",
    });
    setShowExhibitorModal(true);
  };

  const handleSaveExhibitorForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingExhibitor(true);
    try {
      const existing = editingExhibitorId
        ? exhibitors.find((x) => x.id === editingExhibitorId)
        : null;
      const pkg = getExhibitorPackageConfig(exhibitorForm.packageId);
      const nowIso = new Date().toISOString();
      await saveExhibitor(
        {
          id: editingExhibitorId || `exh-${Date.now().toString(36)}`,
          userId: existing?.userId || "admin",
          companyName: exhibitorForm.companyName.trim(),
          packageId: exhibitorForm.packageId,
          addOnIds: existing?.addOnIds || [],
          totalUsd: existing?.totalUsd ?? pkg.priceUsd,
          status: exhibitorForm.status,
          isVisible: exhibitorForm.isVisible,
          boothNumber: exhibitorForm.boothNumber.trim(),
          boothDimensions: exhibitorForm.boothDimensions.trim() || pkg.boothSize,
          websiteUrl: exhibitorForm.websiteUrl.trim(),
          logoUrl: exhibitorForm.logoUrl.trim(),
          descriptionEn: exhibitorForm.descriptionEn.trim(),
          contactEmail: exhibitorForm.contactEmail.trim(),
          contactPhone: exhibitorForm.contactPhone.trim(),
          allocatedBadges: existing?.allocatedBadges || [],
          createdAt: existing?.createdAt || nowIso,
          updatedAt: nowIso,
        },
        user?.id || "admin"
      );
      setShowExhibitorModal(false);
      await loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to save exhibitor");
    } finally {
      setIsSavingExhibitor(false);
    }
  };

  const handleToggleExhibitorVisible = async (ex: ExhibitorProfile) => {
    await saveExhibitor(
      {
        ...ex,
        isVisible: ex.isVisible === false ? true : false,
        updatedAt: new Date().toISOString(),
      },
      user?.id || "admin"
    );
    await loadData();
  };

  const handleDeleteExhibitor = async (ex: ExhibitorProfile) => {
    if (!confirm(`Permanently delete exhibitor "${ex.companyName}"?`)) return;
    await deleteExhibitor(ex.id, user?.id || "admin");
    await loadData();
  };

  const handleToggleSectionVisibility = async () => {
    setIsTogglingSection(true);
    try {
      const updated = await saveSponsorsSectionConfig({
        showSection: !sectionConfig.showSection,
      });
      setSectionConfig(updated);
    } finally {
      setIsTogglingSection(false);
    }
  };

  const handleOpenAddSponsor = () => {
    setEditingSponsorId(null);
    setSponsorForm({
      companyName: "",
      tier: "diamond",
      status: "confirmed",
      isVisible: true,
      boothNumber: "",
      boothDimensionsM2: 24,
      websiteUrl: "",
      logoUrl: "",
      descriptionEn: "",
      contactEmail: "",
      contactPhone: "",
    });
    setShowSponsorModal(true);
  };

  const handleOpenEditSponsor = (sp: SponsorProfile) => {
    setEditingSponsorId(sp.id);
    setSponsorForm({
      companyName: sp.companyName || "",
      tier: sp.tier || "gold",
      status: sp.status || "confirmed",
      isVisible: sp.isVisible !== false,
      boothNumber: sp.boothNumber || "",
      boothDimensionsM2: sp.boothDimensionsM2 ?? 0,
      websiteUrl: sp.websiteUrl || "",
      logoUrl: sp.logoUrl || "",
      descriptionEn: sp.descriptionEn || "",
      contactEmail: sp.contactEmail || "",
      contactPhone: sp.contactPhone || "",
    });
    setShowSponsorModal(true);
  };

  const handleSaveSponsorForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSponsor(true);
    try {
      const existing = editingSponsorId
        ? sponsors.find((s) => s.id === editingSponsorId)
        : null;
      const nowIso = new Date().toISOString();
      await saveSponsor(
        {
          id: editingSponsorId || `sp-${Date.now().toString(36)}`,
          companyName: sponsorForm.companyName.trim(),
          tier: sponsorForm.tier,
          status: sponsorForm.status,
          isVisible: sponsorForm.isVisible,
          boothNumber: sponsorForm.boothNumber.trim(),
          boothDimensionsM2: Number(sponsorForm.boothDimensionsM2) || 0,
          websiteUrl: sponsorForm.websiteUrl.trim(),
          logoUrl: sponsorForm.logoUrl.trim(),
          descriptionEn: sponsorForm.descriptionEn.trim(),
          contactEmail: sponsorForm.contactEmail.trim(),
          contactPhone: sponsorForm.contactPhone.trim(),
          allocatedBadges: existing?.allocatedBadges || [],
          createdAt: existing?.createdAt || nowIso,
          updatedAt: nowIso,
        },
        user?.id || "admin"
      );
      setShowSponsorModal(false);
      await loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to save sponsor");
    } finally {
      setIsSavingSponsor(false);
    }
  };

  const handleToggleSponsorVisible = async (sp: SponsorProfile) => {
    await saveSponsor(
      {
        ...sp,
        isVisible: sp.isVisible === false ? true : false,
        updatedAt: new Date().toISOString(),
      },
      user?.id || "admin"
    );
    await loadData();
  };

  const handleDeleteSponsor = async (sp: SponsorProfile) => {
    if (!confirm(`Permanently delete sponsor "${sp.companyName}"?`)) return;
    await deleteSponsor(sp.id, user?.id || "admin");
    await loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    await createInvoice({
      recipientName: invoiceForm.recipientName,
      recipientEmail: invoiceForm.recipientEmail,
      organization: invoiceForm.organization,
      billingAddress: invoiceForm.billingAddress,
      items: [
        {
          description: invoiceForm.description,
          quantity: 1,
          unitPriceUsd: Number(invoiceForm.amountUsd),
          totalUsd: Number(invoiceForm.amountUsd),
        },
      ],
      operatorUid: user?.id || "admin",
    });
    setShowInvoiceModal(false);
    loadData();
  };

  const handleMarkPaid = async (invId: string) => {
    await markInvoicePaid(invId, "bank_wire", `WIRE-${Date.now().toString().slice(-6)}`, user?.id || "admin");
    loadData();
  };

  const handleConvertInquiry = async (inq: SponsorInquiry) => {
    await updateInquiryStatus(inq.id, "contracted");
    const tierCfg = SPONSOR_TIER_CONFIG[inq.targetTier];
    await saveSponsor(
      {
        id: `sp-${Date.now()}`,
        companyName: inq.companyName,
        tier: inq.targetTier,
        contactEmail: inq.email,
        contactPhone: inq.phone,
        boothDimensionsM2: tierCfg?.boothSizeM2 || 0,
        allocatedBadges: [{ fullName: inq.contactPerson, email: inq.email, title: "Representative" }],
        status: "confirmed",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      user?.id || "admin"
    );
    loadData();
  };

  const filteredSponsors = sponsors.filter(
    (s) =>
      s.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contactEmail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-amber-500" />
            <span>{isRtl ? "إدارة الرعاة والمعارض والفواتير" : "Sponsors, Exhibitors & Invoicing Desk"}</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {isRtl
              ? "متابعة باقات الرعاية، أجنحة المعرض في القاعة الكبرى، وإصدار الفواتير الرسمية لمؤتمر E4S 2027."
              : "Oversee official industry alliances, expo booth allotments at NC A&T State University, and invoice lifecycle."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAddSponsor}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-ink-void hover:bg-emerald-400 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Sponsor</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddExhibitor}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-500 text-white hover:bg-blue-400 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Exhibitor</span>
          </button>
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-ink-void hover:bg-amber-400 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isRtl ? "إصدار فاتورة جديدة" : "Issue New Invoice"}</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Total Confirmed Partners</div>
          <div className="text-2xl font-black text-foreground mt-1">{sponsors.length}</div>
          <div className="text-[11px] text-amber-500 mt-1 font-mono">All Strategic Tiers</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Total Invoiced Amount</div>
          <div className="text-2xl font-black text-foreground mt-1">
            ${invoices.reduce((a, b) => a + b.totalUsd, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-500 mt-1 font-mono">
            ${invoices.filter((i) => i.status === "paid").reduce((a, b) => a + b.totalUsd, 0).toLocaleString()} Paid
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Exhibition Booths</div>
          <div className="text-2xl font-black text-foreground mt-1">
            {booths.filter((b) => b.status === "occupied").length} / {booths.length}
          </div>
          <div className="text-[11px] text-muted-foreground mt-1 font-mono">Booths Occupied</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Pending Inquiries</div>
          <div className="text-2xl font-black text-foreground mt-1">
            {inquiries.filter((i) => i.status === "pending").length}
          </div>
          <div className="text-[11px] text-amber-500 mt-1 font-mono">Awaiting Follow-up</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("sponsors")}
          className={`pb-3 transition-colors ${
            activeTab === "sponsors" ? "text-amber-500 border-b-2 border-amber-500" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Confirmed Sponsors ({sponsors.length})
        </button>
        <button
          onClick={() => setActiveTab("exhibitors")}
          className={`pb-3 transition-colors ${
            activeTab === "exhibitors" ? "text-amber-500 border-b-2 border-amber-500" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Confirmed Exhibitors ({exhibitors.length})
        </button>
        <button
          onClick={() => setActiveTab("invoices")}
          className={`pb-3 transition-colors ${
            activeTab === "invoices" ? "text-amber-500 border-b-2 border-amber-500" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {isRtl ? "الفواتير والمطالبات" : "Invoices & Billing"} ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab("inquiries")}
          className={`pb-3 transition-colors ${
            activeTab === "inquiries" ? "text-amber-500 border-b-2 border-amber-500" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {isRtl ? "طلبات الرعاية الواردة" : "Partnership Inquiries"} ({inquiries.length})
        </button>
        <button
          onClick={() => setActiveTab("booths")}
          className={`pb-3 transition-colors ${
            activeTab === "booths" ? "text-amber-500 border-b-2 border-amber-500" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {isRtl ? "أجنحة المعرض" : "Exhibitor Booths"} ({booths.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "sponsors" && (
        <div className="space-y-4">
          {/* One-Click Public Section Visibility Control */}
          <div
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              sectionConfig.showSection
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-amber-500/40 bg-amber-500/10"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  sectionConfig.showSection
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-amber-500/20 text-amber-500"
                }`}
              >
                {sectionConfig.showSection ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-foreground flex items-center gap-2">
                  <span>&ldquo;E4S 2027 Strategic Sponsors&rdquo; Public Section</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      sectionConfig.showSection
                        ? "bg-emerald-500/20 text-emerald-500"
                        : "bg-amber-500 text-ink-void"
                    }`}
                  >
                    {sectionConfig.showSection ? "VISIBLE ON /sponsors" : "HIDDEN ON /sponsors"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Toggle this switch to show or completely hide the Strategic Sponsors showcase block on the public /sponsors page.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isTogglingSection}
              onClick={handleToggleSectionVisibility}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                sectionConfig.showSection
                  ? "bg-amber-500 hover:bg-amber-400 text-ink-void"
                  : "bg-emerald-500 hover:bg-emerald-400 text-ink-void"
              }`}
            >
              {sectionConfig.showSection ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Section on /sponsors</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show Section on /sponsors</span>
                </>
              )}
            </button>
          </div>

          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sponsors by name or email..."
              className="w-full ps-9 pe-3 py-2 rounded-xl bg-background border border-border text-xs text-foreground focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-start text-xs text-foreground">
              <thead className="bg-muted/40 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                <tr>
                  <th className="py-3 px-4 text-start">Organization</th>
                  <th className="py-3 px-4 text-start">Tier</th>
                  <th className="py-3 px-4 text-start">Booth</th>
                  <th className="py-3 px-4 text-start">Contact</th>
                  <th className="py-3 px-4 text-start">Status &amp; Visibility</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSponsors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted-foreground">
                      No sponsors added yet. Click &ldquo;Add Sponsor&rdquo; to add one.
                    </td>
                  </tr>
                ) : (
                  filteredSponsors.map((sp) => {
                    const cfg = SPONSOR_TIER_CONFIG[sp.tier];
                    const visible = sp.isVisible !== false;
                    return (
                      <tr key={sp.id} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">
                          <div>{sp.companyName}</div>
                          {sp.websiteUrl && (
                            <div className="text-[10px] text-muted-foreground truncate max-w-[200px]">
                              {sp.websiteUrl}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                            {cfg?.titleEn || sp.tier}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-emerald-500">
                          {sp.boothNumber || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <div>{sp.contactEmail || "—"}</div>
                          <div className="text-[10px] text-muted-foreground">{sp.contactPhone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500">
                              {sp.status}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                visible
                                  ? "bg-blue-500/10 text-blue-400"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {visible ? "Visible" : "Hidden"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleSponsorVisible(sp)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:border-amber-500 text-muted-foreground hover:text-amber-500 transition-colors"
                              title={visible ? "Hide from /sponsors" : "Show on /sponsors"}
                            >
                              {visible ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditSponsor(sp)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Edit Sponsor"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSponsor(sp)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:border-rose-500/40 text-muted-foreground hover:text-rose-500 transition-colors"
                              title="Delete Sponsor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "exhibitors" && (
        <div className="space-y-4">
          {/* One-Click Public Section Visibility Control for /exhibit */}
          <div
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              exhibitorSectionConfig.showSection
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-amber-500/40 bg-amber-500/10"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  exhibitorSectionConfig.showSection
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-amber-500/20 text-amber-500"
                }`}
              >
                {exhibitorSectionConfig.showSection ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-foreground flex items-center gap-2">
                  <span>&ldquo;E4S 2027 Confirmed Exhibitors&rdquo; Public Section</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      exhibitorSectionConfig.showSection
                        ? "bg-emerald-500/20 text-emerald-500"
                        : "bg-amber-500 text-ink-void"
                    }`}
                  >
                    {exhibitorSectionConfig.showSection
                      ? "VISIBLE ON /exhibit"
                      : "HIDDEN ON /exhibit"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Toggle this switch to show or completely hide the Confirmed Exhibitors showcase block on the public /exhibit page.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isTogglingExhibitorSection}
              onClick={handleToggleExhibitorSectionVisibility}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                exhibitorSectionConfig.showSection
                  ? "bg-amber-500 hover:bg-amber-400 text-ink-void"
                  : "bg-emerald-500 hover:bg-emerald-400 text-ink-void"
              }`}
            >
              {exhibitorSectionConfig.showSection ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Section on /exhibit</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show Section on /exhibit</span>
                </>
              )}
            </button>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-start text-xs text-foreground">
              <thead className="bg-muted/40 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                <tr>
                  <th className="py-3 px-4 text-start">Company</th>
                  <th className="py-3 px-4 text-start">Package</th>
                  <th className="py-3 px-4 text-start">Booth</th>
                  <th className="py-3 px-4 text-start">Contact</th>
                  <th className="py-3 px-4 text-start">Status &amp; Visibility</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {exhibitors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted-foreground">
                      No exhibitors added yet. Click &ldquo;Add Exhibitor&rdquo; to add one.
                    </td>
                  </tr>
                ) : (
                  exhibitors.map((ex) => {
                    const pkg = getExhibitorPackageConfig(ex.packageId);
                    const visible = ex.isVisible !== false;
                    return (
                      <tr key={ex.id} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">
                          <div>{ex.companyName}</div>
                          {ex.websiteUrl && (
                            <div className="text-[10px] text-muted-foreground truncate max-w-[200px]">
                              {ex.websiteUrl}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {pkg.title}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-emerald-500">
                          {ex.boothNumber || ex.boothDimensions || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <div>{ex.contactEmail || "—"}</div>
                          <div className="text-[10px] text-muted-foreground">{ex.contactPhone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500">
                              {ex.status}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                visible
                                  ? "bg-blue-500/10 text-blue-400"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {visible ? "Visible" : "Hidden"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleExhibitorVisible(ex)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:border-amber-500 text-muted-foreground hover:text-amber-500 transition-colors"
                              title={visible ? "Hide from /exhibit" : "Show on /exhibit"}
                            >
                              {visible ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditExhibitor(ex)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Edit Exhibitor"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExhibitor(ex)}
                              className="p-1.5 rounded-lg border border-border bg-card hover:border-rose-500/40 text-muted-foreground hover:text-rose-500 transition-colors"
                              title="Delete Exhibitor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "invoices" && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <table className="w-full text-start text-xs text-foreground">
            <thead className="bg-muted/40 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
              <tr>
                <th className="py-3 px-4 text-start">Invoice #</th>
                <th className="py-3 px-4 text-start">Recipient</th>
                <th className="py-3 px-4 text-start">Description</th>
                <th className="py-3 px-4 text-start">Total (USD)</th>
                <th className="py-3 px-4 text-start">Due Date</th>
                <th className="py-3 px-4 text-start">Status</th>
                <th className="py-3 px-4 text-start">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-muted/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-foreground">{inv.invoiceNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-foreground">{inv.organization}</div>
                    <div className="text-[10px] text-muted-foreground">{inv.recipientEmail}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate text-muted-foreground">
                    {inv.items[0]?.description}
                  </td>
                  <td className="py-3 px-4 font-bold text-amber-500 font-mono">
                    ${inv.totalUsd.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {new Date(inv.dueDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        inv.status === "paid"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {inv.status !== "paid" ? (
                      <button
                        onClick={() => handleMarkPaid(inv.id)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-card hover:bg-muted text-emerald-500 border border-emerald-500/30"
                      >
                        Mark as Paid
                      </button>
                    ) : (
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {inv.paymentMethod}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "inquiries" && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground text-xs">
              No sponsor inquiries registered yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-border bg-card p-5 text-xs space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground text-sm">{inq.companyName}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500">
                      {inq.targetTier}
                    </span>
                  </div>
                  <div className="text-foreground">
                    Contact: <span className="text-foreground font-medium">{inq.contactPerson}</span> ({inq.email})
                  </div>
                  {inq.message && (
                    <div className="p-3 rounded-xl bg-muted/40 border border-border text-muted-foreground italic">
                      &ldquo;{inq.message}&rdquo;
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-[10px] text-muted-foreground">
                      Received: {new Date(inq.createdAt).toLocaleDateString()}
                    </span>
                    {inq.status !== "contracted" && (
                      <button
                        onClick={() => handleConvertInquiry(inq)}
                        className="px-3.5 py-1.5 rounded-lg font-bold bg-amber-500 text-ink-void hover:bg-amber-400 text-[11px]"
                      >
                        Convert to Sponsor
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "booths" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {booths.map((b) => (
            <div
              key={b.boothNumber}
              className={`rounded-2xl border p-5 text-xs space-y-3 shadow-sm ${
                b.status === "occupied"
                  ? "border-emerald-500/30 bg-card"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-foreground text-base">Booth {b.boothNumber}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    b.status === "occupied"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <div className="text-muted-foreground">{b.hall} — {b.dimensionsM2} m²</div>
              {b.assignedCompanyName && (
                <div className="font-bold text-foreground">Occupied by: {b.assignedCompanyName}</div>
              )}
              <div className="text-[10px] text-muted-foreground">
                Power: {b.powerRequirementsKw || 10} kW | Gigabit Wi-Fi Active
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Issue Invoice Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-border bg-card max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowInvoiceModal(false)}
              className="absolute top-4 end-4 text-muted-foreground hover:text-foreground text-lg font-bold"
            >
              ×
            </button>
            <h3 className="text-base font-bold font-display text-foreground mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Issue Official Conference Invoice</span>
            </h3>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground mb-1">Organization</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.organization}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, organization: e.target.value })}
                    placeholder="e.g. Siemens Energy"
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1">Recipient Name</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.recipientName}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, recipientName: e.target.value })}
                    placeholder="Contact Person"
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">Recipient Email</label>
                <input
                  required
                  type="email"
                  value={invoiceForm.recipientEmail}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, recipientEmail: e.target.value })}
                  placeholder="billing@organization.com"
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">Billing Address</label>
                <input
                  required
                  type="text"
                  value={invoiceForm.billingAddress}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, billingAddress: e.target.value })}
                  placeholder="Street, City, Postal Code, Country"
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-muted-foreground mb-1">Line Item Description</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.description}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1">Amount (USD)</label>
                  <input
                    required
                    type="number"
                    value={invoiceForm.amountUsd}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, amountUsd: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-bold bg-amber-500 text-ink-void hover:bg-amber-400 text-xs shadow-sm"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Sponsor Modal */}
      {showSponsorModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl space-y-5 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Strategic Sponsor Profile
                </span>
                <h3 className="text-lg font-bold font-display text-foreground mt-1">
                  {editingSponsorId ? "Edit Sponsor" : "Add New Sponsor"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSponsorModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSponsorForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Organization / Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={sponsorForm.companyName}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, companyName: e.target.value })
                    }
                    placeholder="e.g. Clean Energy Corp"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Sponsorship Tier *
                  </label>
                  <select
                    value={sponsorForm.tier}
                    onChange={(e) => {
                      const nextTier = e.target.value as SponsorTier;
                      setSponsorForm({
                        ...sponsorForm,
                        tier: nextTier,
                        boothDimensionsM2: SPONSOR_TIER_CONFIG[nextTier]?.boothSizeM2 ?? 0,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    <option value="diamond">Diamond Strategic Partner ($25,000)</option>
                    <option value="platinum">Platinum Sponsor ($15,000)</option>
                    <option value="gold">Gold Sponsor ($7,500)</option>
                    <option value="silver">Silver Sponsor ($3,500)</option>
                    <option value="academic_partner">Academic Partner</option>
                    <option value="institutional">Institutional Sponsor ($1,500)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Status</label>
                  <select
                    value={sponsorForm.status}
                    onChange={(e) =>
                      setSponsorForm({
                        ...sponsorForm,
                        status: e.target.value as SponsorProfile["status"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    <option value="confirmed">Confirmed (Eligible for /sponsors)</option>
                    <option value="pending_payment">Pending Payment</option>
                    <option value="active">Active</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Booth Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={sponsorForm.boothNumber}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, boothNumber: e.target.value })
                    }
                    placeholder="e.g. A-101"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Booth Size (m²)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={sponsorForm.boothDimensionsM2}
                    onChange={(e) =>
                      setSponsorForm({
                        ...sponsorForm,
                        boothDimensionsM2: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Website URL</label>
                  <input
                    type="url"
                    value={sponsorForm.websiteUrl}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, websiteUrl: e.target.value })
                    }
                    placeholder="https://company.com"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Logo URL (Optional)</label>
                  <input
                    type="url"
                    value={sponsorForm.logoUrl}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, logoUrl: e.target.value })
                    }
                    placeholder="https://company.com/logo.png"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={sponsorForm.contactEmail}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, contactEmail: e.target.value })
                    }
                    placeholder="contact@company.com"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={sponsorForm.contactPhone}
                    onChange={(e) =>
                      setSponsorForm({ ...sponsorForm, contactPhone: e.target.value })
                    }
                    placeholder="+1 (336) 000-0000"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Description (Displayed on /sponsors card)
                </label>
                <textarea
                  rows={3}
                  value={sponsorForm.descriptionEn}
                  onChange={(e) =>
                    setSponsorForm({ ...sponsorForm, descriptionEn: e.target.value })
                  }
                  placeholder="Brief overview of the sponsor organization..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sponsorForm.isVisible}
                  onChange={(e) =>
                    setSponsorForm({ ...sponsorForm, isVisible: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-amber-500"
                />
                <span className="font-semibold text-foreground">
                  Show this sponsor publicly on the /sponsors page (requires Confirmed status)
                </span>
              </label>

              <div className="flex gap-2 justify-end pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowSponsorModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingSponsor}
                  className="px-5 py-2 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-400 text-ink-void shadow-sm disabled:opacity-50"
                >
                  {isSavingSponsor
                    ? "Saving..."
                    : editingSponsorId
                    ? "Save Changes"
                    : "Add Sponsor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Exhibitor Modal */}
      {showExhibitorModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl space-y-5 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Exhibitor Profile
                </span>
                <h3 className="text-lg font-bold font-display text-foreground mt-1">
                  {editingExhibitorId ? "Edit Exhibitor" : "Add New Exhibitor"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowExhibitorModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExhibitorForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Company / Organization Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={exhibitorForm.companyName}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, companyName: e.target.value })
                    }
                    placeholder="e.g. SolarTech Innovations"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Exhibitor Package *
                  </label>
                  <select
                    value={exhibitorForm.packageId}
                    onChange={(e) => {
                      const nextId = e.target.value as ExhibitorPackageId;
                      const pkg = getExhibitorPackageConfig(nextId);
                      setExhibitorForm({
                        ...exhibitorForm,
                        packageId: nextId,
                        boothDimensions: pkg.boothSize,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    {EXHIBITOR_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.title} ({pkg.priceDisplay})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Status</label>
                  <select
                    value={exhibitorForm.status}
                    onChange={(e) =>
                      setExhibitorForm({
                        ...exhibitorForm,
                        status: e.target.value as ExhibitorProfile["status"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    <option value="confirmed">Confirmed (Eligible for /exhibit)</option>
                    <option value="pending_payment">Pending Payment</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Booth Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={exhibitorForm.boothNumber}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, boothNumber: e.target.value })
                    }
                    placeholder="e.g. E-104"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Booth Dimensions
                  </label>
                  <input
                    type="text"
                    value={exhibitorForm.boothDimensions}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, boothDimensions: e.target.value })
                    }
                    placeholder="3m × 3m Premium Booth"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Website URL</label>
                  <input
                    type="url"
                    value={exhibitorForm.websiteUrl}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, websiteUrl: e.target.value })
                    }
                    placeholder="https://company.com"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Logo URL (Optional)</label>
                  <input
                    type="url"
                    value={exhibitorForm.logoUrl}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, logoUrl: e.target.value })
                    }
                    placeholder="https://company.com/logo.png"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={exhibitorForm.contactEmail}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, contactEmail: e.target.value })
                    }
                    placeholder="contact@company.com"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={exhibitorForm.contactPhone}
                    onChange={(e) =>
                      setExhibitorForm({ ...exhibitorForm, contactPhone: e.target.value })
                    }
                    placeholder="+1 (336) 000-0000"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Showcase Description (Displayed on /exhibit card)
                </label>
                <textarea
                  rows={3}
                  value={exhibitorForm.descriptionEn}
                  onChange={(e) =>
                    setExhibitorForm({ ...exhibitorForm, descriptionEn: e.target.value })
                  }
                  placeholder="Products, technologies, or opportunities showcased at E4S 2027..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exhibitorForm.isVisible}
                  onChange={(e) =>
                    setExhibitorForm({ ...exhibitorForm, isVisible: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-amber-500"
                />
                <span className="font-semibold text-foreground">
                  Show this exhibitor publicly on the /exhibit page (requires Confirmed status)
                </span>
              </label>

              <div className="flex gap-2 justify-end pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowExhibitorModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingExhibitor}
                  className="px-5 py-2 rounded-xl font-bold bg-blue-500 hover:bg-blue-400 text-white shadow-sm disabled:opacity-50"
                >
                  {isSavingExhibitor
                    ? "Saving..."
                    : editingExhibitorId
                    ? "Save Changes"
                    : "Add Exhibitor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
