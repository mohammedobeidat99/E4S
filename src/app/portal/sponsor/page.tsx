"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import {
  Award,
  Building2,
  Users,
  CheckCircle2,
  FileText,
  Upload,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  SponsorProfile,
  SPONSOR_TIER_CONFIG,
  InvoiceContract,
} from "@/contracts/sponsors";
import { getSponsors, saveSponsor } from "@/services/sponsorService";
import { getInvoices } from "@/services/invoiceService";

export default function SponsorPortalPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [sponsor, setSponsor] = useState<SponsorProfile | null>(null);
  const [invoices, setInvoices] = useState<InvoiceContract[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New badge delegate form
  const [newBadge, setNewBadge] = useState({ fullName: "", email: "", title: "" });
  const [showAddBadgeModal, setShowAddBadgeModal] = useState(false);

  useEffect(() => {
    async function init() {
      const allSponsors = await getSponsors();
      // Look up sponsor by user email or default to first confirmed sponsor for showcase
      const found = allSponsors.find((s) => s.contactEmail === user?.email) || allSponsors[0];
      setSponsor(found);

      const allInvoices = await getInvoices();
      const matched = allInvoices.filter(
        (inv) => inv.recipientEmail === found?.contactEmail || inv.organization === found?.companyName
      );
      setInvoices(matched.length > 0 ? matched : [allInvoices[0]]);
    }
    init();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsor) return;
    await saveSponsor(sponsor, user?.id || "sponsor-portal");
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsor || !newBadge.fullName || !newBadge.email) return;
    const updated = {
      ...sponsor,
      allocatedBadges: [...(sponsor.allocatedBadges || []), newBadge],
    };
    setSponsor(updated);
    await saveSponsor(updated, user?.id || "sponsor-portal");
    setNewBadge({ fullName: "", email: "", title: "" });
    setShowAddBadgeModal(false);
  };

  const handleRemoveBadge = async (index: number) => {
    if (!sponsor) return;
    const updatedBadges = [...sponsor.allocatedBadges];
    updatedBadges.splice(index, 1);
    const updated = { ...sponsor, allocatedBadges: updatedBadges };
    setSponsor(updated);
    await saveSponsor(updated, user?.id || "sponsor-portal");
  };

  if (!sponsor) {
    return (
      <div className="p-8 text-center text-gray-400">
        Loading Sponsor & Exhibitor Portal...
      </div>
    );
  }

  const tierCfg = SPONSOR_TIER_CONFIG[sponsor.tier];
  const maxBadges = tierCfg?.delegatePasses || 4;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-bold mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>{tierCfg?.titleEn}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {sponsor.companyName} — {isRtl ? "بوابة الشركاء والعارضين" : "Sponsor & Exhibitor Portal"}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {isRtl
              ? "إدارة بيانات الجناح، اعتماد شعار المؤسسة، وتخصيص بطاقات وفد الشركة لمؤتمر E4S 2027."
              : "Manage exhibition booth specs, official logo assets, and allocate conference delegation passes for E4S 2027."}
          </p>
        </div>

        {savedSuccess && (
          <div className="px-3 py-1.5 rounded-lg bg-brand-emerald/10 border border-brand-emerald/30 text-brand-emerald text-xs font-bold flex items-center gap-1.5 animate-fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>{isRtl ? "تم حفظ التغييرات بنجاح" : "Profile Changes Saved"}</span>
          </div>
        )}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-5">
          <div className="text-xs text-gray-400 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-brand-lime" />
            <span>{isRtl ? "رقم ومساحة الجناح" : "Exhibition Booth"}</span>
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {sponsor.boothNumber || "Pending Slot"}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {sponsor.boothDimensionsM2 > 0 ? `${sponsor.boothDimensionsM2} m² Exhibition Space` : "Academic Partnership"}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-5">
          <div className="text-xs text-gray-400 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-emerald" />
            <span>{isRtl ? "بطاقات وفد الشركة" : "Delegation Passes"}</span>
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {sponsor.allocatedBadges?.length || 0} / {maxBadges}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {maxBadges - (sponsor.allocatedBadges?.length || 0)} passes remaining
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-5">
          <div className="text-xs text-gray-400 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>{isRtl ? "حالة الفاتورة والاتفاقية" : "Billing & Contract"}</span>
          </div>
          <div className="text-2xl font-black text-white mt-2 uppercase text-brand-emerald">
            {sponsor.status}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Official E4S 2027 Partner
          </div>
        </div>
      </div>

      {/* Main Configuration Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Company Profile & Assets Form */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#141c2e] p-6 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-lime" />
            <span>{isRtl ? "بيانات المؤسسة والشعار الرسمي" : "Company Profile & Branding Assets"}</span>
          </h2>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 mb-1">Company Name (English)</label>
                <input
                  type="text"
                  value={sponsor.companyName}
                  onChange={(e) => setSponsor({ ...sponsor, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Company Name (Arabic / Optional)</label>
                <input
                  type="text"
                  value={sponsor.companyNameAr || ""}
                  onChange={(e) => setSponsor({ ...sponsor, companyNameAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Official Website URL</label>
                <input
                  type="url"
                  value={sponsor.websiteUrl || ""}
                  onChange={(e) => setSponsor({ ...sponsor, websiteUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={sponsor.contactEmail}
                  onChange={(e) => setSponsor({ ...sponsor, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 mb-1">Company Profile & Solutions Description (English)</label>
              <textarea
                rows={3}
                value={sponsor.descriptionEn || ""}
                onChange={(e) => setSponsor({ ...sponsor, descriptionEn: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1">Logo URL (Vector SVG / High-Res PNG)</label>
              <input
                type="url"
                value={sponsor.logoUrl || ""}
                onChange={(e) => setSponsor({ ...sponsor, logoUrl: e.target.value })}
                placeholder="https://.../logo.svg"
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-bold bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90 transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(163,230,53,0.25)]"
              >
                <span>{isRtl ? "تحديث بيانات المؤسسة" : "Save Changes"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Delegate Pass Allocation Card */}
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-6 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "بطاقات وفد الشركة" : "Booth Staff Badges"}</span>
            </h2>
            <button
              onClick={() => setShowAddBadgeModal(true)}
              disabled={(sponsor.allocatedBadges?.length || 0) >= maxBadges}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-brand-lime disabled:opacity-40 flex items-center gap-1 border border-white/10"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-3">
            {sponsor.allocatedBadges?.map((b, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-[#0b0f19] p-3 text-xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-white">{b.fullName}</div>
                  <div className="text-[11px] text-gray-400">{b.title}</div>
                  <div className="text-[10px] text-brand-emerald font-mono">{b.email}</div>
                </div>
                <button
                  onClick={() => handleRemoveBadge(idx)}
                  className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {(!sponsor.allocatedBadges || sponsor.allocatedBadges.length === 0) && (
              <div className="text-xs text-gray-500 text-center py-4">
                No delegate badges allocated yet. Click Add to register your booth staff.
              </div>
            )}
          </div>

          {/* Invoices & Receipts */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-brand-lime" />
              <span>{isRtl ? "الفواتير والإيصالات" : "Official Invoices"}</span>
            </h3>

            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="rounded-xl border border-white/10 bg-[#0b0f19] p-3 text-xs flex items-center justify-between"
              >
                <div>
                  <div className="font-mono font-bold text-white">{inv.invoiceNumber}</div>
                  <div className="text-[11px] text-gray-400">${inv.totalUsd.toLocaleString()} USD</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
                  {inv.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Badge Modal */}
      {showAddBadgeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-white/15 bg-[#141c2e] max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddBadgeModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-lg font-bold"
            >
              ×
            </button>
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-lime" />
              <span>Register Delegation Representative</span>
            </h3>

            <form onSubmit={handleAddBadge} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={newBadge.fullName}
                  onChange={(e) => setNewBadge({ ...newBadge, fullName: e.target.value })}
                  placeholder="e.g. Dr. Jane Miller"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Professional Email</label>
                <input
                  required
                  type="email"
                  value={newBadge.email}
                  onChange={(e) => setNewBadge({ ...newBadge, email: e.target.value })}
                  placeholder="jane.miller@company.com"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Job Title / Designation</label>
                <input
                  required
                  type="text"
                  value={newBadge.title}
                  onChange={(e) => setNewBadge({ ...newBadge, title: e.target.value })}
                  placeholder="e.g. Senior Clean Tech Specialist"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddBadgeModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg font-bold bg-brand-lime text-[#0b0f19]"
                >
                  Add Delegate Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
