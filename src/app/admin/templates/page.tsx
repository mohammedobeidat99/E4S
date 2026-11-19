"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { PaperTemplate, TemplateSectionSettings, CreateTemplateInput } from "@/types/template";
import {
  templateService,
  DEFAULT_SECTION_SETTINGS,
} from "@/services/templateService";
import {
  FileDown,
  Plus,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Download,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  FileText,
  FileCheck,
  Globe,
  Sliders,
} from "lucide-react";

interface TemplateFormData {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  formatBadge: string;
  fileUrl: string;
  fileName?: string;
  fileSizeBytes?: number;
  actionLabelEn: string;
  actionLabelAr: string;
  actionType: "download" | "link";
  checklistItemsEn: string[];
  checklistItemsAr: string[];
  order: number;
  isPublished: boolean;
}

const DEFAULT_FORM: TemplateFormData = {
  titleEn: "",
  titleAr: "",
  descriptionEn: "",
  descriptionAr: "",
  formatBadge: "DOCX",
  fileUrl: "",
  fileName: "",
  fileSizeBytes: 0,
  actionLabelEn: "Download Template",
  actionLabelAr: "تحميل القالب",
  actionType: "download",
  checklistItemsEn: [],
  checklistItemsAr: [],
  order: 1,
  isPublished: true,
};

const BADGE_OPTIONS = [
  { value: "DOCX", label: "Microsoft Word (DOCX)", color: "blue" },
  { value: "LATEX", label: "LaTeX Package (ZIP/TEX)", color: "emerald" },
  { value: "PDF", label: "PDF Guidelines (PDF)", color: "rose" },
  { value: "ZIP", label: "Archive Package (ZIP)", color: "purple" },
  { value: "CHECKLIST", label: "Pre-Submission Checklist", color: "lime" },
  { value: "GUIDE", label: "Editorial Instructions", color: "amber" },
];

