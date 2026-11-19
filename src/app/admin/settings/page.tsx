"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { settingsService } from "@/services/settingsService";
import { homeBlocksService } from "@/services/firebase/homeBlocksService";
import { ConferenceSettings } from "@/types/settings";
import {
  Settings,
  Save,
  CheckCircle2,
  Calendar,
  Building,
  Mail,
  ShieldCheck,
  FileText,
  Sliders,
  Globe,
  Clock,
  HardDrive,
} from "lucide-react";

export default function AdminSettingsPage() {
  const { isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    async function load() {
      const s = await settingsService.getSettings();
      setSettings(s);
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    try {
      const updated = await settingsService.updateSettings(settings);
      setSettings(updated);

      // Also sync hero block in Firestore CMS
      try {
        await homeBlocksService.updateBlock("hero", {
          headlineEn: updated.nameEn,
          headlineAr: updated.nameAr,
          subtitleEn: updated.taglineEn,
          subtitleAr: updated.taglineAr,
        });
      } catch (cmsErr) {
        console.warn("Hero CMS block sync notice:", cmsErr);
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("e4s_settings_updated", { detail: updated }));
        window.dispatchEvent(new CustomEvent("e4s_cms_blocks_updated"));
        localStorage.setItem("xmerg_conference_settings", JSON.stringify(updated));
      }

      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
    } catch (err: any) {
      alert(err?.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
              {settings.edition || "E4S 2027"}
            </span>
            <span className="text-xs text-muted-foreground">
              {isRtl ? "لوحة الإدارة المركزية" : "Primary Configuration Desk"}
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <Settings className="size-6 text-amber-500" />
            <span>{isRtl ? "إعدادات المؤتمر والسياسات العامة" : "Conference Configuration & Live Parameters"}</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "التحكم في مواعيد فتح وإغلاق التسجيل، تواريخ وأماكن المؤتمر، العناوين باللغتين، وحدود الملفات مباشرة على النظام."
              : "Manage submission gates, bilingual names, venue details, dates, and upload limits live across the entire site."}
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="self-start sm:self-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all flex items-center gap-2 shadow-sm shrink-0 min-h-[44px]"
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          <span>
            {isSaving
              ? isRtl ? "جار الحفظ..." : "Saving..."
              : isRtl ? "حفظ وتطبيق الإعدادات" : "Save Changes"}
          </span>
        </button>
      </div>

      {savedBanner && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            {isRtl
              ? "تم حفظ وتحديث إعدادات المؤتمر بنجاح وعكسها على شاشات المستخدمين والموقع الرئيسي!"
              : "Conference parameters updated and published live across the site!"}
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Operational Switches & Gates */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Sliders className="size-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {isRtl ? "بوابات ومفاتيح التشغيل" : "Operational Switches & Gates"}
            </h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/40 cursor-pointer hover:bg-muted/70 transition-colors">
              <div>
                <span className="font-bold text-foreground block">
                  {isRtl ? "بوابة التسجيل وحضور المؤتمر مفتوحة" : "Registration Gate Open"}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {isRtl
                    ? "السماح للباحثين والمشاركين الجدد بإنشاء حسابات ورفع وثائق الهوية"
                    : "Allows delegates and researchers to register and verify credentials"}
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.isRegistrationOpen}
                onChange={(e) => setSettings({ ...settings, isRegistrationOpen: e.target.checked })}
                className="w-5 h-5 rounded text-amber-500 accent-amber-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/40 cursor-pointer hover:bg-muted/70 transition-colors">
              <div>
                <span className="font-bold text-foreground block">
                  {isRtl ? "بوابة تقديم الأوراق البحثية والملخصات مفتوحة" : "Paper & Abstract Submission Gate Open"}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {isRtl
                    ? "تمكين المؤلفين المعتمدين من تسليم مخطوطاتهم العلمية في المسارات"
                    : "Enables verified authors to submit new manuscripts to scientific tracks"}
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.isSubmissionOpen}
                onChange={(e) => setSettings({ ...settings, isSubmissionOpen: e.target.checked })}
                className="w-5 h-5 rounded text-amber-500 accent-amber-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/40 cursor-pointer hover:bg-muted/70 transition-colors">
              <div>
                <span className="font-bold text-foreground block">
                  {isRtl ? "تفعيل التحكيم العلمي الأعمى المزدوج تلقائياً" : "Double-Blind Review Default"}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {isRtl
                    ? "حجب أسماء وهويات الباحثين عن المحكمين لضمان النزاهة العلمية"
                    : "Anonymizes author identities from peer reviewers"}
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.blindReviewEnabled}
                onChange={(e) => setSettings({ ...settings, blindReviewEnabled: e.target.checked })}
                className="w-5 h-5 rounded text-amber-500 accent-amber-500"
              />
            </label>
          </div>
        </div>

        {/* Conference Metadata & Bilingual Identity */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Building className="size-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {isRtl ? "هوية المؤتمر والبيانات الرسمية" : "Conference Identity & Metadata"}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* English Section */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  English Details
                </span>
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold">
                  Conference Name
                </label>
                <input
                  type="text"
                  value={settings.nameEn}
                  onChange={(e) => setSettings({ ...settings, nameEn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold">
                  Edition
                </label>
                <input
                  type="text"
                  value={settings.edition}
                  onChange={(e) => setSettings({ ...settings, edition: e.target.value })}
                  placeholder="2027 Edition"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold">
                  Tagline & Theme
                </label>
                <input
                  type="text"
                  value={settings.taglineEn}
                  onChange={(e) => setSettings({ ...settings, taglineEn: e.target.value })}
                  placeholder="Ideas • Innovation • Impact"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Arabic Section */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3" dir="rtl">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase font-sans">
                  البيانات بالعربية
                </span>
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold font-arabic text-start">
                  اسم المؤتمر الرسمي
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={settings.nameAr}
                  onChange={(e) => setSettings({ ...settings, nameAr: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-arabic focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold font-arabic text-start">
                  دورة المؤتمر
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={settings.edition ? `دورة ${settings.edition}` : "الدورة الدولية 2027"}
                  readOnly
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-muted text-muted-foreground text-xs font-arabic"
                />
              </div>

              <div>
                <label className="block text-foreground mb-1 font-semibold font-arabic text-start">
                  شعار المؤتمر
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={settings.taglineAr}
                  onChange={(e) => setSettings({ ...settings, taglineAr: e.target.value })}
                  placeholder="أفكار • ابتكار • أثر"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-arabic focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dates and Venue */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Calendar className="size-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {isRtl ? "المواعيد ومكان الانعقاد" : "Dates & Venue Location"}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "تاريخ البداية (YYYY-MM-DD)" : "Start Date (YYYY-MM-DD)"}
              </label>
              <input
                type="date"
                value={settings.startDate}
                onChange={(e) => setSettings({ ...settings, startDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "تاريخ النهاية (YYYY-MM-DD)" : "End Date (YYYY-MM-DD)"}
              </label>
              <input
                type="date"
                value={settings.endDate}
                onChange={(e) => setSettings({ ...settings, endDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold">
                Venue Name (English)
              </label>
              <input
                type="text"
                value={settings.venueNameEn}
                onChange={(e) => setSettings({ ...settings, venueNameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold font-arabic text-start">
                {isRtl ? "اسم مكان الانعقاد (بالعربية)" : "Venue Name (Arabic)"}
              </label>
              <input
                type="text"
                dir="rtl"
                value={settings.venueNameAr}
                onChange={(e) => setSettings({ ...settings, venueNameAr: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-arabic text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold">
                City, State, Country (English)
              </label>
              <input
                type="text"
                value={settings.venueCityEn}
                onChange={(e) => setSettings({ ...settings, venueCityEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold font-arabic text-start">
                {isRtl ? "المدينة والدولة (بالعربية)" : "City & Country (Arabic)"}
              </label>
              <input
                type="text"
                dir="rtl"
                value={settings.venueCityAr}
                onChange={(e) => setSettings({ ...settings, venueCityAr: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-arabic text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Contact & Emails */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Mail className="size-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {isRtl ? "عناوين التواصل والمراسلات الرسمية" : "Official Contact & Support Emails"}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "البريد الإلكتروني لأمانة سر المؤتمر" : "Secretariat Email"}
              </label>
              <input
                type="email"
                value={settings.secretariatEmail}
                onChange={(e) => setSettings({ ...settings, secretariatEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "البريد الإلكتروني للدعم العام" : "General Support Email"}
              </label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Storage Limits */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <HardDrive className="size-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {isRtl ? "سعة وحدود الملفات المرفوعة" : "Upload File Constraints"}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "الحد الأقصى لملف الورقة البحثية (MB)" : "Max Paper File Size (MB)"}
              </label>
              <input
                type="number"
                value={settings.maxPaperSizeMb}
                onChange={(e) => setSettings({ ...settings, maxPaperSizeMb: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-foreground mb-1 font-semibold">
                {isRtl ? "الحد الأقصى لملف وثيقة الهوية (MB)" : "Max ID Document Size (MB)"}
              </label>
              <input
                type="number"
                value={settings.maxIdDocumentSizeMb}
                onChange={(e) => setSettings({ ...settings, maxIdDocumentSizeMb: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all flex items-center gap-2 text-xs shadow-sm min-h-[44px]"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>
              {isSaving
                ? isRtl ? "جار الحفظ والتطبيق..." : "Saving Parameters..."
                : isRtl ? "حفظ وتطبيق الإعدادات حياً" : "Save & Apply Live"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
