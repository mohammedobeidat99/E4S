"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { Speaker, CreateSpeakerInput } from "@/types/speaker";
import { speakerService } from "@/services/speakerService";
import {
  Mic,
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Linkedin,
  Mail,
  Building,
  Sparkles,
  RefreshCw,
  Eye,
} from "lucide-react";

interface SpeakerFormData {
  nameEn: string;
  nameAr: string;
  titleEn: string;
  titleAr: string;
  affiliationEn: string;
  affiliationAr: string;
  bioEn: string;
  bioAr: string;
  talkTitleEn: string;
  talkTitleAr: string;
  imageUrl: string;
  photoUrl?: string;
  trackId: string;
  isKeynote: boolean;
  order: number;
  linkedinUrl?: string;
  orcidUrl?: string;
  email?: string;
}

const DEFAULT_FORM: SpeakerFormData = {
  nameEn: "",
  nameAr: "",
  titleEn: "",
  titleAr: "",
  affiliationEn: "",
  affiliationAr: "",
  bioEn: "",
  bioAr: "",
  talkTitleEn: "",
  talkTitleAr: "",
  imageUrl: "",
  photoUrl: "",
  trackId: "engineering",
  isKeynote: true,
  order: 1,
  linkedinUrl: "",
  orcidUrl: "",
  email: "",
};

const TRACK_OPTIONS = [
  { id: "energy", labelEn: "Track 1: Energy & Clean Technologies", labelAr: "المسار 1: الطاقة والتقنيات النظيفة" },
  { id: "engineering", labelEn: "Track 2: Sustainable Engineering", labelAr: "المسار 2: الهندسة المستدامة" },
  { id: "environment", labelEn: "Track 3: Environmental Sciences", labelAr: "المسار 3: العلوم البيئية والمناخ" },
  { id: "sustainability", labelEn: "Track 4: Circular Economy & Policy", labelAr: "المسار 4: الاقتصاد الدائري والاستدامة" },
];