export default function AdminTemplatesPage() {
  const { isRtl } = useI18n();
  const { user } = useAuth();
  const [templates, setTemplates] = useState<PaperTemplate[]>([]);
  const [sectionSettings, setSectionSettings] = useState<TemplateSectionSettings>(DEFAULT_SECTION_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<TemplateSectionSettings>(DEFAULT_SECTION_SETTINGS);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TemplateFormData>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<PaperTemplate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsubscribe = templateService.subscribe((tpls, sets) => {
      setTemplates(tpls);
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
      await templateService.updateSectionSettings(settingsForm);
      showToast(
        "success",
        isRtl
          ? "تم حفظ إعدادات قسم القوالب وتحديثها في الموقع بنجاح!"
          : "Templates section settings updated live!"
      );
    } catch (err: any) {
      console.error("Save settings error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حفظ الإعدادات" : "Failed to save settings."));
    } finally {
      setIsSavingSettings(false);
    }
  };

  const toggleSectionVisibility = async () => {
    const newVisibility = !settingsForm.isVisible;
    setSettingsForm((prev) => ({ ...prev, isVisible: newVisibility }));
    try {
      await templateService.updateSectionSettings({ isVisible: newVisibility });
      showToast(
        "success",
        newVisibility
          ? isRtl
            ? "تم تفعيل وإظهار قسم القوالب في صفحة دعوة الأوراق."
            : "Templates section is now VISIBLE on Call for Papers page."
          : isRtl
          ? "تم إخفاء قسم القوالب من صفحة دعوة الأوراق بنجاح."
          : "Templates section is now HIDDEN from Call for Papers page."
      );
    } catch (err: any) {
      console.error("Toggle visibility error:", err);
      showToast("error", isRtl ? "فشل تحديث حالة الظهور" : "Failed to update visibility.");
    }
  };

  const openAddModal = () => {
    setEditingTemplateId(null);
    setFormData({
      ...DEFAULT_FORM,
      order: templates.length + 1,
    });
    setUploadError("");
    setModalOpen(true);
  };

  const openEditModal = (tpl: PaperTemplate) => {
    setEditingTemplateId(tpl.id);
    setFormData({
      titleEn: tpl.titleEn || "",
      titleAr: tpl.titleAr || "",
      descriptionEn: tpl.descriptionEn || "",
      descriptionAr: tpl.descriptionAr || "",
      formatBadge: tpl.formatBadge || "DOCX",
      fileUrl: tpl.fileUrl || "",
      fileName: tpl.fileName || "",
      fileSizeBytes: tpl.fileSizeBytes || 0,
      actionLabelEn: tpl.actionLabelEn || "Download Template",
      actionLabelAr: tpl.actionLabelAr || "تحميل القالب",
      actionType: tpl.actionType || "download",
      checklistItemsEn: tpl.checklistItemsEn ? [...tpl.checklistItemsEn] : [],
      checklistItemsAr: tpl.checklistItemsAr ? [...tpl.checklistItemsAr] : [],
      order: tpl.order ?? 1,
      isPublished: tpl.isPublished ?? true,
    });
    setUploadError("");
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setUploadError(isRtl ? "حجم الملف يتجاوز الحد الأقصى (25 ميجابايت)" : "File size exceeds 25MB limit.");
      return;
    }

    setIsUploadingFile(true);
    setUploadError("");

    try {
      const res = await templateService.uploadTemplateFile(file);
      setFormData((prev) => ({
        ...prev,
        fileUrl: res.fileUrl,
        fileName: res.fileName,
        fileSizeBytes: res.fileSize,
      }));
      showToast(
        "success",
        isRtl ? `تم رفع الملف (${res.fileName}) بنجاح إلى Firebase Storage!` : `Uploaded ${res.fileName} successfully!`
      );
    } catch (err: any) {
      console.error("File upload error:", err);
      setUploadError(err?.message || (isRtl ? "فشل رفع الملف" : "Failed to upload file."));
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.titleEn.trim()) {
      showToast("error", isRtl ? "يرجى إدخال اسم القالب باللغة الإنجليزية" : "Please enter English template title.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateTemplateInput = {
        titleEn: formData.titleEn.trim(),
        titleAr: formData.titleAr.trim() || formData.titleEn.trim(),
        descriptionEn: formData.descriptionEn.trim(),
        descriptionAr: formData.descriptionAr.trim() || formData.descriptionEn.trim(),
        formatBadge: formData.formatBadge.trim().toUpperCase(),
        fileUrl: formData.fileUrl.trim(),
        actionLabelEn: formData.actionLabelEn.trim() || "Download Template",
        actionLabelAr: formData.actionLabelAr.trim() || "تحميل القالب",
        actionType: formData.actionType,
        order: Number(formData.order) || 1,
        isPublished: formData.isPublished,
      };

      if (formData.fileName?.trim()) payload.fileName = formData.fileName.trim();
      if (formData.fileSizeBytes) payload.fileSizeBytes = formData.fileSizeBytes;
      if (formData.checklistItemsEn && formData.checklistItemsEn.length > 0) {
        payload.checklistItemsEn = formData.checklistItemsEn.filter((i) => i.trim().length > 0);
      }
      if (formData.checklistItemsAr && formData.checklistItemsAr.length > 0) {
        payload.checklistItemsAr = formData.checklistItemsAr.filter((i) => i.trim().length > 0);
      }

      if (editingTemplateId) {
        await templateService.updateTemplate(editingTemplateId, payload);
        showToast("success", isRtl ? "تم تحديث القالب بنجاح!" : "Template updated successfully!");
      } else {
        await templateService.createTemplate(payload);
        showToast("success", isRtl ? "تم إضافة القالب الجديد بنجاح!" : "New template added successfully!");
      }

      setModalOpen(false);
    } catch (err: any) {
      console.error("Submit template error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حفظ القالب" : "Failed to save template."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await templateService.deleteTemplate(deleteTarget.id);
      showToast(
        "success",
        isRtl
          ? `تم حذف القالب (${deleteTarget.titleAr || deleteTarget.titleEn}) بنجاح!`
          : `Template ${deleteTarget.titleEn} deleted successfully!`
      );
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Delete template error:", err);
      showToast("error", err?.message || (isRtl ? "فشل حذف القالب" : "Failed to delete template."));
    } finally {
      setIsDeleting(false);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes <= 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-semibold mb-2">
            <FileDown className="w-3.5 h-3.5" />
            <span>{isRtl ? "إدارة قوالب الأبحاث والإرشادات" : "Paper Templates & Author Guides"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isRtl ? "قوالب وإرشادات تنسيق الأوراق العلمية" : "Manuscript Templates & Guidelines Desk"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {isRtl
              ? "رفع وتحديث قوالب الأوراق (Word / LaTeX / PDF)، تعديل نصوص الإرشادات وشروط التقديم، أو إخفاء وحذف أي قالب من صفحة دعوة الأوراق البحثية فورياً."
              : "Upload and manage downloadable manuscript templates (Word, LaTeX, PDF), edit author guidelines, or toggle section visibility with real-time site sync."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/call-for-papers#templates"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold shadow-sm transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-brand-emerald" />
            <span>{isRtl ? "معاينة صفحة القوالب" : "View on Public Site"}</span>
          </a>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-gradient text-ink-void font-bold text-xs shadow-md hover:opacity-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{isRtl ? "إضافة قالب جديد" : "Add New Template"}</span>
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
                {isRtl ? "التحكم في ظهور ونصوص قسم القوالب بالموقع" : "Call for Papers Section Controls"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isRtl
                  ? "يمكنك إخفاء القسم بالكامل من الموقع العام بنقرة واحدة، أو تعديل نصوص العنوان والإرشادات."
                  : "Toggle entire section visibility on the live site or modify the guidelines copy."}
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
            <div className="space-y-3 p-3.5 rounded-xl border border-border bg-muted/20">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>English Section Copy</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Section Title</label>
                <input
                  type="text"
                  value={settingsForm.sectionTitleEn}
                  onChange={(e) => setSettingsForm({ ...settingsForm, sectionTitleEn: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Author Guidelines Copy</label>
                <textarea
                  rows={3}
                  value={settingsForm.guidelinesEn}
                  onChange={(e) => setSettingsForm({ ...settingsForm, guidelinesEn: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald leading-relaxed"
                />
              </div>
            </div>

            {/* Arabic Headings */}
            <div className="space-y-3 p-3.5 rounded-xl border border-border bg-muted/20" dir="rtl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>النصوص باللغة العربية</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">عنوان القسم</label>
                <input
                  type="text"
                  value={settingsForm.sectionTitleAr}
                  onChange={(e) => setSettingsForm({ ...settingsForm, sectionTitleAr: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">إرشادات التنسيق والصفحات</label>
                <textarea
                  rows={3}
                  value={settingsForm.guidelinesAr}
                  onChange={(e) => setSettingsForm({ ...settingsForm, guidelinesAr: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald leading-relaxed font-arabic"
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
              <span>{isRtl ? "حفظ نصوص القسم" : "Save Section Settings"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Templates Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-emerald" />
            <span>{isRtl ? "بطاقات القوالب المعتمدة" : "Active Template Packages"}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-mono text-muted-foreground">
              {templates.length}
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 text-brand-emerald animate-spin mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">{isRtl ? "جاري تحميل القوالب..." : "Loading templates..."}</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-border rounded-2xl bg-card">
            <FileDown className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-semibold text-foreground">
              {isRtl ? "لا توجد قوالب مدرجة حالياً" : "No templates configured"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {isRtl ? "ابدأ بإضافة أول قالب أوراق للمؤتمر." : "Add the first manuscript template package."}
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-brand-emerald text-white text-xs font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? "إضافة قالب" : "Add Template"}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {templates.map((tpl) => {
              const badgeColor =
                tpl.formatBadge.toUpperCase() === "DOCX"
                  ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                  : tpl.formatBadge.toUpperCase() === "LATEX"
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                  : tpl.formatBadge.toUpperCase() === "PDF"
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                  : "bg-brand-lime/10 text-brand-lime border-brand-lime/30";

              return (
                <div
                  key={tpl.id}
                  className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between hover:border-brand-emerald/40 transition-all shadow-sm group"
                >
                  <div className="space-y-3">
                    {/* Top Row: Badge, Order, Status */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${badgeColor}`}>
                        {tpl.formatBadge}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                          #{tpl.order}
                        </span>

                        {tpl.isPublished ? (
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

                    {/* Titles */}
                    <div>
                      <h3 className="font-bold text-base text-foreground leading-snug">
                        {tpl.titleEn}
                      </h3>
                      {tpl.titleAr && (
                        <div className="text-xs text-muted-foreground font-arabic mt-0.5" dir="rtl">
                          {tpl.titleAr}
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {isRtl ? tpl.descriptionAr || tpl.descriptionEn : tpl.descriptionEn}
                    </p>

                    {/* File / URL metadata */}
                    <div className="p-2.5 rounded-xl bg-muted/60 border border-border/60 text-[11px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{isRtl ? "النوع:" : "Action:"}</span>
                        <span className="font-semibold uppercase">{tpl.actionType}</span>
                      </div>
                      {tpl.fileName && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground truncate max-w-[140px]">{tpl.fileName}</span>
                          {tpl.fileSizeBytes && (
                            <span className="font-mono text-muted-foreground">{formatFileSize(tpl.fileSizeBytes)}</span>
                          )}
                        </div>
                      )}
                      {tpl.fileUrl && (
                        <div className="truncate text-muted-foreground/80 font-mono text-[10px]">
                          {tpl.fileUrl}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {tpl.actionType === "download" && tpl.fileUrl ? (
                        <a
                          href={tpl.fileUrl}
                          download={tpl.fileName || "template"}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg border border-border hover:bg-muted text-xs text-brand-emerald"
                          title={isRtl ? "تجربة التحميل" : "Test Download"}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          href={tpl.fileUrl || "/register"}
                          target="_blank"
                          className="p-1.5 rounded-lg border border-border hover:bg-muted text-xs text-brand-lime"
                          title={isRtl ? "فتح الرابط" : "Open Link"}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(tpl)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-all"
                      >
                        <Edit2 className="w-3 h-3 text-brand-emerald" />
                        <span>{isRtl ? "تعديل" : "Edit"}</span>
                      </button>

                      <button
                        onClick={() => setDeleteTarget(tpl)}
                        className="p-1.5 rounded-lg border border-border bg-card hover:bg-rose-500/10 hover:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs transition-all"
                        title={isRtl ? "حذف القالب" : "Delete Template"}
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
      </div>

      {/* Add / Edit Template Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-modal-title"
            className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <FileDown className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="template-modal-title" className="text-lg font-bold text-foreground">
                    {editingTemplateId
                      ? isRtl
                        ? "تعديل بيانات القالب البحثي"
                        : "Edit Manuscript Template"
                      : isRtl
                      ? "إضافة قالب أوراق بحثية جديد"
                      : "Add New Manuscript Template"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRtl
                      ? "يتم رفع الملفات مباشرة إلى التخزين السحابي ونشرها فورياً"
                      : "Files upload directly to Firebase Storage and broadcast instantly"}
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

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* File Upload Box */}
              <div className="p-4 rounded-xl border border-border bg-muted/30 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-brand-emerald" />
                  <span>{isRtl ? "ملف القالب الرسمي (Upload File)" : "Template File Upload"}</span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.doc,.zip,.pdf,.tex,.cls"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingFile}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-emerald hover:opacity-90 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                  >
                    {isUploadingFile ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isUploadingFile
                        ? isRtl
                          ? "جاري الرفع إلى Firebase..."
                          : "Uploading to Firebase..."
                        : isRtl
                        ? "اختيار ملف من الجهاز..."
                        : "Upload Template File..."}
                    </span>
                  </button>

                  {formData.fileName && (
                    <div className="text-xs font-mono text-foreground flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{formData.fileName}</span>
                      {formData.fileSizeBytes ? (
                        <span className="text-muted-foreground">({formatFileSize(formData.fileSizeBytes)})</span>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-muted-foreground">
                  {isRtl
                    ? "الصيغ المدعومة: .docx, .zip, .pdf, .tex (بحد أقصى 25 ميجابايت). ترفع مباشرة إلى Firebase Storage."
                    : "Supported formats: .docx, .zip, .pdf, .tex (up to 25MB). Uploaded directly to Firebase Storage."}
                </div>

                {/* Direct Link or Fallback URL */}
                <div className="pt-2">
                  <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                    {isRtl ? "أو رابط مباشر / صفحة خارجية (Direct URL or Link):" : "Or Direct Download / Overleaf URL:"}
                  </label>
                  <input
                    type="text"
                    placeholder="https://... or /templates/file.docx"
                    value={formData.fileUrl}
                    onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  />
                </div>

                {uploadError && <div className="text-xs text-rose-500 font-semibold">{uploadError}</div>}
              </div>

              {/* Classification & Actions Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl border border-border bg-muted/20">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "شعار الصيغة (Badge):" : "Format Badge:"}
                  </label>
                  <select
                    value={formData.formatBadge}
                    onChange={(e) => setFormData({ ...formData, formatBadge: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  >
                    {BADGE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    {isRtl ? "نوع الزر:" : "Action Type:"}
                  </label>
                  <select
                    value={formData.actionType}
                    onChange={(e) => setFormData({ ...formData, actionType: e.target.value as "download" | "link" })}
                    className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                  >
                    <option value="download">{isRtl ? "تحميل ملف (Download File)" : "Download File"}</option>
                    <option value="link">{isRtl ? "رابط صفحة / CTA Link" : "Page Link / CTA"}</option>
                  </select>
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
                      Template Title (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Microsoft Word Template"
                      value={formData.titleEn}
                      onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Description / File Specs (English)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. E4S_2027_Standard_Template.docx (A4 Format, 2-column)"
                      value={formData.descriptionEn}
                      onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      Button Label (English)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Download Word (.docx)"
                      value={formData.actionLabelEn}
                      onChange={(e) => setFormData({ ...formData, actionLabelEn: e.target.value })}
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
                      اسم القالب (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: قالب مايكروسوفت وورد الرسمي"
                      value={formData.titleAr}
                      onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      الوصف والمواصفات (بالعربية)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="مثال: قالب E4S 2027 القياسي (تنسيق A4، عمودين، متوافق مع IEEE)"
                      value={formData.descriptionAr}
                      onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-1">
                      نص زر التحميل (بالعربية)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: تحميل قالب Word"
                      value={formData.actionLabelAr}
                      onChange={(e) => setFormData({ ...formData, actionLabelAr: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-brand-emerald font-arabic"
                    />
                  </div>
                </div>
              </div>

              {/* Published Checkbox */}
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20">
                <input
                  type="checkbox"
                  id="isPublishedCheck"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-emerald focus:ring-brand-emerald border-border"
                />
                <label htmlFor="isPublishedCheck" className="text-xs font-bold text-foreground cursor-pointer">
                  {isRtl ? "نشر القالب وإظهاره فوراً في صفحة دعوة الأوراق" : "Publish template live on Call for Papers page"}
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
                  disabled={isSubmitting || isUploadingFile}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-gradient text-ink-void text-xs font-bold shadow-md hover:opacity-95 transition-all disabled:opacity-50"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {editingTemplateId
                      ? isRtl
                        ? "حفظ التعديلات ونشرها فوراً"
                        : "Save Changes & Broadcast Live"
                      : isRtl
                      ? "إضافة القالب ونشره فوراً"
                      : "Add Template & Broadcast Live"}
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
            aria-labelledby="delete-template-title"
            className="relative w-full max-w-md rounded-2xl border border-rose-500/30 bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 id="delete-template-title" className="text-base font-bold text-foreground">
                  {isRtl ? "تأكيد حذف القالب" : "Confirm Template Removal"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRtl ? "هذا الإجراء يزيل القالب فورياً من الموقع" : "This action removes the template from the live site"}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-muted/60 border border-border text-xs text-foreground">
              <span className="font-semibold">{isRtl ? "القالب:" : "Template:"}</span>{" "}
              {deleteTarget.titleEn} {deleteTarget.titleAr && `(${deleteTarget.titleAr})`}
            </div>

            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {isRtl
                ? "هل أنت متأكد من رغبتك في حذف هذا القالب؟ لن يتمكن الباحثون من تحميله بعد الآن."
                : "Are you sure you want to delete this template? Authors will no longer be able to download it."}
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
                <span>{isRtl ? "نعم، حذف القالب" : "Yes, Delete Template"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
