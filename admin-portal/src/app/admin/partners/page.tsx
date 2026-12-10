"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  partnerService,
  PartnerProfile,
  CreatePartnerInput,
  PartnerLogoFit,
  PartnerLogoPadding,
  PartnerLogoBg,
} from "@/services/partnerService";
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Globe,
} from "lucide-react";
import { AlertDialog } from "@/components/ui/AlertDialog";

const PARTNER_CATEGORIES = [
  "Host University",
  "Academic Partner",
  "Strategic Partner",
  "Industry Partner",
  "Research Institute",
  "Supporting Organization",
  "Media Partner",
];

const DEFAULT_FORM: CreatePartnerInput = {
  name: "",
  category: "Academic Partner",
  logoUrl: "",
  logoFit: "contain",
  logoScale: 100,
  logoPadding: "sm",
  logoBg: "white",
  websiteUrl: "",
  description: "",
  order: 1,
};

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreatePartnerInput>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<PartnerProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = partnerService.subscribe((list) => {
      setPartners(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const filteredPartners = partners.filter((p) => {
    if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...DEFAULT_FORM,
      order: partners.length + 1,
    });
    setPhotoError(null);
    setModalOpen(true);
  };

  const openEditModal = (partner: PartnerProfile) => {
    setEditingId(partner.id);
    setFormData({
      name: partner.name,
      category: partner.category,
      logoUrl: partner.logoUrl || "",
      logoFit: partner.logoFit || "contain",
      logoScale: partner.logoScale ?? 100,
      logoPadding: partner.logoPadding || "sm",
      logoBg: partner.logoBg || "white",
      websiteUrl: partner.websiteUrl || "",
      description: partner.description || "",
      order: partner.order || 1,
    });
    setPhotoError(null);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    setIsUploadingPhoto(true);
    setPhotoError(null);
    try {
      const url = await partnerService.uploadPhoto(file);
      setFormData((prev) => ({ ...prev, logoUrl: url }));
    } catch (err: any) {
      setPhotoError(err?.message || "Failed to upload logo. Try pasting a logo URL instead.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.category.trim()) {
      showToast("error", "Partner Name and Category are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await partnerService.update(editingId, formData);
        showToast("success", `Updated "${formData.name}" successfully.`);
      } else {
        await partnerService.create(formData);
        showToast("success", `Published "${formData.name}" to the Home page Partners section.`);
      }
      setModalOpen(false);
    } catch (err: any) {
      showToast("error", err?.message || "Failed to save partner.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await partnerService.remove(deleteTarget.id);
      showToast("success", `Removed "${deleteTarget.name}" permanently.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showToast("error", err?.message || "Failed to remove partner.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Partners &amp; Universities
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage partner organizations, logos, and universities displayed in the &ldquo;Our Partners&rdquo; section on the Home page
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Partner / University</span>
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            toast.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
              : "bg-rose-500/10 border-rose-500/30 text-rose-500"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search partners by name or category..."
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs w-full md:w-auto">
          <span className="text-muted-foreground">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
          >
            <option value="all">All Categories ({partners.length})</option>
            {PARTNER_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Partners Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-muted-foreground">
          Loading partners...
        </div>
      ) : filteredPartners.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-card/50 space-y-3">
          <Building2 className="w-10 h-10 text-muted-foreground/50 mx-auto" />
          <h3 className="text-sm font-bold text-foreground">No partners added yet</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Click &ldquo;Add Partner / University&rdquo; above to add organizations and logos directly to the Home page &ldquo;Our Partners&rdquo; section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPartners.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-brand-lime/40 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {p.logoUrl ? (
                      <div className="w-14 h-14 rounded-xl bg-white p-1.5 border border-border flex items-center justify-center shrink-0 overflow-hidden">
                        <img
                          src={p.logoUrl}
                          alt={p.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-brand-lime/10 text-brand-lime font-black text-base flex items-center justify-center border border-brand-lime/25 shrink-0">
                        {p.name
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 3)
                          .join("")
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 mb-1">
                        {p.category}
                      </span>
                      <h3 className="text-sm font-bold text-foreground truncate">{p.name}</h3>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                    #{p.order}
                  </span>
                </div>

                {p.description && (
                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                {p.websiteUrl ? (
                  <a
                    href={p.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-lime hover:underline truncate max-w-[160px]"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Website</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ) : (
                  <span className="text-[11px] text-muted-foreground">No website</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border hover:border-brand-lime bg-background text-xs font-semibold text-foreground transition-all"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 transition-all"
                    title="Delete Partner"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-foreground">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <h2 className="text-base font-bold font-display">
                {editingId ? "Edit Partner" : "Add Partner / University"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Partner / University Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. North Carolina A&T State University"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-foreground mb-1">
                    Partner Category / Badge *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  >
                    {PARTNER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.order}
                    onChange={(e) =>
                      setFormData({ ...formData, order: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Logo Upload / URL */}
              <div className="p-4 rounded-xl border border-border bg-background space-y-3">
                <label className="block font-semibold text-foreground">
                  Official Logo (Upload Image or Paste URL)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {formData.logoUrl ? (
                    <div className="w-16 h-16 rounded-xl bg-white p-1.5 border border-border flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={formData.logoUrl}
                        alt="Logo Preview"
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={formData.logoUrl || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, logoUrl: e.target.value })
                        }
                        placeholder="https://... or click Upload"
                        className="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus:border-brand-lime focus:outline-none"
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handlePhotoUpload(e.target.files[0]);
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={isUploadingPhoto}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-lg border border-border bg-muted hover:border-brand-lime text-foreground font-semibold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingPhoto ? "Uploading..." : "Upload"}</span>
                      </button>
                    </div>
                    {photoError && <p className="text-[11px] text-rose-500">{photoError}</p>}
                  </div>
                </div>

                {/* Logo Display & Sizing Controls */}
                <div className="pt-3 border-t border-border space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Fit Mode */}
                    <div>
                      <label className="block font-semibold text-foreground mb-1 text-[11px]">
                        Image Fit Mode
                      </label>
                      <select
                        value={formData.logoFit || "contain"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            logoFit: e.target.value as PartnerLogoFit,
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-border bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="contain">Fit (Contain)</option>
                        <option value="cover">Wide Fill (Cover)</option>
                        <option value="fill">Stretch (Fill)</option>
                      </select>
                    </div>

                    {/* Padding */}
                    <div>
                      <label className="block font-semibold text-foreground mb-1 text-[11px]">
                        Logo Padding
                      </label>
                      <select
                        value={formData.logoPadding || "sm"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            logoPadding: e.target.value as PartnerLogoPadding,
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-border bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="none">Flush (0px)</option>
                        <option value="sm">Small (12px)</option>
                        <option value="md">Medium (24px)</option>
                        <option value="lg">Large (36px)</option>
                      </select>
                    </div>

                    {/* Background */}
                    <div>
                      <label className="block font-semibold text-foreground mb-1 text-[11px]">
                        Logo Background
                      </label>
                      <select
                        value={formData.logoBg || "white"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            logoBg: e.target.value as PartnerLogoBg,
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-border bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="white">White</option>
                        <option value="dark">Dark Navy</option>
                        <option value="transparent">Card Default</option>
                      </select>
                    </div>
                  </div>

                  {/* Zoom / Scale Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-foreground text-[11px]">
                        Logo Size / Zoom: <span className="text-brand-lime font-mono">{formData.logoScale ?? 100}%</span>
                      </label>
                      {(formData.logoScale ?? 100) !== 100 && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, logoScale: 100 })}
                          className="text-[10px] text-muted-foreground hover:text-brand-lime underline"
                        >
                          Reset 100%
                        </button>
                      )}
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={200}
                      step={5}
                      value={formData.logoScale ?? 100}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          logoScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-brand-lime cursor-pointer"
                    />
                  </div>

                  {/* Live Card Preview */}
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Live Home Card Preview
                    </span>
                    <div className="max-w-xs mx-auto rounded-2xl border border-border bg-card overflow-hidden flex flex-col shadow-sm">
                      <div
                        className={`w-full h-40 border-b border-border flex items-center justify-center overflow-hidden ${
                          formData.logoBg === "dark"
                            ? "bg-[#0B1324]"
                            : formData.logoBg === "transparent"
                            ? "bg-muted/30"
                            : "bg-white"
                        } ${
                          formData.logoPadding === "none"
                            ? "p-0"
                            : formData.logoPadding === "md"
                            ? "p-6"
                            : formData.logoPadding === "lg"
                            ? "p-9"
                            : "p-3"
                        }`}
                      >
                        {formData.logoUrl ? (
                          <img
                            src={formData.logoUrl}
                            alt="Live preview"
                            style={{
                              transform: `scale(${(formData.logoScale ?? 100) / 100})`,
                            }}
                            className={`w-full h-full object-center ${
                              formData.logoFit === "cover"
                                ? "object-cover"
                                : formData.logoFit === "fill"
                                ? "object-fill"
                                : "object-contain"
                            }`}
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground">No logo uploaded</span>
                        )}
                      </div>
                      <div className="px-4 py-3 text-center">
                        <div className="text-xs font-bold text-foreground truncate">
                          {formData.name || "Partner Name"}
                        </div>
                        <div className="text-[10px] uppercase tracking-wide font-semibold text-brand-emerald mt-0.5">
                          {formData.category || "Academic Partner"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Website URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.websiteUrl || ""}
                  onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  placeholder="https://www.ncat.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Short Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional short note about the partner..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-background text-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingPhoto}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-sm disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Partner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        variant="destructive"
        title="Remove Partner"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" from the Home page Partners section?`
            : ""
        }
        confirmLabel="Remove Partner"
        cancelLabel="Cancel"
      />
    </div>
  );
}
