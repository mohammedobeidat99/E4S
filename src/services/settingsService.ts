import { ConferenceSettings, EmailTemplate } from "@/types/settings";
import { SITE_CONFIG } from "@/config/site";
import { firebaseSettingsService } from "./firebase/settingsService";
import { isFirebaseConfigured } from "./firebase/app";

export interface ISettingsService {
  getSettings(): Promise<ConferenceSettings>;
  updateSettings(settings: Partial<ConferenceSettings>): Promise<ConferenceSettings>;
  getEmailTemplates(): Promise<EmailTemplate[]>;
  updateEmailTemplate(id: string, updated: Partial<EmailTemplate>): Promise<EmailTemplate>;
}

const STORAGE_KEY_SETTINGS = "xmerg_conference_settings";
const STORAGE_KEY_TEMPLATES = "xmerg_email_templates";

const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: "tpl-1",
    triggerEvent: "account_pending_verification",
    subjectEn: "Xmerg 2026: Identity Verification Received",
    subjectAr: "مؤتمر إكسميرج 2026: استلام وثيقة التحقق من الهوية",
    bodyTemplateEn: "Dear {{fullName}},\n\nThank you for registering for Xmerg Conference — 1st Edition. Your government ID ({{documentNumber}}) is currently being verified by our accreditation committee. You will receive an update within 24-48 hours.",
    bodyTemplateAr: "السيد/ة {{fullName}} المحترم/ة،\n\nنشكركم على التسجيل في مؤتمر إكسميرج — الدورة الأولى. وثيقة إثبات هويتكم رقم ({{documentNumber}}) قيد المراجعة حالياً من قِبل لجنة الاعتماد. ستصلكم رسالة فور استكمال التدقيق.",
    availablePlaceholders: ["{{fullName}}", "{{documentNumber}}", "{{email}}"],
  },
  {
    id: "tpl-2",
    triggerEvent: "account_verified_approved",
    subjectEn: "Xmerg 2026: Account Approved & Paper Submission Unlocked",
    subjectAr: "مؤتمر إكسميرج 2026: اعتماد الحساب وتفعيل تقديم الأوراق",
    bodyTemplateEn: "Dear {{fullName}},\n\nWe are pleased to inform you that your registration and identity have been officially authenticated. You can now access your Author Portal and submit research manuscripts to Xmerg 2026.",
    bodyTemplateAr: "السيد/ة {{fullName}} المحترم/ة،\n\nيسرنا إعلامكم بأنه تم اعتماد وتوثيق هويتكم رسمياً. يمكنكم الآن الدخول إلى بوابة الباحث وتقديم أوراقكم البحثية في مختلف المسارات العلمية.",
    availablePlaceholders: ["{{fullName}}", "{{portalUrl}}"],
  },
  {
    id: "tpl-3",
    triggerEvent: "paper_status_decision",
    subjectEn: "Xmerg 2026: Editorial Decision on {{paperCode}}",
    subjectAr: "مؤتمر إكسميرج 2026: القرار العلمي للورقة {{paperCode}}",
    bodyTemplateEn: "Dear Author,\n\nThe scientific peer-review evaluation for your manuscript '{{paperTitle}}' ({{paperCode}}) has reached a decision: {{decisionStatus}}. Please log into your author portal to view the reviewer reports and required next steps.",
    bodyTemplateAr: "الباحث الفاضل،\n\nاكتملت مرحلة التحكيم العلمي لورقتكم البحثية الموسومة '{{paperTitle}}' برمز ({{paperCode}})، والقرار العلمي هو: {{decisionStatus}}. يرجى زيارة بوابتكم للاطلاع على تقرير التحكيم والخطوات المطلوبة.",
    availablePlaceholders: ["{{paperTitle}}", "{{paperCode}}", "{{decisionStatus}}", "{{authorName}}"],
  },
];

class MockSettingsService implements ISettingsService {
  async getSettings(): Promise<ConferenceSettings> {
    if (typeof window === "undefined") return SITE_CONFIG;
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(SITE_CONFIG));
      return SITE_CONFIG;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SITE_CONFIG;
    }
  }

  async updateSettings(settings: Partial<ConferenceSettings>): Promise<ConferenceSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
    }
    return updated;
  }

  async getEmailTemplates(): Promise<EmailTemplate[]> {
    if (typeof window === "undefined") return DEFAULT_TEMPLATES;
    const raw = localStorage.getItem(STORAGE_KEY_TEMPLATES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(DEFAULT_TEMPLATES));
      return DEFAULT_TEMPLATES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_TEMPLATES;
    }
  }

  async updateEmailTemplate(id: string, updated: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const templates = await this.getEmailTemplates();
    const idx = templates.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Template not found");

    templates[idx] = { ...templates[idx], ...updated };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
    }
    return templates[idx];
  }
}

export const USE_FIREBASE_SETTINGS = isFirebaseConfigured();

export const mockSettingsService: ISettingsService = new MockSettingsService();
export { firebaseSettingsService };

export const settingsService: ISettingsService = isFirebaseConfigured()
  ? firebaseSettingsService
  : mockSettingsService;
