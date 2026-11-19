import { PaperTemplate, TemplateSectionSettings, CreateTemplateInput, UpdateTemplateInput } from "@/types/template";
import { isFirebaseConfigured, getFirebaseFirestore } from "./firebase/app";
import { storageService } from "./storageService";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

const STORAGE_KEY_TEMPLATES = "e4s_paper_templates";
const STORAGE_KEY_TEMPLATE_SETTINGS = "e4s_template_section_settings";

export const DEFAULT_SECTION_SETTINGS: TemplateSectionSettings = {
  sectionTitleEn: "Formatting Guidelines & Templates",
  sectionTitleAr: "إرشادات التنسيق وقوالب الأوراق",
  guidelinesEn:
    "Full research papers must not exceed 8 pages including references. Submissions undergo double-blind review; please ensure author names and affiliations are removed from the initial review manuscript.",
  guidelinesAr:
    "يجب ألا تتجاوز الأوراق البحثية الكاملة 8 صفحات (شاملة المراجع والجداول). تخضع جميع الأوراق للتحكيم المزدوج الأعمى، لذا يجب إخفاء أسماء المؤلفين وانتماءاتهم من النسخة المرفوعة أول مرة.",
  isVisible: true,
  updatedAt: "2026-11-01T00:00:00.000Z",
};

export const INITIAL_TEMPLATES: PaperTemplate[] = [
  {
    id: "tpl-docx",
    titleEn: "Microsoft Word Template",
    titleAr: "قالب مايكروسوفت وورد الرسمي",
    descriptionEn: "E4S_2027_Standard_Template.docx (A4 Format, 2-column, IEEE style)",
    descriptionAr: "قالب مؤتمر E4S 2027 القياسي بصيغة وورد (تنسيق A4، عمودين، متوافق مع IEEE)",
    formatBadge: "DOCX",
    fileUrl: "/templates/E4S_2027_Standard_Template.docx",
    fileName: "E4S_2027_Standard_Template.docx",
    actionLabelEn: "Download Word (.docx)",
    actionLabelAr: "تحميل قالب Word",
    actionType: "download",
    order: 1,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "tpl-latex",
    titleEn: "LaTeX Class & Style Package",
    titleAr: "حزمة وقالب LaTeX الرسمي",
    descriptionEn: "e4s-latex-2027.zip (includes .cls, sample .tex, and .bib bibtex)",
    descriptionAr: "حزمة لاتيك e4s-latex-2027.zip (تتضمن ملف الفئة .cls، نموذج .tex، ومراجع .bib)",
    formatBadge: "LATEX",
    fileUrl: "/templates/e4s-latex-2027.zip",
    fileName: "e4s-latex-2027.zip",
    actionLabelEn: "Download LaTeX Package (.zip)",
    actionLabelAr: "تحميل حزمة LaTeX",
    actionType: "download",
    order: 2,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "tpl-checklist",
    titleEn: "Pre-Submission Checklist",
    titleAr: "قائمة تدقيق المؤلف قبل التقديم",
    descriptionEn: "Verification checklist required prior to blinded review submission",
    descriptionAr: "متطلبات التحقق الإلزامية قبل رفع المسودة للتحكيم المزدوج الأعمى",
    formatBadge: "CHECKLIST",
    fileUrl: "/register",
    actionLabelEn: "Proceed to Submit",
    actionLabelAr: "البدء بالتقديم",
    actionType: "link",
    checklistItemsEn: [
      "Double-blind anonymized PDF",
      "Max 10MB file size limit",
      "Originality declaration accepted",
    ],
    checklistItemsAr: [
      "نسخة PDF معماة للتحكيم المزدوج الأعمى",
      "الحد الأقصى لحجم الملف 10 ميجابايت",
      "الموافقة على إقرار أصالة البحث وعدم النشر المسبق",
    ],
    order: 3,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
];

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
}

function getStoredLocalTemplates(): PaperTemplate[] {
  if (typeof window === "undefined") return INITIAL_TEMPLATES;
  const raw = localStorage.getItem(STORAGE_KEY_TEMPLATES);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
    return INITIAL_TEMPLATES;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TEMPLATES;
  } catch {
    return INITIAL_TEMPLATES;
  }
}

function saveStoredLocalTemplates(templates: PaperTemplate[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
}

function getStoredLocalSettings(): TemplateSectionSettings {
  if (typeof window === "undefined") return DEFAULT_SECTION_SETTINGS;
  const raw = localStorage.getItem(STORAGE_KEY_TEMPLATE_SETTINGS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_TEMPLATE_SETTINGS, JSON.stringify(DEFAULT_SECTION_SETTINGS));
    return DEFAULT_SECTION_SETTINGS;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? { ...DEFAULT_SECTION_SETTINGS, ...parsed } : DEFAULT_SECTION_SETTINGS;
  } catch {
    return DEFAULT_SECTION_SETTINGS;
  }
}