export default function AdminSpeakersPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTrack, setFilterTrack] = useState<string>("all");
  const [filterKeynote, setFilterKeynote] = useState<string>("all");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSpeakerId, setEditingSpeakerId] = useState<string | null>(null);
  const [formData, setFormData] = useState<SpeakerFormData>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [photoError, setPhotoError] = useState<string>("");

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<Speaker | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsubscribe = speakerService.subscribe((list) => {
      setSpeakers(list);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Escape key closes open modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modalOpen) setModalOpen(false);
        if (deleteTarget) setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, deleteTarget]);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const openAddModal = () => {
    setEditingSpeakerId(null);
    setFormData({
      ...DEFAULT_FORM,
      order: speakers.length + 1,
    });
    setPhotoPreview("");
    setPhotoError("");
    setModalOpen(true);
  };

  const openEditModal = (spk: Speaker) => {
    setEditingSpeakerId(spk.id);
    const photo = spk.imageUrl || spk.photoUrl || "";
    setFormData({
      nameEn: spk.nameEn || "",
      nameAr: spk.nameAr || "",
      titleEn: spk.titleEn || "",
      titleAr: spk.titleAr || "",
      affiliationEn: spk.affiliationEn || "",
      affiliationAr: spk.affiliationAr || "",
      bioEn: spk.bioEn || "",
      bioAr: spk.bioAr || "",
      talkTitleEn: spk.talkTitleEn || "",
      talkTitleAr: spk.talkTitleAr || "",
      imageUrl: spk.imageUrl || spk.photoUrl || "",
      photoUrl: spk.photoUrl || spk.imageUrl || "",
      trackId: spk.trackId || "engineering",
      isKeynote: Boolean(spk.isKeynote),
      order: spk.order ?? 1,
      linkedinUrl: spk.linkedinUrl || "",
      orcidUrl: spk.orcidUrl || "",
      email: spk.email || "",
    });
    setPhotoPreview(photo);
    setPhotoError("");
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError(isRtl ? "حجم الصورة يتجاوز الحد الأقصى (5 ميجابايت)" : "Photo file size exceeds 5MB limit.");
      return;
    }

    // Create immediate local object URL for preview
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setPhotoError("");
    setIsUploadingPhoto(true);

    try {
      const uploadedUrl = await speakerService.uploadPhoto(file);
      setFormData((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
        photoUrl: uploadedUrl,
      }));
      setPhotoPreview(uploadedUrl);
      showToast("success", isRtl ? "تم رفع الصورة بنجاح!" : "Speaker photo uploaded successfully!");
    } catch (err: any) {
      console.warn("Firebase Storage upload failed, keeping preview:", err);
      // Fallback: convert file to data URL so preview persists
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setFormData((prev) => ({
          ...prev,
          imageUrl: dataUrl,
          photoUrl: dataUrl,
        }));
        setPhotoPreview(dataUrl);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nameEn.trim()) {
      showToast("error", isRtl ? "يرجى إدخال اسم المتحدث باللغة الإنجليزية" : "Please provide speaker's English name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalImageUrl = formData.imageUrl || photoPreview || "/speakers/default.jpg";

      const payload: CreateSpeakerInput = {
        nameEn: formData.nameEn.trim(),
        nameAr: formData.nameAr.trim() || formData.nameEn.trim(),
        titleEn: formData.titleEn.trim(),
        titleAr: formData.titleAr.trim() || formData.titleEn.trim(),
        affiliationEn: formData.affiliationEn.trim(),
        affiliationAr: formData.affiliationAr.trim() || formData.affiliationEn.trim(),
        bioEn: formData.bioEn.trim(),
        bioAr: formData.bioAr.trim() || formData.bioEn.trim(),
        talkTitleEn: formData.talkTitleEn.trim(),
        talkTitleAr: formData.talkTitleAr.trim() || formData.talkTitleEn.trim(),
        imageUrl: finalImageUrl,
        photoUrl: finalImageUrl,
        trackId: formData.trackId,
        isKeynote: formData.isKeynote,
        order: Number(formData.order) || 1,
      };

      if (formData.linkedinUrl?.trim()) payload.linkedinUrl = formData.linkedinUrl.trim();
      if (formData.orcidUrl?.trim()) payload.orcidUrl = formData.orcidUrl.trim();
      if (formData.email?.trim()) payload.email = formData.email.trim();

      if (editingSpeakerId) {
        await speakerService.updateSpeaker(editingSpeakerId, payload);
        showToast("success", isRtl ? "تم تحديث بيانات المتحدث بنجاح!" : "Speaker updated successfully!");
      } else {
        await speakerService.createSpeaker(payload);
        showToast("success", isRtl ? "تم إضافة المتحدث الجديد بنجاح!" : "New speaker added successfully!");
      }

      setModalOpen(false);
    } catch (err: any) {
      console.error("Save speaker error:", err);
      showToast("error", err?.message || (isRtl ? "حدث خطأ أثناء حفظ البيانات" : "An error occurred while saving."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await speakerService.deleteSpeaker(deleteTarget.id);
      showToast(
        "success",
        isRtl
          ? `تم حذف المتحدث ${deleteTarget.nameAr || deleteTarget.nameEn} بنجاح!`
          : `Speaker ${deleteTarget.nameEn} deleted successfully!`
      );
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Delete speaker error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حذف المتحدث" : "Failed to delete speaker."));
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered speakers
  const filteredSpeakers = speakers.filter((spk) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      spk.nameEn.toLowerCase().includes(q) ||
      spk.nameAr.toLowerCase().includes(q) ||
      spk.titleEn.toLowerCase().includes(q) ||
      spk.titleAr.toLowerCase().includes(q) ||
      spk.affiliationEn.toLowerCase().includes(q) ||
      spk.affiliationAr.toLowerCase().includes(q) ||
      spk.talkTitleEn.toLowerCase().includes(q) ||
      spk.talkTitleAr.toLowerCase().includes(q);

    const matchesTrack = filterTrack === "all" || spk.trackId === filterTrack;
    const matchesKeynote =
      filterKeynote === "all" ||
      (filterKeynote === "keynote" && spk.isKeynote) ||
      (filterKeynote === "invited" && !spk.isKeynote);

    return matchesSearch && matchesTrack && matchesKeynote;
  });

  const keynoteCount = speakers.filter((s) => s.isKeynote).length;

  return (
    <div className="space-y-6">
      {/* Toast Banner */}
      {toastMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm font-semibold shadow-lg transition-all animate-fade-in ${
            toastMessage.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/40 text-emerald-800 dark:text-emerald-300"
              : "bg-rose-50 dark:bg-rose-950/40 border-rose-500/40 text-rose-800 dark:text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {toastMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Desk */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-2">
            <Mic className="w-3.5 h-3.5" />
            <span>{isRtl ? "إدارة المتحدثين والخبراء الأكاديميين" : "Conference Speakers & Keynotes"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isRtl ? "المتحدثون والخبراء الدوليون" : "Distinguished Speakers Directory"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {isRtl
              ? "إضافة وتعديل وحذف المتحدثين وتحديث صورهم ومحاور كلماتهم ومزامنتها لحظياً ومباشرة مع الموقع العام وقسم المتحدثين في الصفحة الرئيسية."
              : "Manage conference keynotes, invited faculty, bio abstracts, and photos with immediate real-time sync across the public portal."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/speakers"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold shadow-sm transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-brand-emerald" />
            <span>{isRtl ? "معاينة الصفحة العامة" : "View Public Page"}</span>
          </a>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-gradient text-ink-void font-bold text-xs shadow-md hover:opacity-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{isRtl ? "إضافة متحدث جديد" : "Add New Speaker"}</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">{isRtl ? "إجمالي المتحدثين" : "Total Speakers"}</div>
          <div className="text-2xl font-black text-foreground mt-1">{speakers.length}</div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
          <div className="text-xs font-medium text-brand-lime">{isRtl ? "المتحدثون الرئيسيون (Keynotes)" : "Keynote Speakers"}</div>
          <div className="text-2xl font-black text-foreground mt-1">{keynoteCount}</div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
          <div className="text-xs font-medium text-brand-emerald">{isRtl ? "المتحدثون المدعوون" : "Invited Faculty"}</div>
          <div className="text-2xl font-black text-foreground mt-1">{speakers.length - keynoteCount}</div>
        </div>

        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 shadow-sm flex flex-col justify-between">
          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isRtl ? "المزامنة الفورية" : "Live Firestore Sync"}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {isRtl ? "التعديلات تنعكس فوراً دون إعادة تحميل" : "Instant updates on public web"}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={
              isRtl
                ? "البحث بالاسم أو المنصب أو الجامعة أو عنوان الكلمة..."
                : "Search by name, title, affiliation, or talk topic..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-emerald"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Track Filter */}
          <select
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
          >
            <option value="all">{isRtl ? "كافة المسارات" : "All Tracks"}</option>
            {TRACK_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {isRtl ? t.labelAr : t.labelEn}
              </option>
            ))}
          </select>

          {/* Keynote Filter */}
          <select
            value={filterKeynote}
            onChange={(e) => setFilterKeynote(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
          >
            <option value="all">{isRtl ? "جميع الفئات" : "All Roles"}</option>
            <option value="keynote">{isRtl ? "متحدث رئيسي فقط" : "Keynotes Only"}</option>
            <option value="invited">{isRtl ? "متحدث مدعو فقط" : "Invited Faculty Only"}</option>
          </select>
        </div>
      </div>

      {/* Speakers Directory Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-brand-emerald animate-spin mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">{isRtl ? "جاري تحميل بيانات المتحدثين..." : "Loading speakers..."}</p>
        </div>
      ) : filteredSpeakers.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-border rounded-2xl bg-card">
          <Mic className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-semibold text-foreground">
            {isRtl ? "لم يتم العثور على أي متحدث" : "No speakers found"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {searchQuery
              ? (isRtl ? "جرب تعديل كلمات البحث أو الفلاتر" : "Try adjusting your search criteria")
              : (isRtl ? "ابدأ بإضافة أول متحدث للمؤتمر" : "Start by adding the first speaker")}
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-brand-emerald text-white text-xs font-semibold hover:opacity-90 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isRtl ? "إضافة متحدث" : "Add Speaker"}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSpeakers.map((spk) => {
            const photo = spk.imageUrl || spk.photoUrl || "/speakers/default.jpg";
            return (
              <div
                key={spk.id}
                className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col justify-between hover:border-brand-emerald/40 transition-all shadow-sm group"
              >
                <div>
                  {/* Photo & Badge Header */}
                  <div className="relative h-48 w-full bg-muted overflow-hidden">
                    <Image
                      src={photo}
                      alt={spk.nameEn}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                    {/* Keynote Pill */}
                    <div className="absolute top-3 start-3">
                      {spk.isKeynote ? (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-brand-lime text-ink-void shadow-md">
                          {isRtl ? "متحدث رئيسي" : "Keynote"}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-slate-900/80 text-white border border-white/20 backdrop-blur-sm">
                          {isRtl ? "متحدث مدعو" : "Invited"}
                        </span>
                      )}
                    </div>

                    {/* Order Pill */}
                    <div className="absolute top-3 end-3 px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/60 text-white/80 border border-white/10 backdrop-blur-sm">
                      #{spk.order ?? 1}
                    </div>

                    {/* Name Overlay in Photo */}
                    <div className="absolute bottom-3 start-3 end-3 text-white">
                      <h3 className="font-bold text-base leading-tight drop-shadow-md">
                        {spk.nameEn}
                      </h3>
                      {spk.nameAr && (
                        <div className="text-xs text-white/80 font-arabic mt-0.5" dir="rtl">
                          {spk.nameAr}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 space-y-2.5">
                    <div>
                      <div className="text-xs font-semibold text-brand-emerald">
                        {isRtl ? spk.titleAr || spk.titleEn : spk.titleEn}
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Building className="w-3.5 h-3.5 shrink-0 text-muted-foreground/70" />
                        <span className="truncate">{isRtl ? spk.affiliationAr || spk.affiliationEn : spk.affiliationEn}</span>
                      </div>
                    </div>

                    {/* Talk Title */}
                    <div className="p-2.5 rounded-xl bg-muted/60 border border-border/60 text-xs">
                      <div className="flex items-start gap-1.5 text-foreground font-medium">
                        <Mic className="w-3.5 h-3.5 text-brand-lime shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {isRtl ? spk.talkTitleAr || spk.talkTitleEn : spk.talkTitleEn}
                        </span>
                      </div>
                    </div>

                    {/* Social/Email badges if present */}
                    {(spk.linkedinUrl || spk.orcidUrl || spk.email) && (
                      <div className="flex items-center gap-2 pt-1">
                        {spk.linkedinUrl && (
                          <a
                            href={spk.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded-md bg-muted text-muted-foreground hover:text-brand-emerald transition-colors"
                            title="LinkedIn"
                          >
                            <Linkedin className="w-3 h-3" />
                          </a>
                        )}
                        {spk.orcidUrl && (
                          <a
                            href={spk.orcidUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded-md bg-muted text-muted-foreground hover:text-brand-lime transition-colors"
                            title="ORCID"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {spk.email && (
                          <a
                            href={`mailto:${spk.email}`}
                            className="p-1 rounded-md bg-muted text-muted-foreground hover:text-brand-emerald transition-colors"
                            title={spk.email}
                          >
                            <Mail className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-4 pt-2 border-t border-border flex items-center justify-between gap-2 bg-muted/20">
                  <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {spk.trackId}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(spk)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-all"
                    >
                      <Edit2 className="w-3 h-3 text-brand-emerald" />
                      <span>{isRtl ? "تعديل" : "Edit"}</span>
                    </button>

                    <button
                      onClick={() => setDeleteTarget(spk)}
                      className="p-1.5 rounded-lg border border-border bg-card hover:bg-rose-500/10 hover:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs transition-all"
                      title={isRtl ? "حذف المتحدث" : "Delete Speaker"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Speaker Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="speaker-form-title"
            className="relative w-full max-w-3xl rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-emerald/10 text-brand-emerald">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="speaker-form-title" className="text-lg font-bold text-foreground">
                    {editingSpeakerId
                      ? isRtl
                        ? "تعديل بيانات المتحدث والخبير الأكاديمي"
                        : "Edit Conference Speaker Profile"
                      : isRtl
                      ? "إضافة متحدث وخبير جديد للمؤتمر"
                      : "Add New Conference Speaker"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRtl
                      ? "يتم نشر وتحديث البيانات فوراً على الموقع والصفحة الرئيسية"
                      : "Changes reflect immediately across the public conference site"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo Management Section */}
              <div className="p-4 rounded-xl border border-border bg-muted/30 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-brand-emerald" />
                  <span>{isRtl ? "صورة المتحدث الرسمية" : "Speaker Official Portrait"}</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  {/* Image Preview Box */}
                  <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-dashed border-border bg-muted shrink-0 flex items-center justify-center group shadow-sm">
                    {photoPreview ? (
                      <Image
                        src={photoPreview}
                        alt="Speaker Preview"
                        fill
                        className="object-cover object-center"
                      />
                    ) : (
                      <div className="text-center p-2 text-muted-foreground">
                        <Mic className="w-7 h-7 mx-auto mb-1 opacity-40" />
                        <span className="text-[10px] block">{isRtl ? "لا توجد صورة" : "No photo"}</span>
                      </div>
                    )}

                    {isUploadingPhoto && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                        <RefreshCw className="w-6 h-6 text-brand-lime animate-spin" />
                      </div>
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 space-y-2 w-full">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingPhoto}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-emerald hover:opacity-90 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isRtl ? "اختيار صورة من الجهاز..." : "Upload New Photo..."}</span>
                      </button>

                      {photoPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoPreview("");
                            setFormData((prev) => ({ ...prev, imageUrl: "", photoUrl: "" }));
                          }}
                          className="px-3 py-2 rounded-xl border border-border text-xs text-rose-500 hover:bg-rose-500/10 font-medium transition-all"
                        >
                          {isRtl ? "إزالة الصورة" : "Remove Photo"}
                        </button>
                      )}
                    </div>

                    <div className="text-[11px] text-muted-foreground">
                      {isRtl
                        ? "صيغ مقبولة: JPG, PNG, WebP (بحد أقصى 5 ميجابايت). ترفع إلى Firebase Storage فورياً."
                        : "Accepted formats: JPG, PNG, WebP (max 5MB). Directly uploaded to Firebase Storage."}
                    </div>

                    {/* Or URL input fallback */}
                    <div className="pt-2">
                      <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                        {isRtl ? "أو أدخل رابط صورة مباشر (Image URL):" : "Or enter direct Image URL:"}
                      </label>
                      <input
                        type="url"
                        placeholder="https://example.com/speaker.jpg"
                        value={formData.imageUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => ({ ...prev, imageUrl: val, photoUrl: val }));
                          if (val) setPhotoPreview(val);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                      />
                    </div>

                    {photoError && <div className="text-xs text-rose-500 font-semibold">{photoError}</div>}
                  </div>
                </div>
              </div>

              {/* Roles & Classification Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl border border-border bg-muted/20">
                {/* Keynote Checkbox */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isKeynoteCheck"
                    checked={formData.isKeynote}
                    onChange={(e) => setFormData((prev) => ({ ...prev, isKeynote: e.target.checked }))}
                    className="w-4 h-4 rounded text-brand-emerald focus:ring-brand-emerald border-border"
                  />
                  <label htmlFor="isKeynoteCheck" className="text-xs font-bold text-foreground cursor-pointer">
                    {isRtl ? "متحدث رئيسي (Keynote Speaker)" : "Mark as Keynote Speaker"}
                  </label>
                </div>

                {/* Track Selection */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "المسار العلمي:" : "Scientific Track:"}
                  </label>
                  <select
                    value={formData.trackId}
                    onChange={(e) => setFormData((prev) => ({ ...prev, trackId: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  >
                    {TRACK_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {isRtl ? t.labelAr : t.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Display Order */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "ترتيب الظهور:" : "Display Order (#):"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.order}
                    onChange={(e) => setFormData((prev) => ({ ...prev, order: Number(e.target.value) || 1 }))}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  />
                </div>
              </div>

              {/* Bilingual Details: 2 Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* English Column */}
                <div className="space-y-4 p-4 rounded-xl border border-border bg-card">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      English Details
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Full Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Prof. Dr. Harold Martin"
                      value={formData.nameEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nameEn: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Title / Role (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Chancellor Emeritus & Engineering Leader"
                      value={formData.titleEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, titleEn: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Affiliation / University (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. North Carolina A&T State University"
                      value={formData.affiliationEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, affiliationEn: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Talk Title / Abstract Headline (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Converging Engineering and Environmental Stewardship"
                      value={formData.talkTitleEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, talkTitleEn: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Biography & Scientific Highlights (English)
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Provide comprehensive research bio..."
                      value={formData.bioEn}
                      onChange={(e) => setFormData((prev) => ({ ...prev, bioEn: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald leading-relaxed"
                    />
                  </div>
                </div>

                {/* Arabic Column */}
                <div className="space-y-4 p-4 rounded-xl border border-border bg-card" dir="rtl">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      البيانات باللغة العربية
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      الاسم الكامل (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: أ.د. هارولد مارتن"
                      value={formData.nameAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nameAr: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      اللقب والمنصب العلمي (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: رئيس الجامعة الفخري وقائد الابتكار الهندسي"
                      value={formData.titleAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, titleAr: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      الجهة أو المؤسسة الأكاديمية (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: جامعة ولاية نورث كارولاينا الزراعية والتقنية"
                      value={formData.affiliationAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, affiliationAr: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      عنوان الكلمة أو الجلسة الرئيسية (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: تكامل الهندسة والريادة البيئية لأجل الاستدامة العالمية"
                      value={formData.talkTitleAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, talkTitleAr: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      النبذة والسيرة الذاتية (بالعربية)
                    </label>
                    <textarea
                      rows={4}
                      placeholder="نبذة مفصلة عن السيرة الذاتية والإنجازات العلمية..."
                      value={formData.bioAr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, bioAr: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald leading-relaxed font-arabic"
                    />
                  </div>
                </div>
              </div>

              {/* Social / Contact Links */}
              <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {isRtl ? "روابط التواصل الأكاديمي والمهني (اختياري)" : "Academic & Social Links (Optional)"}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-muted-foreground block mb-1">LinkedIn Profile</label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-muted-foreground block mb-1">ORCID Profile</label>
                    <input
                      type="url"
                      placeholder="https://orcid.org/0000-..."
                      value={formData.orcidUrl}
                      onChange={(e) => setFormData((prev) => ({ ...prev, orcidUrl: e.target.value }))}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-muted-foreground block mb-1">Academic Email</label>
                    <input
                      type="email"
                      placeholder="scholar@university.edu"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-all"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingPhoto}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-gradient text-ink-void text-xs font-bold shadow-md hover:opacity-95 transition-all disabled:opacity-50"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {editingSpeakerId
                      ? isRtl
                        ? "حفظ التعديلات ونشرها فوراً"
                        : "Save Changes & Broadcast Live"
                      : isRtl
                      ? "إضافة المتحدث ونشره فوراً"
                      : "Add Speaker & Broadcast Live"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-speaker-title"
            className="relative w-full max-w-md rounded-2xl border border-rose-500/30 bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 id="delete-speaker-title" className="text-base font-bold text-foreground">
                  {isRtl ? "تأكيد حذف المتحدث" : "Confirm Speaker Removal"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRtl ? "هذا الإجراء ينعكس فورياً على الموقع العام" : "This action immediately updates the public site"}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-muted/60 border border-border text-xs text-foreground space-y-1">
              <div>
                <span className="font-semibold">{isRtl ? "الاسم:" : "Name:"}</span>{" "}
                {deleteTarget.nameEn} {deleteTarget.nameAr && `(${deleteTarget.nameAr})`}
              </div>
              <div>
                <span className="font-semibold">{isRtl ? "الجهة:" : "Affiliation:"}</span>{" "}
                {deleteTarget.affiliationEn}
              </div>
            </div>

            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {isRtl
                ? "هل أنت متأكد من رغبتك في حذف هذا المتحدث؟ سيتم إزالته من قائمة المتحدثين والصفحة الرئيسية مباشرة."
                : "Are you sure you want to delete this speaker? They will be permanently removed from the public website and home page."}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-all"
              >
                {isRtl ? "إلغاء" : "Cancel"}
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isRtl ? "نعم، حذف المتحدث الآن" : "Yes, Delete Speaker"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}