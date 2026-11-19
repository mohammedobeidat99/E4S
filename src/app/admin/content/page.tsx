"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { homeBlocksService } from "@/services/firebase/homeBlocksService";
import { storageService } from "@/services/storageService";
import { HomeBlock, DEFAULT_HOME_BLOCKS } from "@/contracts/cms";
import {
  Layers,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Edit3,
  Check,
  RotateCcw,
  ExternalLink,
  Save,
  CheckCircle2,
  Sparkles,
  Upload,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Link as LinkIcon,
} from "lucide-react";

export default function AdminContentPage() {
  const { isRtl } = useI18n();
  const [blocks, setBlocks] = useState<HomeBlock[]>(DEFAULT_HOME_BLOCKS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<HomeBlock>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      const data = await homeBlocksService.getBlocks();
      setBlocks(data);
    }
    load();
  }, []);

  const showBanner = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner(null), 3500);
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;

    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(index, 1);
    newBlocks.splice(targetIndex, 0, moved);

    // Update order indices
    const updated = newBlocks.map((b, idx) => ({ ...b, order: idx + 1 }));
    setBlocks(updated);

    await homeBlocksService.reorderBlocks(updated.map((b) => b.id));
    showBanner(isRtl ? "تم تحديث ترتيب الأقسام فوراً وعكسه على الموقع!" : "Section order updated & live on site!");
  };

  const handleToggle = async (block: HomeBlock) => {
    const nextState = !block.isEnabled;
    const updated = blocks.map((b) =>
      b.id === block.id ? { ...b, isEnabled: nextState } : b
    );
    setBlocks(updated);
    await homeBlocksService.toggleBlock(block.id, nextState);
    showBanner(
      isRtl
        ? `تم ${nextState ? "تفعيل وإظهار" : "إخفاء"} قسم ${block.nameAr} فورياً على شاشة المستخدمين!`
        : `${block.nameEn} is now ${nextState ? "visible" : "hidden"} live for users!`
    );
  };

  const startEdit = (block: HomeBlock) => {
    setEditingId(block.id);
    setEditForm({ ...block });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(10);
    try {
      const result = await storageService.uploadFile(file, "cms_assets", {
        maxSizeMb: 15,
        allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
        onProgress: (p) => setUploadProgress(p),
      });

      setEditForm((prev) => ({
        ...prev,
        imageUrl: result.fileUrl,
      }));
      showBanner(isRtl ? "تم رفع الصورة بنجاح!" : "Image uploaded successfully to Firebase Storage!");
    } catch (err: any) {
      alert(err?.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = () => {
    setEditForm((prev) => ({
      ...prev,
      imageUrl: "",
    }));
  };

  const saveEdit = async () => {
    if (!editingId) return;
    setIsSaving(true);
    await homeBlocksService.updateBlock(editingId, editForm);
    const updated = blocks.map((b) =>
      b.id === editingId ? ({ ...b, ...editForm } as HomeBlock) : b
    );
    setBlocks(updated);
    setIsSaving(false);
    setEditingId(null);
    showBanner(
      isRtl
        ? "تم حفظ التعديلات وعكسها فوراً على شاشة المستخدمين!"
        : "Block content saved and updated live on the public site!"
    );
  };

  const handleReset = async () => {
    if (
      !confirm(
        isRtl
          ? "هل أنت متأكد من استعادة الترتيب الافتراضي للمحاور؟"
          : "Reset all home blocks to default configuration?"
      )
    ) {
      return;
    }
    await homeBlocksService.seedDefaultBlocks();
    setBlocks(DEFAULT_HOME_BLOCKS);
    showBanner(isRtl ? "تمت استعادة الأقسام الافتراضية!" : "Default blocks restored!");
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border/80 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1 text-xs font-semibold text-brand-lime">
            <Layers className="size-4" />
            <span>{isRtl ? "نظام إدارة المحتوى الديناميكي" : "DYNAMIC CMS ENGINE"}</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة أقسام وفقرات الصفحة الرئيسية" : "Home Page Sections & Block Engine"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "تحكم في ترتيب الأقسام، ونصوصها، وصورها، وإظهارها أو إخفائها مباشرة على شاشة المستخدم بدون تعديل كود."
              : "Reorder blocks, edit copy, upload images, and toggle visibility live for delegates without coding."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border/80 bg-card/60 hover:bg-card text-muted-foreground hover:text-foreground transition-all shadow-sm"
          >
            <RotateCcw className="size-3.5" />
            <span>{isRtl ? "استعادة الافتراضي" : "Reset Defaults"}</span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all"
          >
            <span>{isRtl ? "معاينة الموقع الحي" : "View Live Site"}</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      {/* Success Notification Banner */}
      {banner && (
        <div className="p-3.5 rounded-xl bg-brand-emerald/15 border border-brand-emerald/30 text-brand-lime text-xs font-semibold flex items-center gap-2 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="size-4 shrink-0 text-brand-lime" />
          <span>{banner}</span>
        </div>
      )}

      {/* Blocks Management List */}
      <div className="space-y-3">
        {blocks.map((block, index) => {
          const isEditing = editingId === block.id;

          return (
            <div
              key={block.id}
              className={`rounded-xl border transition-all duration-200 ${
                block.isEnabled
                  ? "bg-card/90 border-border/80 shadow-sm"
                  : "bg-muted/40 border-border/50 opacity-60"
              }`}
            >
              {/* Block Header Row */}
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* Order Badge */}
                  <span className="size-7 rounded-lg bg-muted flex items-center justify-center font-mono font-bold text-xs text-brand-lime border border-border/70">
                    {index + 1}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-foreground">
                        {isRtl ? block.nameAr : block.nameEn}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-muted border border-border/70 text-muted-foreground">
                        id: {block.id}
                      </span>
                      {block.imageUrl && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-lime/15 text-brand-lime border border-brand-lime/30">
                          <ImageIcon className="size-3" />
                          <span>Image</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isRtl ? block.headlineAr : block.headlineEn}
                    </p>
                  </div>
                </div>

                {/* Block Controls: Reorder, Visibility, Edit */}
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {/* Move Up */}
                  <button
                    disabled={index === 0}
                    onClick={() => handleMove(index, "up")}
                    className="p-1.5 rounded-lg border border-border/70 bg-card hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-all"
                    title={isRtl ? "نقل لأعلى" : "Move Up"}
                  >
                    <ArrowUp className="size-3.5" />
                  </button>

                  {/* Move Down */}
                  <button
                    disabled={index === blocks.length - 1}
                    onClick={() => handleMove(index, "down")}
                    className="p-1.5 rounded-lg border border-border/70 bg-card hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-all"
                    title={isRtl ? "نقل لأسفل" : "Move Down"}
                  >
                    <ArrowDown className="size-3.5" />
                  </button>

                  {/* Visibility Toggle */}
                  <button
                    onClick={() => handleToggle(block)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      block.isEnabled
                        ? "bg-brand-emerald/10 border-brand-emerald/30 text-brand-lime"
                        : "bg-muted border-border text-muted-foreground"
                    }`}
                  >
                    {block.isEnabled ? (
                      <>
                        <Eye className="size-3.5" />
                        <span>{isRtl ? "مُفعل" : "Visible"}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-3.5" />
                        <span>{isRtl ? "مخفي" : "Hidden"}</span>
                      </>
                    )}
                  </button>

                  {/* Edit Toggle */}
                  <button
                    onClick={() => (isEditing ? setEditingId(null) : startEdit(block))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border/80 bg-card hover:bg-muted text-foreground transition-all"
                  >
                    <Edit3 className="size-3.5 text-brand-lime" />
                    <span>{isEditing ? (isRtl ? "إلغاء" : "Cancel") : (isRtl ? "تعديل" : "Edit")}</span>
                  </button>
                </div>
              </div>

              {/* In-Line Editing Form Drawer */}
              {isEditing && (
                <div className="p-4 sm:p-5 border-t border-border/70 bg-muted/20 space-y-4 text-xs animate-in slide-in-from-top-2 duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Headline English */}
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Headline (English)
                      </label>
                      <input
                        type="text"
                        value={editForm.headlineEn || ""}
                        onChange={(e) => setEditForm({ ...editForm, headlineEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>

                    {/* Headline Arabic */}
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        العنوان الرئيسي (بالعربية)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={editForm.headlineAr || ""}
                        onChange={(e) => setEditForm({ ...editForm, headlineAr: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-arabic"
                      />
                    </div>

                    {/* Badge English */}
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Badge / Pill Label (English)
                      </label>
                      <input
                        type="text"
                        value={editForm.badgeEn || ""}
                        onChange={(e) => setEditForm({ ...editForm, badgeEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>

                    {/* Badge Arabic */}
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        شارة القسم (بالعربية)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={editForm.badgeAr || ""}
                        onChange={(e) => setEditForm({ ...editForm, badgeAr: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-arabic"
                      />
                    </div>

                    {/* Subtitle English */}
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Subtitle / Description (English)
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.subtitleEn || ""}
                        onChange={(e) => setEditForm({ ...editForm, subtitleEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>

                    {/* Subtitle Arabic */}
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        الوصف التفصيلي (بالعربية)
                      </label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={editForm.subtitleAr || ""}
                        onChange={(e) => setEditForm({ ...editForm, subtitleAr: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-arabic"
                      />
                    </div>

                    {/* CTA Button Text & URL */}
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Call to Action Button Text (English)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Submit Abstract"
                        value={editForm.ctaTextEn || ""}
                        onChange={(e) => setEditForm({ ...editForm, ctaTextEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        نص زر الإجراء (بالعربية)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        placeholder="مثال: تقديم ملخص بحثي"
                        value={editForm.ctaTextAr || ""}
                        onChange={(e) => setEditForm({ ...editForm, ctaTextAr: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-arabic"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        CTA Destination URL / الرابط
                      </label>
                      <div className="flex items-center gap-2">
                        <LinkIcon className="size-4 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="/call-for-papers or https://..."
                          value={editForm.ctaUrl || ""}
                          onChange={(e) => setEditForm({ ...editForm, ctaUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Image Upload & Management Box */}
                    <div className="md:col-span-2 p-4 rounded-xl border border-border/80 bg-card/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="size-4 text-brand-lime" />
                          <span className="font-bold text-foreground">
                            {isRtl ? "صورة أو خلفية القسم (Firebase Storage)" : "Section Image / Backdrop"}
                          </span>
                        </div>
                        {editForm.imageUrl && (
                          <button
                            type="button"
                            onClick={removeImage}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="size-3" />
                            <span>{isRtl ? "إزالة الصورة" : "Remove Image"}</span>
                          </button>
                        )}
                      </div>

                      {/* Image Preview */}
                      {editForm.imageUrl && (
                        <div className="relative h-40 w-full rounded-lg overflow-hidden border border-border bg-muted">
                          <Image
                            src={editForm.imageUrl}
                            alt="Section preview"
                            fill
                            className="object-cover object-center"
                          />
                        </div>
                      )}

                      {/* Upload Controls */}
                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-border/80 bg-card hover:bg-muted text-foreground transition-all shadow-sm"
                        >
                          {isUploading ? (
                            <Loader2 className="size-3.5 animate-spin text-brand-lime" />
                          ) : (
                            <Upload className="size-3.5 text-brand-lime" />
                          )}
                          <span>
                            {isUploading
                              ? isRtl
                                ? `جار الرفع (${uploadProgress || 0}%)...`
                                : `Uploading (${uploadProgress || 0}%)...`
                              : isRtl
                              ? "رفع صورة جديدة من الجهاز"
                              : "Upload Image from Computer"}
                          </span>
                        </button>

                        <div className="w-full sm:flex-1">
                          <input
                            type="text"
                            placeholder={isRtl ? "أو الصق رابط صورة مباشر (URL)" : "Or paste a direct image URL"}
                            value={editForm.imageUrl || ""}
                            onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-card border border-border/80 text-foreground focus:outline-none focus:border-brand-lime font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex justify-end gap-2 pt-3 border-t border-border/70">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-border/70 text-muted-foreground hover:bg-muted transition-colors"
                    >
                      {isRtl ? "إلغاء" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={saveEdit}
                      className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-lg text-xs font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm transition-all"
                    >
                      <Save className="size-3.5" />
                      <span>
                        {isSaving
                          ? isRtl
                            ? "جار الحفظ والمزامنة..."
                            : "Saving & Syncing..."
                          : isRtl
                          ? "حفظ التعديلات وعكسها حياً"
                          : "Save & Push Live"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
