"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { settingsService } from "@/services/settingsService";
import { userService } from "@/services/userService";
import { auditService } from "@/services/auditService";
import { notificationService } from "@/services/notificationService";
import { sendTransactionalEmail } from "@/services/emailService";
import { EmailTemplate } from "@/types/settings";
import { Mail, Send, CheckCircle2, Save, FileText, Bell, Sparkles } from "lucide-react";

export default function AdminCommunicationsPage() {
  const { isRtl } = useI18n();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const tpls = await settingsService.getEmailTemplates();
      setTemplates(tpls);
      if (tpls.length > 0) setSelectedTemplate(tpls[0]);
    }
    load();
  }, []);

  const handleSaveTemplate = async () => {
    if (!selectedTemplate) return;
    setIsSavingTemplate(true);
    try {
      await settingsService.updateEmailTemplate(selectedTemplate.id, selectedTemplate);
      setBanner(isRtl ? "تم حفظ وتحديث قالب البريد الإلكتروني في قاعدة البيانات بنجاح!" : "Email template updated live in Firestore!");
      setTimeout(() => setBanner(null), 3500);
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastSubject.trim() || !broadcastMessage.trim()) return;
    setIsSendingBroadcast(true);

    try {
      const usersRes = await userService.listUsers({ limit: 100 });
      const recipients = usersRes.users;

      for (const u of recipients) {
        await notificationService.createNotification({
          userId: u.id,
          titleEn: broadcastSubject.trim(),
          titleAr: broadcastSubject.trim(),
          messageEn: broadcastMessage.trim(),
          messageAr: broadcastMessage.trim(),
          type: "info",
          actionLink: "/portal",
        });
      }

      const recipientEmails = recipients.map((u) => u.email).filter((e) => Boolean(e && e.includes("@")));
      if (recipientEmails.length > 0) {
        await sendTransactionalEmail({
          to: recipientEmails,
          subject: `[E4S 2027] ${broadcastSubject.trim()}`,
          body: broadcastMessage.trim(),
          badgeText: "Official Conference Announcement",
          ctaLabel: "Visit Conference Portal",
          ctaUrl: "https://e4s-2027-conference.netlify.app/portal",
        });
      }

      await auditService.logAction({
        action: "broadcast_announcement_sent",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: "all_users",
        targetName: broadcastSubject,
        targetType: "setting",
        details: { recipientCount: recipients.length },
      });

      setBroadcastSent(true);
      setTimeout(() => {
        setBroadcastSent(false);
        setBroadcastSubject("");
        setBroadcastMessage("");
      }, 4000);
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold font-display text-foreground">
          {isRtl ? "مركز المراسلات وقوالب الإشعارات" : "Communications & Transactional Email Center"}
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {isRtl ? "إدارة قوالب البريد الإلكتروني الآلية لكل حالة وإرسال التعميمات الرسمية" : "Customize automated triggers per status change and broadcast announcements"}
        </p>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold flex items-center gap-2 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Template Selector & Editor */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-bold font-display text-foreground mb-4 flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-lime" />
              <span>{isRtl ? "تعديل قوالب البريد حسب الحدث" : "Transactional Status Email Templates"}</span>
            </h3>

            {/* Template selector tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedTemplate?.id === tpl.id
                      ? "bg-amber-500 text-foreground font-bold"
                      : "border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tpl.triggerEvent.replace(/_/g, " ")}
                </button>
              ))}
            </div>

            {selectedTemplate && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Subject (English):</label>
                  <input
                    type="text"
                    value={selectedTemplate.subjectEn}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, subjectEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-muted text-foreground font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Body Template (English):</label>
                  <textarea
                    rows={6}
                    value={selectedTemplate.bodyTemplateEn}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, bodyTemplateEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-muted text-foreground leading-relaxed font-mono text-[11px]"
                  />
                </div>

                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span>Available Placeholders:</span>
                  {selectedTemplate.availablePlaceholders.map((p, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-white/5 font-mono text-brand-lime">
                      {p}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handleSaveTemplate}
                  disabled={isSavingTemplate}
                  className="px-5 py-2 rounded-lg font-bold bg-amber-500 text-foreground hover:bg-amber-400 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingTemplate ? "Saving to Firestore..." : "Save Template Changes"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Broadcast Announcements */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-bold font-display text-foreground mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "إرسال تعميم رسمي لكافة المشاركين" : "Broadcast Official Announcement"}</span>
            </h3>
            <p className="text-[11px] text-muted-foreground mb-6">
              {isRtl
                ? "إرسال إشعار فوري داخل المنصة لجميع الباحثين والمشاركين المسجلين."
                : "Sends an immediate in-app notification to all registered delegates and authors."}
            </p>

            {broadcastSent ? (
              <div className="p-6 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-center">
                <CheckCircle2 className="w-10 h-10 text-brand-emerald mx-auto mb-2" />
                <h4 className="text-sm font-bold text-foreground">Broadcast Dispatched!</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Sent live to all verified authors, attendees, and reviewers.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Announcement Subject:</label>
                  <input
                    type="text"
                    required
                    value={broadcastSubject}
                    onChange={(e) => setBroadcastSubject(e.target.value)}
                    placeholder="e.g. Schedule Update for Day 2 Keynote Session"
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-muted text-foreground font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Message Body:</label>
                  <textarea
                    required
                    rows={5}
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    placeholder="Enter announcement text to broadcast..."
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-muted text-foreground"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingBroadcast}
                  className="w-full py-2.5 rounded-lg font-bold bg-amber-500 text-foreground hover:bg-amber-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingBroadcast ? "Dispatching..." : "Send Broadcast Now"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

