"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { PartnerHotel, HotelSectionSettings, CreateHotelInput } from "@/types/hotel";
import {
  hotelService,
  DEFAULT_HOTEL_SETTINGS,
} from "@/services/hotelService";
import {
  Hotel,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Sliders,
  MapPin,
  Tag,
  Star,
} from "lucide-react";

interface HotelFormData {
  nameEn: string;
  nameAr: string;
  starsEn: string;
  starsAr: string;
  distanceEn: string;
  distanceAr: string;
  rateEn: string;
  rateAr: string;
  promoCode: string;
  bookingUrl: string;
  order: number;
  isPublished: boolean;
}

const DEFAULT_FORM: HotelFormData = {
  nameEn: "",
  nameAr: "",
  starsEn: "4-Star Hotel",
  starsAr: "فندق 4 نجوم",
  distanceEn: "5 mins to venue",
  distanceAr: "5 دقائق عن موقع المؤتمر",
  rateEn: "Special Delegate Rate: $150 / night",
  rateAr: "سعر تفضيلي للمشاركين: 150$ / الليلة",
  promoCode: "E4S2027",
  bookingUrl: "",
  order: 1,
  isPublished: true,
};

export default function AdminHotelsPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [hotels, setHotels] = useState<PartnerHotel[]>([]);
  const [sectionSettings, setSectionSettings] = useState<HotelSectionSettings>(DEFAULT_HOTEL_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<HotelSectionSettings>(DEFAULT_HOTEL_SETTINGS);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [formData, setFormData] = useState<HotelFormData>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<PartnerHotel | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const unsubscribe = hotelService.subscribe((htls, sets) => {
      setHotels(htls);
      setSectionSettings(sets);
      setSettingsForm(sets);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Keyboard navigation: Escape closes open modal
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

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSavingSettings(true);
    try {
      await hotelService.updateSectionSettings(settingsForm);
      showToast(
        "success",
        isRtl
          ? "تم حفظ وتحديث إعدادات قسم الفنادق بنجاح!"
          : "Hotel section settings updated live!"
      );
    } catch (err: any) {
      console.error("Save hotel settings error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حفظ الإعدادات" : "Failed to save settings."));
    } finally {
      setIsSavingSettings(false);
    }
  };

  const toggleSectionVisibility = async () => {
    const newVisibility = !settingsForm.isVisible;
    setSettingsForm((prev) => ({ ...prev, isVisible: newVisibility }));
    try {
      await hotelService.updateSectionSettings({ isVisible: newVisibility });
      showToast(
        "success",
        newVisibility
          ? isRtl
            ? "تم تفعيل وإظهار قسم الفنادق الشريكة في صفحة المكان."
            : "Partner hotels section is now VISIBLE on Venue page."
          : isRtl
          ? "تم إخفاء قسم الفنادق الشريكة من صفحة المكان بنجاح."
          : "Partner hotels section is now HIDDEN from Venue page."
      );
    } catch (err: any) {
      console.error("Toggle visibility error:", err);
      showToast("error", isRtl ? "فشل تحديث حالة الظهور" : "Failed to update visibility.");
    }
  };

  const openAddModal = () => {
    setEditingHotelId(null);
    setFormData({
      ...DEFAULT_FORM,
      order: hotels.length + 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (h: PartnerHotel) => {
    setEditingHotelId(h.id);
    setFormData({
      nameEn: h.nameEn || "",
      nameAr: h.nameAr || "",
      starsEn: h.starsEn || "",
      starsAr: h.starsAr || "",
      distanceEn: h.distanceEn || "",
      distanceAr: h.distanceAr || "",
      rateEn: h.rateEn || "",
      rateAr: h.rateAr || "",
      promoCode: h.promoCode || "E4S2027",
      bookingUrl: h.bookingUrl || "",
      order: h.order ?? 1,
      isPublished: h.isPublished ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nameEn.trim()) {
      showToast("error", isRtl ? "يرجى إدخال اسم الفندق بالإنجليزية" : "Please enter English hotel name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateHotelInput = {
        nameEn: formData.nameEn.trim(),
        nameAr: formData.nameAr.trim() || formData.nameEn.trim(),
        starsEn: formData.starsEn.trim(),
        starsAr: formData.starsAr.trim() || formData.starsEn.trim(),
        distanceEn: formData.distanceEn.trim(),
        distanceAr: formData.distanceAr.trim() || formData.distanceEn.trim(),
        rateEn: formData.rateEn.trim(),
        rateAr: formData.rateAr.trim() || formData.rateEn.trim(),
        promoCode: formData.promoCode.trim() || "E4S2027",
        order: Number(formData.order) || 1,
        isPublished: formData.isPublished,
      };

      if (formData.bookingUrl?.trim()) payload.bookingUrl = formData.bookingUrl.trim();

      if (editingHotelId) {
        await hotelService.updateHotel(editingHotelId, payload);
        showToast("success", isRtl ? "تم تحديث بيانات الفندق بنجاح!" : "Hotel updated successfully!");
      } else {
        await hotelService.createHotel(payload);
        showToast("success", isRtl ? "تم إضافة الفندق الشريك بنجاح!" : "New partner hotel added successfully!");
      }

      setModalOpen(false);
    } catch (err: any) {
      console.error("Submit hotel error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حفظ بيانات الفندق" : "Failed to save hotel."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await hotelService.deleteHotel(deleteTarget.id);
      showToast(
        "success",
        isRtl
          ? `تم حذف الفندق (${deleteTarget.nameAr || deleteTarget.nameEn}) بنجاح!`
          : `Hotel ${deleteTarget.nameEn} deleted successfully!`
      );
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Delete hotel error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حذف الفندق" : "Failed to delete hotel."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback Banner */}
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
            <Hotel className="w-3.5 h-3.5" />
            <span>{isRtl ? "إدارة الإقامة والضيافة" : "Hospitality & Accommodation"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isRtl ? "الفنادق الشريكة وأسعار الإقامة المخفضة" : "Partner Accommodation & Delegate Rates"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {isRtl
              ? "إضافة وتعديل وحذف الفنادق المعتمدة للمشاركين، وتحديد أسعار الإقامة ورموز الخصم ومسافات القرب من حرم الجامعة ومزامنتها فورياً مع صفحة المكان."
              : "Manage partner hotel listings, negotiated delegate discounts, promo codes, and proximity info with instant live sync on the Venue page."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/venue"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold shadow-sm transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-brand-emerald" />
            <span>{isRtl ? "معاينة صفحة المكان" : "View Venue Page"}</span>
          </a>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-gradient text-ink-void font-bold text-xs shadow-md hover:opacity-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{isRtl ? "إضافة فندق شريك" : "Add Partner Hotel"}</span>
          </button>
        </div>
      </div>

      {/* Section Global Settings Desk (Control Visibility & Headings) */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                {isRtl ? "التحكم في ظهور ونصوص قسم الفنادق بالموقع" : "Venue Page Hotel Section Controls"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isRtl
                  ? "يمكنك إخفاء قسم الفنادق بالكامل من الموقع العام بنقرة واحدة، أو تعديل عنوان القسم."
                  : "Toggle entire partner accommodation section on the live site or modify its title."}
              </p>
            </div>
          </div>

          {/* Visibility Toggle Button */}
          <button
            type="button"
            onClick={toggleSectionVisibility}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all shadow-xs ${
              settingsForm.isVisible
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20"
            }`}
          >
            {settingsForm.isVisible ? (
              <>
                <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{isRtl ? "القسم معروض حالياً (انقر للإخفاء)" : "Section is VISIBLE (Click to Hide)"}</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>{isRtl ? "القسم مخفي حالياً (انقر للإظهار)" : "Section is HIDDEN (Click to Show)"}</span>
              </>
            )}
          </button>
        </div>

        {/* Section Headings Form */}
        <form onSubmit={handleSaveSettings} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Headings */}
            <div className="space-y-2 p-3.5 rounded-xl border border-border bg-muted/20">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>English Section Title</span>
              </div>

              <div>
                <input
                  type="text"
                  value={settingsForm.sectionTitleEn}
                  onChange={(e) => setSettingsForm({ ...settingsForm, sectionTitleEn: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                />
              </div>
            </div>

            {/* Arabic Headings */}
            <div className="space-y-2 p-3.5 rounded-xl border border-border bg-muted/20" dir="rtl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>عنوان القسم باللغة العربية</span>
              </div>

              <div>
                <input
                  type="text"
                  value={settingsForm.sectionTitleAr}
                  onChange={(e) => setSettingsForm({ ...settingsForm, sectionTitleAr: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSavingSettings}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-emerald hover:opacity-90 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {isSavingSettings ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{isRtl ? "حفظ عنوان القسم" : "Save Section Title"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Hotel Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Hotel className="w-4 h-4 text-brand-lime" />
            <span>{isRtl ? "الفنادق المعتمدة" : "Active Partner Hotels"}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-mono text-muted-foreground">
              {hotels.length}
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 text-brand-emerald animate-spin mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">{isRtl ? "جاري تحميل بيانات الفنادق..." : "Loading hotels..."}</p>
          </div>
        ) : hotels.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-border rounded-2xl bg-card">
            <Hotel className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-semibold text-foreground">
              {isRtl ? "لا توجد فنادق شريكة مدرجة" : "No partner hotels configured"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {isRtl ? "ابدأ بإضافة أول فندق شريك للمؤتمر." : "Add the first partner accommodation listing."}
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-brand-emerald text-white text-xs font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? "إضافة فندق" : "Add Hotel"}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hotels.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between hover:border-brand-emerald/40 transition-all shadow-sm group"
              >
                <div className="space-y-3">
                  {/* Top Row: Stars Badge & Status */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-brand-lime">
                      {isRtl ? h.starsAr || h.starsEn : h.starsEn}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        #{h.order}
                      </span>

                      {h.isPublished ? (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {isRtl ? "منشور" : "Published"}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          {isRtl ? "مسودة" : "Draft"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Hotel Name */}
                  <div>
                    <h3 className="font-bold text-base text-foreground leading-snug">
                      {h.nameEn}
                    </h3>
                    {h.nameAr && (
                      <div className="text-xs text-muted-foreground font-arabic mt-0.5" dir="rtl">
                        {h.nameAr}
                      </div>
                    )}
                  </div>

                  {/* Distance */}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-muted-foreground/70 shrink-0" />
                    <span>{isRtl ? h.distanceAr || h.distanceEn : h.distanceEn}</span>
                  </p>

                  {/* Rate Box */}
                  <div className="p-3 rounded-xl bg-muted/60 border border-border/60 text-xs font-semibold text-brand-emerald">
                    {isRtl ? h.rateAr || h.rateEn : h.rateEn}
                  </div>

                  {/* Promo code */}
                  <div className="p-2 rounded-lg bg-card border border-border text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                    <Tag className="size-3 text-brand-lime shrink-0" />
                    <span>
                      {isRtl ? `رمز الخصم: ${h.promoCode} عند الحجز` : `Promo code: ${h.promoCode} at booking`}
                    </span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2">
                  <div>
                    {h.bookingUrl ? (
                      <a
                        href={h.bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-emerald hover:underline inline-flex items-center gap-1"
                      >
                        <span>{isRtl ? "رابط الحجز" : "Booking Link"}</span>
                        <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        {isRtl ? "حجز مباشر" : "Direct booking"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(h)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-all"
                    >
                      <Edit2 className="w-3 h-3 text-brand-emerald" />
                      <span>{isRtl ? "تعديل" : "Edit"}</span>
                    </button>

                    <button
                      onClick={() => setDeleteTarget(h)}
                      className="p-1.5 rounded-lg border border-border bg-card hover:bg-rose-500/10 hover:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs transition-all"
                      title={isRtl ? "حذف الفندق" : "Delete Hotel"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Hotel Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hotel-modal-title"
            className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Hotel className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="hotel-modal-title" className="text-lg font-bold text-foreground">
                    {editingHotelId
                      ? isRtl
                        ? "تعديل بيانات الفندق الشريك"
                        : "Edit Partner Hotel Listing"
                      : isRtl
                      ? "إضافة فندق شريك جديد"
                      : "Add New Partner Hotel"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRtl
                      ? "يتم تحديث الفنادق فورياً على صفحة المكان وموقع المؤتمر"
                      : "Updates reflect immediately on the Venue page"}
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

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hotel Classification & Order Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-border bg-muted/20">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "رمز الخصم (Promo Code):" : "Promo Code:"}
                  </label>
                  <input
                    type="text"
                    value={formData.promoCode}
                    onChange={(e) => setFormData({ ...formData, promoCode: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "رابط الحجز (Booking URL):" : "Booking Link (Optional):"}
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.bookingUrl}
                    onChange={(e) => setFormData({ ...formData, bookingUrl: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "ترتيب الظهور:" : "Display Order (#):"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  />
                </div>
              </div>

              {/* Bilingual Details: 2 Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* English Details */}
                <div className="space-y-3 p-4 rounded-xl border border-border bg-card">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      English Details
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Hotel Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Proximity Hotel (LEED Platinum Sustainable)"
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Stars / Category (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 4-Star Eco-Pioneer"
                      value={formData.starsEn}
                      onChange={(e) => setFormData({ ...formData, starsEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Distance to Venue (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 8 mins from venue"
                      value={formData.distanceEn}
                      onChange={(e) => setFormData({ ...formData, distanceEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Delegate Rate (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Special Delegate Rate: $175 / night"
                      value={formData.rateEn}
                      onChange={(e) => setFormData({ ...formData, rateEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>
                </div>

                {/* Arabic Details */}
                <div className="space-y-3 p-4 rounded-xl border border-border bg-card" dir="rtl">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      البيانات باللغة العربية
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      اسم الفندق (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: فندق بروكسيميتي (مستدام بمعيار LEED البلاتيني)"
                      value={formData.nameAr}
                      onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      التصنيف والنجوم (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: 4 نجوم - رائد بيئي مستدام"
                      value={formData.starsAr}
                      onChange={(e) => setFormData({ ...formData, starsAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      المسافة عن الحرم / المؤتمر (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: 8 دقائق عن موقع المؤتمر"
                      value={formData.distanceAr}
                      onChange={(e) => setFormData({ ...formData, distanceAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      السعر التفضيلي للمشاركين (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: سعر تفضيلي للمشاركين: 175$ / الليلة"
                      value={formData.rateAr}
                      onChange={(e) => setFormData({ ...formData, rateAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>
                </div>
              </div>

              {/* Published Checkbox */}
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20">
                <input
                  type="checkbox"
                  id="hotelPublishedCheck"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-emerald focus:ring-brand-emerald border-border"
                />
                <label htmlFor="hotelPublishedCheck" className="text-xs font-bold text-foreground cursor-pointer">
                  {isRtl ? "نشر الفندق وإظهاره فوراً في صفحة المكان" : "Publish hotel live on Venue page"}
                </label>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-all"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-gradient text-ink-void text-xs font-bold shadow-md hover:opacity-95 transition-all disabled:opacity-50"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {editingHotelId
                      ? isRtl
                        ? "حفظ التعديلات ونشرها فوراً"
                        : "Save Changes & Broadcast Live"
                      : isRtl
                      ? "إضافة الفندق ونشره فوراً"
                      : "Add Hotel & Broadcast Live"}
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
            aria-labelledby="delete-hotel-title"
            className="relative w-full max-w-md rounded-2xl border border-rose-500/30 bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 id="delete-hotel-title" className="text-base font-bold text-foreground">
                  {isRtl ? "تأكيد حذف الفندق" : "Confirm Hotel Removal"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRtl ? "هذا الإجراء يزيل الفندق فورياً من صفحة المكان" : "This action removes the hotel from the live site"}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-muted/60 border border-border text-xs text-foreground">
              <span className="font-semibold">{isRtl ? "الفندق:" : "Hotel:"}</span>{" "}
              {deleteTarget.nameEn} {deleteTarget.nameAr && `(${deleteTarget.nameAr})`}
            </div>

            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {isRtl
                ? "هل أنت متأكد من رغبتك في حذف هذا الفندق؟ لن يتمكن المشاركون من رؤيته أو استخدام رمز الخصم."
                : "Are you sure you want to delete this partner hotel? Delegates will no longer see it or its promo discount."}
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
                <span>{isRtl ? "نعم، حذف الفندق" : "Yes, Delete Hotel"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
