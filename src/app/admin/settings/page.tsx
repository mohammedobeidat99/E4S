"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import { Settings, Save, CheckCircle2, ShieldCheck, Calendar, Lock } from "lucide-react";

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
    await settingsService.updateSettings(settings);
    setIsSaving(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold font-display text-foreground">
          {isRtl ? "إعدادات المؤتمر والسياسات العامة" : "Conference Configuration & Global Limits"}
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {isRtl ? "التحكم في مواعيد فتح وإغلاق التسجيل، وحدود الملفات، ونظام التحكيم الأعمى" : "Manage submission windows, file size constraints, and blind review switches"}
        </p>
      </div>

      {savedBanner && (
        <div className="p-4 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-brand-emerald text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Conference parameters updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Registration & Submission Switches */}
        <div className="rounded-2xl border border-border bg-ink-surface p-6 space-y-4">
          <h3 className="text-sm font-bold font-display text-foreground mb-4">
            Operational Switches & Gates
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-ink-raised cursor-pointer">
              <div>
                <span className="font-bold text-foreground block">Registration Gate Open</span>
                <span className="text-[11px] text-muted-foreground">Allows new delegates to register and upload IDs</span>
              </div>
              <input
                type="checkbox"
                checked={settings.isRegistrationOpen}
                onChange={(e) => setSettings({ ...settings, isRegistrationOpen: e.target.checked })}
                className="w-5 h-5 rounded text-brand-lime"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-ink-raised cursor-pointer">
              <div>
                <span className="font-bold text-foreground block">Paper Submission Gate Open</span>
                <span className="text-[11px] text-muted-foreground">Enables verified authors to submit new manuscripts</span>
              </div>
              <input
                type="checkbox"
                checked={settings.isSubmissionOpen}
                onChange={(e) => setSettings({ ...settings, isSubmissionOpen: e.target.checked })}
                className="w-5 h-5 rounded text-brand-lime"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-ink-raised cursor-pointer">
              <div>
                <span className="font-bold text-foreground block">Double-Blind Review Default</span>
                <span className="text-[11px] text-muted-foreground">Anonymizes author identities from reviewer dashboards</span>
              </div>
              <input
                type="checkbox"
                checked={settings.blindReviewEnabled}
                onChange={(e) => setSettings({ ...settings, blindReviewEnabled: e.target.checked })}
                className="w-5 h-5 rounded text-brand-lime"
              />
            </label>
          </div>
        </div>

        {/* Upload File Limits */}
        <div className="rounded-2xl border border-border bg-ink-surface p-6">
          <h3 className="text-sm font-bold font-display text-foreground mb-4">
            Storage & Upload File Size Limits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Max Paper File Size (MB):</label>
              <input
                type="number"
                value={settings.maxPaperSizeMb}
                onChange={(e) => setSettings({ ...settings, maxPaperSizeMb: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground font-mono"
              />
            </div>

            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Max ID Document Size (MB):</label>
              <input
                type="number"
                value={settings.maxIdDocumentSizeMb}
                onChange={(e) => setSettings({ ...settings, maxIdDocumentSizeMb: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground font-mono"
              />
            </div>
          </div>
        </div>

        {/* Conference Info Parameters */}
        <div className="rounded-2xl border border-border bg-ink-surface p-6 space-y-4">
          <h3 className="text-sm font-bold font-display text-foreground mb-2">
            Conference Metadata
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Conference Name (EN):</label>
              <input
                type="text"
                value={settings.nameEn}
                onChange={(e) => setSettings({ ...settings, nameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Venue City:</label>
              <input
                type="text"
                value={settings.venueCityEn}
                onChange={(e) => setSettings({ ...settings, venueCityEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Secretariat Email:</label>
              <input
                type="email"
                value={settings.secretariatEmail}
                onChange={(e) => setSettings({ ...settings, secretariatEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1 font-semibold">Support Email:</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-lg font-bold bg-brand-gradient text-ink-void hover:shadow-glow-sm transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
