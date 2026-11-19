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

        <div className="flex items-center gap-2">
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
          <div className="text-[11px] text-amber-500 mt-1 font-mono">Diamond, Platinum & Academic</div>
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
          {isRtl ? "الرعاة المؤكدون" : "Confirmed Sponsors"} ({sponsors.length})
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
                  <th className="py-3 px-4 text-start">Badges</th>
                  <th className="py-3 px-4 text-start">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSponsors.map((sp) => {
                  const cfg = SPONSOR_TIER_CONFIG[sp.tier];
                  return (
                    <tr key={sp.id} className="hover:bg-muted/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-foreground">
                        <div>{sp.companyName}</div>
                        {sp.companyNameAr && <div className="text-[10px] text-muted-foreground">{sp.companyNameAr}</div>}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                          {cfg?.titleEn}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-emerald-500">
                        {sp.boothNumber || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <div>{sp.contactEmail}</div>
                        <div className="text-[10px] text-muted-foreground">{sp.contactPhone}</div>
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {sp.allocatedBadges?.length || 0} / {cfg?.delegatePasses || 4}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500">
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
    </div>
  );
}
