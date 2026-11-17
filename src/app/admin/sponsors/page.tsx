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
} from "lucide-react";
import {
  SponsorProfile,
  SponsorInquiry,
  InvoiceContract,
  SPONSOR_TIER_CONFIG,
  SponsorTier,
  ExhibitorBooth,
} from "@/contracts/sponsors";
import {
  getSponsors,
  getSponsorInquiries,
  getExhibitorBooths,
  updateInquiryStatus,
  saveSponsor,
  reserveBooth,
} from "@/services/sponsorService";
import {
  getInvoices,
  createInvoice,
  markInvoicePaid,
} from "@/services/invoiceService";

export default function AdminSponsorsPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [sponsors, setSponsors] = useState<SponsorProfile[]>([]);
  const [inquiries, setInquiries] = useState<SponsorInquiry[]>([]);
  const [booths, setBooths] = useState<ExhibitorBooth[]>([]);
  const [invoices, setInvoices] = useState<InvoiceContract[]>([]);
  const [activeTab, setActiveTab] = useState<"sponsors" | "invoices" | "inquiries" | "booths">("sponsors");
  const [searchQuery, setSearchQuery] = useState("");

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
    const [sp, inq, bth, inv] = await Promise.all([
      getSponsors(),
      getSponsorInquiries(),
      getExhibitorBooths(),
      getInvoices(),
    ]);
    setSponsors(sp);
    setInquiries(inq);
    setBooths(bth);
    setInvoices(inv);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-brand-lime" />
            <span>{isRtl ? "إدارة الرعاة والمعارض والفواتير" : "Sponsors, Exhibitors & Invoicing Desk"}</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {isRtl
              ? "متابعة باقات الرعاية، أجنحة المعرض في القاعة الكبرى، وإصدار الفواتير الرسمية لمؤتمر E4S 2027."
              : "Oversee official industry alliances, expo booth allotments at NC A&T State University, and invoice lifecycle."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90 transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(163,230,53,0.2)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isRtl ? "إصدار فاتورة جديدة" : "Issue New Invoice"}</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-4">
          <div className="text-xs text-gray-400">Total Confirmed Partners</div>
          <div className="text-2xl font-black text-white mt-1">{sponsors.length}</div>
          <div className="text-[11px] text-brand-lime mt-1 font-mono">Diamond, Platinum & Academic</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-4">
          <div className="text-xs text-gray-400">Total Invoiced Amount</div>
          <div className="text-2xl font-black text-white mt-1">
            ${invoices.reduce((a, b) => a + b.totalUsd, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-brand-emerald mt-1 font-mono">
            ${invoices.filter((i) => i.status === "paid").reduce((a, b) => a + b.totalUsd, 0).toLocaleString()} Paid
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-4">
          <div className="text-xs text-gray-400">Exhibition Booths</div>
          <div className="text-2xl font-black text-white mt-1">
            {booths.filter((b) => b.status === "occupied").length} / {booths.length}
          </div>
          <div className="text-[11px] text-gray-400 mt-1 font-mono">Booths Occupied</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-4">
          <div className="text-xs text-gray-400">Pending Inquiries</div>
          <div className="text-2xl font-black text-white mt-1">
            {inquiries.filter((i) => i.status === "pending").length}
          </div>
          <div className="text-[11px] text-amber-500 mt-1 font-mono">Awaiting Follow-up</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("sponsors")}
          className={`pb-3 transition-colors ${
            activeTab === "sponsors" ? "text-brand-lime border-b-2 border-brand-lime" : "text-gray-400 hover:text-white"
          }`}
        >
          {isRtl ? "الرعاة المؤكدون" : "Confirmed Sponsors"} ({sponsors.length})
        </button>
        <button
          onClick={() => setActiveTab("invoices")}
          className={`pb-3 transition-colors ${
            activeTab === "invoices" ? "text-brand-lime border-b-2 border-brand-lime" : "text-gray-400 hover:text-white"
          }`}
        >
          {isRtl ? "الفواتير والمطالبات" : "Invoices & Billing"} ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab("inquiries")}
          className={`pb-3 transition-colors ${
            activeTab === "inquiries" ? "text-brand-lime border-b-2 border-brand-lime" : "text-gray-400 hover:text-white"
          }`}
        >
          {isRtl ? "طلبات الرعاية الواردة" : "Partnership Inquiries"} ({inquiries.length})
        </button>
        <button
          onClick={() => setActiveTab("booths")}
          className={`pb-3 transition-colors ${
            activeTab === "booths" ? "text-brand-lime border-b-2 border-brand-lime" : "text-gray-400 hover:text-white"
          }`}
        >
          {isRtl ? "أجنحة المعرض" : "Exhibitor Booths"} ({booths.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "sponsors" && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sponsors by name or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#141c2e] border border-white/10 text-xs text-white focus:outline-none focus:border-brand-lime"
            />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141c2e] overflow-hidden">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-[#0b0f19] text-gray-400 uppercase text-[10px] tracking-wider border-b border-white/10">
                <tr>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Booth</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Badges</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredSponsors.map((sp) => {
                  const cfg = SPONSOR_TIER_CONFIG[sp.tier];
                  return (
                    <tr key={sp.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">
                        <div>{sp.companyName}</div>
                        {sp.companyNameAr && <div className="text-[10px] text-gray-400">{sp.companyNameAr}</div>}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                          {cfg?.titleEn}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-brand-emerald">
                        {sp.boothNumber || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <div>{sp.contactEmail}</div>
                        <div className="text-[10px] text-gray-500">{sp.contactPhone}</div>
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {sp.allocatedBadges?.length || 0} / {cfg?.delegatePasses || 4}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/10 text-brand-emerald">
                          {sp.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "invoices" && (
        <div className="rounded-2xl border border-white/10 bg-[#141c2e] overflow-hidden">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#0b0f19] text-gray-400 uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Total (USD)</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-white">{inv.invoiceNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{inv.organization}</div>
                    <div className="text-[10px] text-gray-400">{inv.recipientEmail}</div>
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate text-gray-300">
                    {inv.items[0]?.description}
                  </td>
                  <td className="py-3 px-4 font-bold text-brand-lime font-mono">
                    ${inv.totalUsd.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    {new Date(inv.dueDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        inv.status === "paid"
                          ? "bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20"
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
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-brand-emerald border border-brand-emerald/30"
                      >
                        Mark as Paid
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-500 font-mono">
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
            <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-8 text-center text-gray-400 text-xs">
              No sponsor inquiries registered yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-white/10 bg-[#141c2e] p-5 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{inq.companyName}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime">
                      {inq.targetTier}
                    </span>
                  </div>
                  <div className="text-gray-300">
                    Contact: <span className="text-white font-medium">{inq.contactPerson}</span> ({inq.email})
                  </div>
                  {inq.message && (
                    <div className="p-3 rounded-xl bg-[#0b0f19] border border-white/5 text-gray-400 italic">
                      "{inq.message}"
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[10px] text-gray-500">
                      Received: {new Date(inq.createdAt).toLocaleDateString()}
                    </span>
                    {inq.status !== "contracted" && (
                      <button
                        onClick={() => handleConvertInquiry(inq)}
                        className="px-3 py-1 rounded-lg font-bold bg-brand-lime text-[#0b0f19] text-[11px]"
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
              className={`rounded-2xl border p-5 text-xs space-y-3 ${
                b.status === "occupied"
                  ? "border-brand-emerald/30 bg-[#141c2e]"
                  : "border-white/10 bg-[#0b0f19]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-white text-base">Booth {b.boothNumber}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    b.status === "occupied"
                      ? "bg-brand-emerald/10 text-brand-emerald"
                      : "bg-white/10 text-gray-400"
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <div className="text-gray-400">{b.hall} — {b.dimensionsM2} m²</div>
              {b.assignedCompanyName && (
                <div className="font-bold text-white">Occupied by: {b.assignedCompanyName}</div>
              )}
              <div className="text-[10px] text-gray-500">
                Power: {b.powerRequirementsKw || 10} kW | Gigabit Wi-Fi Active
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Issue Invoice Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="rounded-2xl border border-white/15 bg-[#141c2e] max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowInvoiceModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-lg font-bold"
            >
              ×
            </button>
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-lime" />
              <span>Issue Official Conference Invoice</span>
            </h3>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Organization</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.organization}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, organization: e.target.value })}
                    placeholder="e.g. Siemens Energy"
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Recipient Name</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.recipientName}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, recipientName: e.target.value })}
                    placeholder="Contact Person"
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Recipient Email</label>
                <input
                  required
                  type="email"
                  value={invoiceForm.recipientEmail}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, recipientEmail: e.target.value })}
                  placeholder="billing@organization.com"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Billing Address</label>
                <input
                  required
                  type="text"
                  value={invoiceForm.billingAddress}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, billingAddress: e.target.value })}
                  placeholder="Street, City, Postal Code, Country"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-gray-400 mb-1">Line Item Description</label>
                  <input
                    required
                    type="text"
                    value={invoiceForm.description}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Amount (USD)</label>
                  <input
                    required
                    type="number"
                    value={invoiceForm.amountUsd}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, amountUsd: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-white/10 text-white focus:outline-none focus:border-brand-lime"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg font-bold bg-brand-lime text-[#0b0f19]"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
