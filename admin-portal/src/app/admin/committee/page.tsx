"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  committeeService,
  CommitteeMember,
  CommitteeSection,
  CreateCommitteeMemberInput,
} from "@/services/committeeService";
import {
  Users,
  Award,
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  Linkedin,
  Mail,
  Building2,
  Globe,
} from "lucide-react";
import { AlertDialog } from "@/components/ui/AlertDialog";

const DEFAULT_FORM: CreateCommitteeMemberInput = {
  section: "conference_chairs",
  name: "",
  roleTitle: "",
  affiliation: "",
  country: "",
  bio: "",
  photoUrl: "",
  email: "",
  linkedinUrl: "",
  order: 1,
};

export default function AdminCommitteePage() {
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [sectionFilter, setSectionFilter] = useState<"all" | CommitteeSection>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Add / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateCommitteeMemberInput>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<CommitteeMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = committeeService.subscribe((list) => {
      setMembers(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const foundersCount = members.filter((m) => m.section === "founder_executive_sponsor").length;
  const chairsCount = members.filter((m) => m.section === "conference_chairs").length;
  const steeringCount = members.filter((m) => m.section === "steering_committee").length;

  const filteredMembers = members.filter((m) => {
    if (sectionFilter !== "all" && m.section !== sectionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.roleTitle.toLowerCase().includes(q) ||
        m.affiliation.toLowerCase().includes(q) ||
        (m.country || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openAddModal = (defaultSection?: CommitteeSection) => {
    const targetSection =
      defaultSection || (sectionFilter !== "all" ? sectionFilter : "conference_chairs");
    const nextOrder =
      members.filter((m) => m.section === targetSection).length + 1;
    setEditingId(null);
    setFormData({
      ...DEFAULT_FORM,
      section: targetSection,
      order: nextOrder,
    });
    setPhotoError(null);
    setModalOpen(true);
  };

  const openEditModal = (member: CommitteeMember) => {
    setEditingId(member.id);
    setFormData({
      section: member.section,
      name: member.name,
      roleTitle: member.roleTitle,
      affiliation: member.affiliation,
      country: member.country || "",
      bio: member.bio || "",
      photoUrl: member.photoUrl || "",
      email: member.email || "",
      linkedinUrl: member.linkedinUrl || "",
      order: member.order || 1,
    });
    setPhotoError(null);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    setIsUploadingPhoto(true);
    setPhotoError(null);
    try {
      const url = await committeeService.uploadPhoto(file);
      setFormData((prev) => ({ ...prev, photoUrl: url }));
    } catch (err: any) {
      setPhotoError(err?.message || "Failed to upload photo. Try pasting an image URL instead.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.roleTitle.trim() || !formData.affiliation.trim()) {
      showToast("error", "Please fill in Name, Role Title, and Affiliation.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await committeeService.update(editingId, formData);
        showToast("success", `Updated "${formData.name}" successfully.`);
      } else {
        await committeeService.create(formData);
        showToast("success", `Added "${formData.name}" to the About page.`);
      }
      setModalOpen(false);
    } catch (err: any) {
      showToast("error", err?.message || "Failed to save committee member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await committeeService.remove(deleteTarget.id);
      showToast("success", `Removed "${deleteTarget.name}" permanently.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showToast("error", err?.message || "Failed to remove member.");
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
            Committee &amp; Conference Chairs
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage Founder &amp; Executive Sponsor, Conference Chairs, and Steering Committee members displayed live on the public About page
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openAddModal("founder_executive_sponsor")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Founder &amp; Exec. Sponsor</span>
          </button>
          <button
            type="button"
            onClick={() => openAddModal("conference_chairs")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Conference Chair</span>
          </button>
          <button
            type="button"
            onClick={() => openAddModal("steering_committee")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-lime text-foreground text-xs font-bold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-brand-lime" />
            <span>Add Steering Committee</span>
          </button>
        </div>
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

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Total Members</p>
            <p className="text-2xl font-black text-foreground mt-1">{members.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-lime/10 text-brand-lime flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Founder &amp; Exec. Sponsor</p>
            <p className="text-2xl font-black text-purple-500 mt-1">{foundersCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Conference Chairs</p>
            <p className="text-2xl font-black text-amber-500 mt-1">{chairsCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Steering Committee</p>
            <p className="text-2xl font-black text-emerald-500 mt-1">{steeringCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `All (${members.length})` },
            { id: "founder_executive_sponsor", label: `Founder & Executive Sponsor (${foundersCount})` },
            { id: "conference_chairs", label: `Conference Chairs (${chairsCount})` },
            { id: "steering_committee", label: `Steering Committee (${steeringCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                sectionFilter === tab.id
                  ? "bg-amber-500 text-white shadow-sm"
                  : "bg-background border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, role, affiliation..."
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>
      </div>

      {/* Members Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-muted-foreground">
          Loading committee members...
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-card/50 space-y-3">
          <Users className="w-10 h-10 text-muted-foreground/50 mx-auto" />
          <h3 className="text-sm font-bold text-foreground">No committee members found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Click &ldquo;Add Conference Chair&rdquo; or &ldquo;Add Steering Committee&rdquo; above to publish members directly to the public About page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMembers.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-brand-lime/40 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {m.photoUrl ? (
                      <img
                        src={m.photoUrl}
                        alt={m.name}
                        className="w-12 h-12 rounded-xl object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-brand-lime/10 text-brand-lime font-black text-base flex items-center justify-center border border-brand-lime/25 shrink-0">
                        {m.name
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                          m.section === "founder_executive_sponsor"
                            ? "bg-purple-500/15 text-purple-500 border border-purple-500/25"
                            : m.section === "conference_chairs"
                            ? "bg-amber-500/15 text-amber-500 border border-amber-500/25"
                            : "bg-emerald-500/15 text-emerald-500 border border-emerald-500/25"
                        }`}
                      >
                        {m.section === "founder_executive_sponsor"
                          ? "Founder & Executive Sponsor"
                          : m.section === "conference_chairs"
                          ? "Conference Chair"
                          : "Steering Committee"}
                      </span>
                      <h3 className="text-sm font-bold text-foreground truncate">{m.name}</h3>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                    #{m.order}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-brand-lime">{m.roleTitle}</div>
                  <div className="text-muted-foreground flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{m.affiliation}</span>
                  </div>
                  {m.country && (
                    <div className="text-muted-foreground flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>{m.country}</span>
                    </div>
                  )}
                </div>

                {m.bio && (
                  <p className="text-[11px] text-muted-foreground line-clamp-3 leading-relaxed">
                    {m.bio}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground"
                      title={m.email}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {m.linkedinUrl && (
                    <a
                      href={m.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg hover:bg-muted hover:text-foreground"
                      title="LinkedIn Profile"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border hover:border-brand-lime bg-background text-xs font-semibold text-foreground transition-all"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 transition-all"
                    title="Delete Member"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-foreground">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <h2 className="text-base font-bold font-display">
                {editingId ? "Edit Committee Member" : "Add Committee / Chair Member"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              {/* Section + Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-foreground mb-1">
                    About Page Section *
                  </label>
                  <select
                    value={formData.section}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        section: e.target.value as CommitteeSection,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  >
                    <option value="founder_executive_sponsor">Founder and Executive Sponsor</option>
                    <option value="conference_chairs">Conference Chairs</option>
                    <option value="steering_committee">Steering Committee</option>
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

              {/* Name & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Prof. Dr. Emad Abdelsalam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Role / Chair Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.roleTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, roleTitle: e.target.value })
                    }
                    placeholder="e.g. General Conference Chair"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Affiliation & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    University / Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.affiliation}
                    onChange={(e) =>
                      setFormData({ ...formData, affiliation: e.target.value })
                    }
                    placeholder="e.g. North Carolina A&T State University"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Country (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.country || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    placeholder="e.g. United States"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Upload or URL */}
              <div className="p-4 rounded-xl border border-border bg-background space-y-3">
                <label className="block font-semibold text-foreground">
                  Portrait Photo (Optional — Upload or Paste URL)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {formData.photoUrl ? (
                    <img
                      src={formData.photoUrl}
                      alt="Preview"
                      className="w-14 h-14 rounded-xl object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                      <Users className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={formData.photoUrl || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, photoUrl: e.target.value })
                        }
                        placeholder="https://... or click Upload"
                        className="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus:border-brand-lime focus:outline-none"
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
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
                    {photoError && (
                      <p className="text-[11px] text-rose-500">{photoError}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Short Biography (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.bio || ""}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Brief academic or executive bio..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                />
              </div>

              {/* Email & LinkedIn */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    LinkedIn / Profile URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.linkedinUrl || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, linkedinUrl: e.target.value })
                    }
                    placeholder="https://linkedin.com/in/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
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
                    : "Publish Member"}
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
        title="Remove Committee Member"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" from the About page?`
            : ""
        }
        confirmLabel="Remove Member"
        cancelLabel="Cancel"
      />
    </div>
  );
}