function saveStoredLocalSettings(settings: TemplateSectionSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_TEMPLATE_SETTINGS, JSON.stringify(settings));
}

function notifyTemplatesUpdated(templates: PaperTemplate[], settings?: TemplateSectionSettings) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("e4s_templates_updated", {
        detail: { templates, settings: settings || getStoredLocalSettings() },
      })
    );
  }
}

class TemplateService {
  private memoryCache: PaperTemplate[] | null = null;
  private settingsCache: TemplateSectionSettings | null = null;
  private isSeeded = false;

  async getSectionSettings(): Promise<TemplateSectionSettings> {
    if (this.settingsCache) return this.settingsCache;

    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          const docSnap = await getDoc(doc(db, "configs", "template_section"));
          if (docSnap.exists()) {
            const data = docSnap.data() as TemplateSectionSettings;
            const merged = { ...DEFAULT_SECTION_SETTINGS, ...data };
            this.settingsCache = merged;
            saveStoredLocalSettings(merged);
            return merged;
          } else {
            // Seed defaults into configs/template_section
            await setDoc(doc(db, "configs", "template_section"), cleanForFirestore(DEFAULT_SECTION_SETTINGS));
            this.settingsCache = DEFAULT_SECTION_SETTINGS;
            saveStoredLocalSettings(DEFAULT_SECTION_SETTINGS);
            return DEFAULT_SECTION_SETTINGS;
          }
        }
      } catch (err) {
        console.warn("Firestore template settings fetch failed, using local fallback:", err);
      }
    }

    const local = getStoredLocalSettings();
    this.settingsCache = local;
    return local;
  }

  async updateSectionSettings(updated: Partial<TemplateSectionSettings>): Promise<TemplateSectionSettings> {
    const current = await this.getSectionSettings();
    const now = new Date().toISOString();
    const merged: TemplateSectionSettings = {
      ...current,
      ...updated,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await setDoc(doc(db, "configs", "template_section"), cleanForFirestore(merged));
        } catch (err) {
          console.error("Firestore updateSectionSettings error:", err);
          throw err;
        }
      }
    }

    saveStoredLocalSettings(merged);
    this.settingsCache = merged;
    const currentTemplates = await this.getTemplates();
    notifyTemplatesUpdated(currentTemplates, merged);

    return merged;
  }

  async getTemplates(): Promise<PaperTemplate[]> {
    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          const colRef = collection(db, "paper_templates");
          const snap = await getDocs(colRef);
          if (!snap.empty) {
            const map = new Map<string, PaperTemplate>();
            for (const d of snap.docs) {
              map.set(d.id, {
                id: d.id,
                ...(d.data() as Omit<PaperTemplate, "id">),
              });
            }
            const list = Array.from(map.values());
            list.sort((a, b) => (a.order || 999) - (b.order || 999));
            this.memoryCache = list;
            saveStoredLocalTemplates(list);
            return list;
          } else if (!this.isSeeded) {
            this.isSeeded = true;
            for (const tpl of INITIAL_TEMPLATES) {
              await setDoc(doc(db, "paper_templates", tpl.id), cleanForFirestore(tpl));
            }
            this.memoryCache = INITIAL_TEMPLATES;
            saveStoredLocalTemplates(INITIAL_TEMPLATES);
            return INITIAL_TEMPLATES;
          }
        }
      } catch (err) {
        console.warn("Firestore paper templates fetch failed, using local:", err);
      }
    }

    const local = getStoredLocalTemplates();
    local.sort((a, b) => (a.order || 999) - (b.order || 999));
    this.memoryCache = local;
    return local;
  }

  async createTemplate(input: CreateTemplateInput): Promise<PaperTemplate> {
    const now = new Date().toISOString();
    const id = `tpl-${Date.now().toString(36)}`;
    const newTemplate: PaperTemplate = {
      ...input,
      id,
      order: input.order ?? 10,
      isPublished: input.isPublished ?? true,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await setDoc(doc(db, "paper_templates", id), cleanForFirestore(newTemplate));
        } catch (err) {
          console.error("Firestore createTemplate error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalTemplates();
    const filtered = current.filter((t) => t.id !== id);
    const updated = [...filtered, newTemplate];
    updated.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalTemplates(updated);
    this.memoryCache = updated;
    notifyTemplatesUpdated(updated, this.settingsCache || getStoredLocalSettings());

    return newTemplate;
  }

  async updateTemplate(id: string, input: UpdateTemplateInput): Promise<PaperTemplate> {
    const current = await this.getTemplates();
    const existingIndex = current.findIndex((t) => t.id === id);
    if (existingIndex === -1) {
      throw new Error(`Template with ID ${id} not found.`);
    }

    const now = new Date().toISOString();
    const updatedTemplate: PaperTemplate = {
      ...current[existingIndex],
      ...input,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await updateDoc(doc(db, "paper_templates", id), cleanForFirestore(updatedTemplate) as any);
        } catch (err) {
          console.error("Firestore updateTemplate error:", err);
          throw err;
        }
      }
    }

    const updatedList = [...current];
    updatedList[existingIndex] = updatedTemplate;
    updatedList.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalTemplates(updatedList);
    this.memoryCache = updatedList;
    notifyTemplatesUpdated(updatedList, this.settingsCache || getStoredLocalSettings());

    return updatedTemplate;
  }

  async deleteTemplate(id: string): Promise<boolean> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await deleteDoc(doc(db, "paper_templates", id));
        } catch (err) {
          console.error("Firestore deleteTemplate error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalTemplates();
    const filtered = current.filter((t) => t.id !== id);
    saveStoredLocalTemplates(filtered);
    this.memoryCache = filtered;
    notifyTemplatesUpdated(filtered, this.settingsCache || getStoredLocalSettings());

    return true;
  }

  async uploadTemplateFile(file: File): Promise<{ fileUrl: string; fileName: string; fileSize: number }> {
    const res = await storageService.uploadFile(file, "templates", {
      maxSizeMb: 25,
      allowedTypes: [
        ".docx",
        ".doc",
        ".zip",
        ".pdf",
        ".tex",
        ".cls",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "application/zip",
        "application/x-zip-compressed",
        "application/pdf",
      ],
    });
    return {
      fileUrl: res.fileUrl,
      fileName: res.fileName,
      fileSize: res.fileSize,
    };
  }

  subscribe(
    callback: (templates: PaperTemplate[], settings: TemplateSectionSettings) => void
  ): () => void {
    let firestoreTplUnsub: (() => void) | null = null;
    let firestoreSettingsUnsub: (() => void) | null = null;

    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          firestoreTplUnsub = onSnapshot(collection(db, "paper_templates"), (snap) => {
            if (!snap.empty) {
              const map = new Map<string, PaperTemplate>();
              for (const d of snap.docs) {
                map.set(d.id, {
                  id: d.id,
                  ...(d.data() as Omit<PaperTemplate, "id">),
                });
              }
              const list = Array.from(map.values());
              list.sort((a, b) => (a.order || 999) - (b.order || 999));
              this.memoryCache = list;
              saveStoredLocalTemplates(list);
              callback(list, this.settingsCache || getStoredLocalSettings());
            }
          });

          firestoreSettingsUnsub = onSnapshot(doc(db, "configs", "template_section"), (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as TemplateSectionSettings;
              const merged = { ...DEFAULT_SECTION_SETTINGS, ...data };
              this.settingsCache = merged;
              saveStoredLocalSettings(merged);
              callback(this.memoryCache || getStoredLocalTemplates(), merged);
            }
          });
        }
      } catch (err) {
        console.warn("Firestore template subscription failed, falling back to local events:", err);
      }
    }

    const handleUpdate = (e: any) => {
      const detail = e?.detail;
      if (detail?.templates && detail?.settings) {
        callback(detail.templates, detail.settings);
      } else {
        Promise.all([this.getTemplates(), this.getSectionSettings()]).then(([tpls, sets]) => {
          callback(tpls, sets);
        });
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("e4s_templates_updated", handleUpdate);
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY_TEMPLATES || e.key === STORAGE_KEY_TEMPLATE_SETTINGS) {
          Promise.all([this.getTemplates(), this.getSectionSettings()]).then(([tpls, sets]) => {
            callback(tpls, sets);
          });
        }
      });
    }

    // Initial broadcast
    Promise.all([this.getTemplates(), this.getSectionSettings()]).then(([tpls, sets]) => {
      callback(tpls, sets);
    });

    return () => {
      if (firestoreTplUnsub) firestoreTplUnsub();
      if (firestoreSettingsUnsub) firestoreSettingsUnsub();
      if (typeof window !== "undefined") {
        window.removeEventListener("e4s_templates_updated", handleUpdate);
      }
    };
  }
}

export const templateService = new TemplateService();
