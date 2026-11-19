import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  ConferenceSettingsContract,
  ConferenceTrackContract,
  SpecialProgramContract,
  TimelineContract,
} from "@/contracts/conference";
import { ConferenceSettings, EmailTemplate } from "@/types/settings";
import type { ISettingsService } from "@/services/settingsService";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

export interface SiteConfigDocument {
  isPublished: boolean;
  siteConfig: ConferenceSettingsContract & {
    secretariatEmail: string;
  };
  tracks: ConferenceTrackContract[];
  timelines: TimelineContract[];
  specialPrograms: SpecialProgramContract[];
  updatedAt: string;
  seededAt: string;
}

const CONFIGS_COLLECTION = "configs";
const SITE_DOC_ID = "site";
const EMAIL_TEMPLATES_DOC_ID = "email_templates";

export const DEFAULT_E4S_SITE_CONFIG: ConferenceSettingsContract & {
  secretariatEmail: string;
} = {
  nameEn: "E4S International Conference 2027",
  nameAr: "مؤتمر E4S الدولي 2027",
  meaningEn:
    "International Conference on Energy, Engineering, and Environment for Sustainability",
  meaningAr: "المؤتمر الدولي للطاقة والهندسة والبيئة من أجل الاستدامة",
  edition: "2027 Edition",
  taglineEn: "Ideas • Innovation • Impact",
  taglineAr: "أفكار • ابتكار • أثر",
  hostEn: "North Carolina Agricultural and Technical State University",
  hostAr: "جامعة ولاية كارولاينا الشمالية الزراعية والتقنية",
  startDate: "2027-06-15",
  endDate: "2027-06-16",
  venueNameEn: "North Carolina A&T State University Campus",
  venueNameAr: "حرم جامعة ولاية كارولاينا الشمالية الزراعية والتقنية",
  venueCityEn: "Greensboro, North Carolina, USA",
  venueCityAr: "غرينزبورو، كارولاينا الشمالية، الولايات المتحدة الأمريكية",
  contactEmail: "info@e4sconference.org",
  secretariatEmail: "secretariat@e4sconference.org",
  isRegistrationOpen: true,
  isSubmissionOpen: true,
  blindReviewEnabled: true,
  maxPaperSizeMb: 25,
  maxIdDocumentSizeMb: 10,
};

export const DEFAULT_E4S_TRACKS: ConferenceTrackContract[] = [
  {
    id: "energy",
    code: "TRACK-1",
    titleEn: "Energy",
    titleAr: "الطاقة",
    descriptionEn:
      "Clean power generation, grid modernization, hydrogen systems, storage breakthroughs, and decarbonization technologies.",
    descriptionAr:
      "توليد الطاقة النظيفة، وتحديث الشبكات الكهربائية، وأنظمة الهيدروجين، وابتكارات تخزين الطاقة، وتقنيات إزالة الكربون.",
    iconName: "energy",
    topics: [
      {
        id: "energy-renewable",
        nameEn: "Renewable Energy Technologies",
        nameAr: "تقنيات الطاقة المتجددة",
      },
      {
        id: "energy-storage",
        nameEn: "Energy Storage & Conversion",
        nameAr: "تخزين الطاقة وتحويلها",
      },
      {
        id: "energy-smart-grids",
        nameEn: "Smart Grids & Power Systems",
        nameAr: "الشبكات الذكية وأنظمة القدرة الكهربائية",
      },
      {
        id: "energy-hydrogen",
        nameEn: "Hydrogen & Fuel Cells",
        nameAr: "الهيدروجين وخلايا الوقود",
      },
      {
        id: "energy-efficiency",
        nameEn: "Energy Efficiency",
        nameAr: "كفاءة الطاقة",
      },
      {
        id: "energy-carbon-capture",
        nameEn: "Carbon Capture Technologies",
        nameAr: "تقنيات احتجاز الكربون",
      },
    ],
  },
  {
    id: "engineering",
    code: "TRACK-2",
    titleEn: "Engineering",
    titleAr: "الهندسة",
    descriptionEn:
      "Sustainable engineering systems, Industry 4.0 automation, smart infrastructure, and digital manufacturing innovation.",
    descriptionAr:
      "الأنظمة الهندسية المستدامة، وأتمتة الثورة الصناعية الرابعة، والبنية التحتية الذكية، وابتكارات التصنيع الرقمي.",
    iconName: "engineering",
    topics: [
      {
        id: "eng-sustainable-systems",
        nameEn: "Sustainable Engineering Systems",
        nameAr: "الأنظمة الهندسية المستدامة",
      },
      {
        id: "eng-advanced-manufacturing",
        nameEn: "Advanced Manufacturing",
        nameAr: "التصنيع المتقدم",
      },
      {
        id: "eng-industry-40",
        nameEn: "Industry 4.0 Technologies",
        nameAr: "تقنيات الثورة الصناعية الرابعة",
      },
      {
        id: "eng-innovation",
        nameEn: "Engineering Innovation",
        nameAr: "الابتكار الهندسي",
      },
      {
        id: "eng-smart-infrastructure",
        nameEn: "Smart Infrastructure",
        nameAr: "البنية التحتية الذكية",
      },
      {
        id: "eng-digital-engineering",
        nameEn: "Digital Engineering",
        nameAr: "الهندسة الرقمية",
      },
    ],
  },
  {
    id: "environment",
    code: "TRACK-3",
    titleEn: "Environment",
    titleAr: "البيئة",
    descriptionEn:
      "Climate mitigation, environmental telemetry, water stewardship, pollution abatement, and ecosystem preservation.",
    descriptionAr:
      "التخفيف من تغير المناخ، والرصد البيئي، واستدامة المياه، ومكافحة التلوث، والحفاظ على النظم البيئية.",
    iconName: "environment",
    topics: [
      {
        id: "env-climate-mitigation",
        nameEn: "Climate Change Mitigation",
        nameAr: "التخفيف من آثار تغير المناخ",
      },
      {
        id: "env-pollution-control",
        nameEn: "Pollution Prevention & Control",
        nameAr: "منع التلوث والسيطرة عليه",
      },
      {
        id: "env-monitoring",
        nameEn: "Environmental Monitoring",
        nameAr: "الرصد والمراقبة البيئية",
      },
      {
        id: "env-biodiversity",
        nameEn: "Biodiversity Conservation",
        nameAr: "الحفاظ على التنوع البيولوجي",
      },
      {
        id: "env-resource-management",
        nameEn: "Resource Management",
        nameAr: "إدارة الموارد الطبيعية",
      },
      {
        id: "env-water-sustainability",
        nameEn: "Water Sustainability",
        nameAr: "استدامة الموارد المائية",
      },
    ],
  },
  {
    id: "sustainability",
    code: "TRACK-4",
    titleEn: "Sustainability",
    titleAr: "الاستدامة",
    descriptionEn:
      "Circular economy models, sustainable mobility, climate resilience, green infrastructure, and SDG policy frameworks.",
    descriptionAr:
      "نماذج الاقتصاد الدائري، والنقل المستدام، والمرونة المناخية، والبنية التحتية الخضراء، وأطر أهداف التنمية المستدامة.",
    iconName: "sustainability",
    topics: [
      {
        id: "sust-sdgs",
        nameEn: "Sustainable Development Goals (SDGs)",
        nameAr: "أهداف التنمية المستدامة",
      },
      {
        id: "sust-green-infrastructure",
        nameEn: "Green Infrastructure",
        nameAr: "البنية التحتية الخضراء",
      },
      {
        id: "sust-circular-economy",
        nameEn: "Circular Economy",
        nameAr: "الاقتصاد الدائري",
      },
      {
        id: "sust-transportation",
        nameEn: "Sustainable Transportation",
        nameAr: "النقل والمواصلات المستدامة",
      },
      {
        id: "sust-climate-resilience",
        nameEn: "Climate Resilience",
        nameAr: "المرونة والتكيف المناخي",
      },
      {
        id: "sust-frameworks",
        nameEn: "Sustainability Frameworks",
        nameAr: "أطر ومعايير الاستدامة",
      },
    ],
  },
];

export const DEFAULT_E4S_TIMELINES: TimelineContract[] = [
  {
    id: "authors",
    titleEn: "Authors & Researchers",
    titleAr: "الجدول الزمني للمؤلفين والباحثين",
    milestones: [
      {
        id: "auth-abstracts-open",
        date: "2026-12-15",
        actionEn: "Call for Abstracts Opens & Registration",
        actionAr: "فتح باب تقديم الملخصات والتسجيل في المؤتمر",
        deadlineType: "submission_open",
        automationKey: "abstract_submission_open",
      },
      {
        id: "auth-abstracts-close",
        date: "2027-02-15",
        actionEn: "Abstract Submission Deadline",
        actionAr: "الموعد النهائي لتقديم الملخصات البحثية",
        deadlineType: "submission_close",
        automationKey: "abstract_submission_close",
      },
      {
        id: "auth-abstracts-notify",
        date: "2027-02-20",
        actionEn: "Abstract Acceptance Notification",
        actionAr: "إشعار نتائج قبول الملخصات",
        deadlineType: "notification",
      },
      {
        id: "auth-full-paper-open",
        date: "2027-02-21",
        actionEn: "Full Paper Submission Opens",
        actionAr: "فتح باب تقديم الأوراق البحثية الكاملة",
        deadlineType: "submission_open",
        automationKey: "full_paper_submission_open",
      },
      {
        id: "auth-full-paper-close",
        date: "2027-04-01",
        actionEn: "Full Paper Submission Deadline",
        actionAr: "الموعد النهائي لتقديم الأوراق الكاملة",
        deadlineType: "submission_close",
        automationKey: "full_paper_submission_close",
      },
      {
        id: "auth-acceptance-notify",
        date: "2027-04-15",
        actionEn: "Acceptance Notification",
        actionAr: "إشعار القبول النهائي للأوراق البحثية",
        deadlineType: "notification",
      },
      {
        id: "auth-camera-ready",
        date: "2027-05-01",
        actionEn: "Camera-Ready Manuscript & Registration Deadline",
        actionAr: "الموعد النهائي للنسخة النهائية الجاهزة للنشر والتسجيل",
        deadlineType: "camera_ready",
      },
      {
        id: "auth-conference",
        date: "2027-06-15",
        actionEn: "Conference Presentation (Jun 15–16, 2027)",
        actionAr: "تقديم الأبحاث خلال فعاليات المؤتمر (15–16 حزيران 2027)",
        deadlineType: "event",
      },
    ],
  },
  {
    id: "sponsors",
    titleEn: "Sponsors & Partners",
    titleAr: "الجدول الزمني للرعاة والشركاء",
    milestones: [
      {
        id: "spon-reg-open",
        date: "2026-12-15",
        actionEn: "Sponsorship Registration Opens",
        actionAr: "بدء استقبال طلبات الرعاية والشراكة",
        deadlineType: "submission_open",
      },
      {
        id: "spon-commitment",
        date: "2027-05-20",
        actionEn: "Commitment Deadline",
        actionAr: "الموعد النهائي لتأكيد التزام الرعاية",
        deadlineType: "submission_close",
      },
      {
        id: "spon-materials",
        date: "2027-05-20",
        actionEn: "Logos, Profiles & Materials Due",
        actionAr: "الموعد النهائي لتسليم الشعارات والملفات التعريفية والمواد",
        deadlineType: "camera_ready",
      },
      {
        id: "spon-payment",
        date: "2027-05-25",
        actionEn: "Payment Deadline",
        actionAr: "الموعد النهائي لاستكمال سداد رسوم الرعاية",
        deadlineType: "submission_close",
      },
      {
        id: "spon-vip-reception",
        date: "2027-06-14",
        actionEn: "VIP Reception",
        actionAr: "حفل الاستقبال الخاص بكبار الشخصيات والرعاة",
        deadlineType: "event",
      },
      {
        id: "spon-conference",
        date: "2027-06-15",
        actionEn: "Conference Participation (Jun 15–16, 2027)",
        actionAr: "المشاركة الرسمية في فعاليات المؤتمر (15–16 حزيران 2027)",
        deadlineType: "event",
      },
    ],
  },
  {
    id: "exhibitors",
    titleEn: "Exhibitors",
    titleAr: "الجدول الزمني للعارضين",
    milestones: [
      {
        id: "exh-reg-open",
        date: "2026-12-15",
        actionEn: "Exhibitor Registration Opens",
        actionAr: "فتح باب تسجيل العارضين",
        deadlineType: "submission_open",
      },
      {
        id: "exh-reg-close",
        date: "2027-05-20",
        actionEn: "Registration Deadline",
        actionAr: "الموعد النهائي لتسجيل العارضين",
        deadlineType: "submission_close",
      },
      {
        id: "exh-booth-reqs",
        date: "2027-05-20",
        actionEn: "Booth Requirements Due",
        actionAr: "الموعد النهائي لتحديد متطلبات الأجنحة والمعروضات",
        deadlineType: "camera_ready",
      },
      {
        id: "exh-payment",
        date: "2027-05-25",
        actionEn: "Payment Deadline",
        actionAr: "الموعد النهائي لسداد رسوم الجناح",
        deadlineType: "submission_close",
      },
      {
        id: "exh-setup",
        date: "2027-06-14",
        actionEn: "Booth Setup",
        actionAr: "تجهيز وإعداد أجنحة المعرض",
        deadlineType: "event",
      },
      {
        id: "exh-open",
        date: "2027-06-15",
        actionEn: "Exhibition Hall Open (Jun 15–16, 2027)",
        actionAr: "افتتاح قاعة المعرض المصاحب (15–16 حزيران 2027)",
        deadlineType: "event",
      },
    ],
  },
];

export const DEFAULT_E4S_SPECIAL_PROGRAMS: SpecialProgramContract[] = [
  {
    id: "international_research",
    titleEn: "International Research Program",
    titleAr: "برنامج الأبحاث الدولي",
    descriptionEn:
      "Peer-reviewed papers, technical tracks, oral presentations, poster sessions, and official conference proceedings.",
    descriptionAr:
      "أوراق علمية محكمة، ومسارات بحثية متخصصة، وعروض تقديمية شفهية، وجلسات ملصقات علمية، ونشر في وقائع المؤتمر.",
    iconName: "research",
  },
  {
    id: "startup_challenge",
    titleEn: "Startup Innovation Challenge",
    titleAr: "تحدي ابتكار الشركات الناشئة",
    descriptionEn:
      "Highlighting innovative technologies and sustainability solutions from emerging entrepreneurs and startups.",
    descriptionAr:
      "تسليط الضوء على التقنيات المبتكرة وحلول الاستدامة المقدمة من رواد الأعمال والشركات الناشئة الواعدة.",
    iconName: "startup",
  },
  {
    id: "student_challenge",
    titleEn: "Student Innovation Challenge",
    titleAr: "تحدي ابتكار الطلبة",
    descriptionEn:
      "Recognizing student innovation, research excellence, and technology-driven sustainability solutions.",
    descriptionAr:
      "تكريم إبداعات الطلبة والتميز البحثي والحلول التقنية الموجهة نحو الاستدامة.",
    iconName: "student",
  },
];

export const DEFAULT_E4S_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: "tpl-1",
    triggerEvent: "account_pending_verification",
    subjectEn: "E4S 2027: Identity Verification Received",
    subjectAr: "مؤتمر E4S 2027: استلام وثيقة التحقق من الهوية",
    bodyTemplateEn:
      "Dear {{fullName}},\n\nThank you for registering for E4S International Conference 2027 at North Carolina A&T State University. Your verification document ({{documentNumber}}) is currently being reviewed by our accreditation committee.",
    bodyTemplateAr:
      "السيد/ة {{fullName}} المحترم/ة،\n\nنشكركم على التسجيل في مؤتمر E4S الدولي 2027 في جامعة ولاية كارولاينا الشمالية الزراعية والتقنية. وثيقتكم رقم ({{documentNumber}}) قيد المراجعة حالياً من قِبل لجنة الاعتماد.",
    availablePlaceholders: ["{{fullName}}", "{{documentNumber}}", "{{email}}"],
  },
  {
    id: "tpl-2",
    triggerEvent: "account_verified_approved",
    subjectEn: "E4S 2027: Account Approved & Portal Access Unlocked",
    subjectAr: "مؤتمر E4S 2027: اعتماد الحساب وتفعيل خدمات البوابة",
    bodyTemplateEn:
      "Dear {{fullName}},\n\nWe are pleased to inform you that your registration and identity verification have been officially approved. You can now access your E4S 2027 Portal to submit abstracts, manuscripts, or challenge applications.",
    bodyTemplateAr:
      "السيد/ة {{fullName}} المحترم/ة،\n\nيسرنا إعلامكم بأنه تم اعتماد وتوثيق حسابكم رسمياً. يمكنكم الآن الدخول إلى بوابة مؤتمر E4S 2027 لتقديم الملخصات والأوراق البحثية والمشاركات.",
    availablePlaceholders: ["{{fullName}}", "{{portalUrl}}"],
  },
  {
    id: "tpl-3",
    triggerEvent: "paper_status_decision",
    subjectEn: "E4S 2027: Editorial Decision on {{paperCode}}",
    subjectAr: "مؤتمر E4S 2027: القرار العلمي للورقة {{paperCode}}",
    bodyTemplateEn:
      "Dear {{authorName}},\n\nThe peer-review evaluation for your submission '{{paperTitle}}' ({{paperCode}}) has reached a decision: {{decisionStatus}}. Please log into your E4S 2027 portal to review the evaluation feedback.",
    bodyTemplateAr:
      "الباحث/ة {{authorName}} الفاضل/ة،\n\nاكتملت مرحلة التحكيم العلمي لمشاركتكم الموسومة '{{paperTitle}}' برمز ({{paperCode}})، والقرار العلمي هو: {{decisionStatus}}. يرجى زيارة بوابة المؤتمر للاطلاع على الملاحظات.",
    availablePlaceholders: [
      "{{paperTitle}}",
      "{{paperCode}}",
      "{{decisionStatus}}",
      "{{authorName}}",
    ],
  },
];

function buildDefaultSiteConfigDocument(): SiteConfigDocument {
  const now = new Date().toISOString();
  return {
    isPublished: true,
    siteConfig: { ...DEFAULT_E4S_SITE_CONFIG },
    tracks: DEFAULT_E4S_TRACKS.map((track) => ({
      ...track,
      topics: track.topics.map((topic) => ({ ...topic })),
    })),
    timelines: DEFAULT_E4S_TIMELINES.map((timeline) => ({
      ...timeline,
      milestones: timeline.milestones.map((m) => ({ ...m })),
    })),
    specialPrograms: DEFAULT_E4S_SPECIAL_PROGRAMS.map((program) => ({ ...program })),
    updatedAt: now,
    seededAt: now,
  };
}

function toIsoString(value: unknown, fallback: string): string {
  if (!value) return fallback;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && value !== null) {
    const maybeTimestamp = value as { toDate?: () => Date };
    if (typeof maybeTimestamp.toDate === "function") {
      return maybeTimestamp.toDate().toISOString();
    }
  }
  return fallback;
}

function normalizeSiteConfigDocument(raw?: Record<string, unknown>): SiteConfigDocument {
  const defaults = buildDefaultSiteConfigDocument();
  if (!raw) return defaults;

  const rawSite = (raw.siteConfig as Record<string, unknown> | undefined) ?? {};
  const siteConfig = {
    ...defaults.siteConfig,
    ...rawSite,
  };

  return {
    isPublished: typeof raw.isPublished === "boolean" ? raw.isPublished : true,
    siteConfig,
    tracks:
      Array.isArray(raw.tracks) && raw.tracks.length > 0
        ? (raw.tracks as ConferenceTrackContract[])
        : defaults.tracks,
    timelines:
      Array.isArray(raw.timelines) && raw.timelines.length > 0
        ? (raw.timelines as TimelineContract[])
        : defaults.timelines,
    specialPrograms:
      Array.isArray(raw.specialPrograms) && raw.specialPrograms.length > 0
        ? (raw.specialPrograms as SpecialProgramContract[])
        : defaults.specialPrograms,
    updatedAt: toIsoString(raw.updatedAt, defaults.updatedAt),
    seededAt: toIsoString(raw.seededAt, defaults.seededAt),
  };
}

function toLegacyConferenceSettings(
  siteConfig: SiteConfigDocument["siteConfig"]
): ConferenceSettings {
  return {
    nameEn: siteConfig.nameEn,
    nameAr: siteConfig.nameAr,
    edition: siteConfig.edition,
    taglineEn: siteConfig.taglineEn,
    taglineAr: siteConfig.taglineAr,
    hostEn: siteConfig.hostEn,
    hostAr: siteConfig.hostAr,
    startDate: siteConfig.startDate,
    endDate: siteConfig.endDate,
    venueNameEn: siteConfig.venueNameEn,
    venueNameAr: siteConfig.venueNameAr,
    venueCityEn: siteConfig.venueCityEn,
    venueCityAr: siteConfig.venueCityAr,
    contactEmail: siteConfig.contactEmail,
    secretariatEmail: siteConfig.secretariatEmail,
    isRegistrationOpen: siteConfig.isRegistrationOpen,
    isSubmissionOpen: siteConfig.isSubmissionOpen,
    maxPaperSizeMb: siteConfig.maxPaperSizeMb,
    maxIdDocumentSizeMb: siteConfig.maxIdDocumentSizeMb,
    blindReviewEnabled: siteConfig.blindReviewEnabled,
  };
}

export class FirebaseSettingsService implements ISettingsService {
  /**
   * Seeds Firestore `configs/site` with the authoritative E4S 2027 configuration,
   * tracks, timelines, and special programs if missing (or when `force` is true).
   */
  async seedSiteConfig(force: boolean = false): Promise<SiteConfigDocument> {
    const { db } = requireFirebaseServices();
    const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);

    if (!force) {
      const existing = await getDoc(siteRef);
      if (existing.exists()) {
        return normalizeSiteConfigDocument(existing.data() as Record<string, unknown>);
      }
    }

    const seedDoc = buildDefaultSiteConfigDocument();
    await setDoc(siteRef, {
      ...seedDoc,
      updatedAt: serverTimestamp(),
      seededAt: serverTimestamp(),
    });

    return seedDoc;
  }

  /**
   * Reads `configs/site` from Firestore.
   * Falls back cleanly to defaults if Firestore is unconfigured or unseeded.
   */
  async getSiteConfigDocument(options?: {
    seedIfMissing?: boolean;
  }): Promise<SiteConfigDocument> {
    const db = getFirebaseFirestore();
    if (!db) {
      return buildDefaultSiteConfigDocument();
    }

    try {
      const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);
      const snap = await getDoc(siteRef);

      if (snap.exists()) {
        return normalizeSiteConfigDocument(snap.data() as Record<string, unknown>);
      }

      if (options?.seedIfMissing) {
        try {
          return await this.seedSiteConfig(false);
        } catch (seedError) {
          // Public readers cannot write configs/site under Firestore security rules
          console.warn(
            "[FirebaseSettingsService] Auto-seed skipped (requires admin write access):",
            seedError
          );
        }
      }

      return buildDefaultSiteConfigDocument();
    } catch (error) {
      console.warn(
        "[FirebaseSettingsService] Failed to read configs/site, using fallback defaults:",
        error
      );
      return buildDefaultSiteConfigDocument();
    }
  }

  async getTracks(): Promise<ConferenceTrackContract[]> {
    const docData = await this.getSiteConfigDocument();
    return docData.tracks;
  }

  async getTimelines(): Promise<TimelineContract[]> {
    const docData = await this.getSiteConfigDocument();
    return docData.timelines;
  }

  async getSpecialPrograms(): Promise<SpecialProgramContract[]> {
    const docData = await this.getSiteConfigDocument();
    return docData.specialPrograms;
  }

  async updateTracks(
    tracks: ConferenceTrackContract[]
  ): Promise<ConferenceTrackContract[]> {
    const { db } = requireFirebaseServices();
    const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);
    const current = await this.getSiteConfigDocument();
    const nextDoc: SiteConfigDocument = {
      ...current,
      tracks,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(
      siteRef,
      {
        ...nextDoc,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return tracks;
  }

  async updateTimelines(timelines: TimelineContract[]): Promise<TimelineContract[]> {
    const { db } = requireFirebaseServices();
    const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);
    const current = await this.getSiteConfigDocument();
    const nextDoc: SiteConfigDocument = {
      ...current,
      timelines,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(
      siteRef,
      {
        ...nextDoc,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return timelines;
  }

  async updateSpecialPrograms(
    specialPrograms: SpecialProgramContract[]
  ): Promise<SpecialProgramContract[]> {
    const { db } = requireFirebaseServices();
    const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);
    const current = await this.getSiteConfigDocument();
    const nextDoc: SiteConfigDocument = {
      ...current,
      specialPrograms,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(
      siteRef,
      {
        ...nextDoc,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return specialPrograms;
  }

  async getSettings(): Promise<ConferenceSettings> {
    const docData = await this.getSiteConfigDocument();
    return toLegacyConferenceSettings(docData.siteConfig);
  }

  async updateSettings(
    settings: Partial<ConferenceSettings>
  ): Promise<ConferenceSettings> {
    const { db } = requireFirebaseServices();
    const siteRef = doc(db, CONFIGS_COLLECTION, SITE_DOC_ID);
    const current = await this.getSiteConfigDocument();

    const mergedSiteConfig: SiteConfigDocument["siteConfig"] = {
      ...current.siteConfig,
      ...settings,
    };

    await setDoc(
      siteRef,
      {
        ...current,
        siteConfig: mergedSiteConfig,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return toLegacyConferenceSettings(mergedSiteConfig);
  }

  async getEmailTemplates(): Promise<EmailTemplate[]> {
    const db = getFirebaseFirestore();
    if (!db) {
      return DEFAULT_E4S_EMAIL_TEMPLATES;
    }

    try {
      const tplRef = doc(db, CONFIGS_COLLECTION, EMAIL_TEMPLATES_DOC_ID);
      const snap = await getDoc(tplRef);
      if (snap.exists()) {
        const data = snap.data() as { templates?: EmailTemplate[] };
        if (Array.isArray(data.templates) && data.templates.length > 0) {
          return data.templates;
        }
      }
      return DEFAULT_E4S_EMAIL_TEMPLATES;
    } catch (error) {
      console.warn(
        "[FirebaseSettingsService] Failed to read email templates, using defaults:",
        error
      );
      return DEFAULT_E4S_EMAIL_TEMPLATES;
    }
  }

  async updateEmailTemplate(
    id: string,
    updated: Partial<EmailTemplate>
  ): Promise<EmailTemplate> {
    const { db } = requireFirebaseServices();
    const templates = await this.getEmailTemplates();
    const idx = templates.findIndex((t) => t.id === id);
    if (idx === -1) {
      throw new Error("Template not found");
    }

    const nextTemplates = [...templates];
    nextTemplates[idx] = { ...nextTemplates[idx], ...updated };

    const tplRef = doc(db, CONFIGS_COLLECTION, EMAIL_TEMPLATES_DOC_ID);
    await setDoc(
      tplRef,
      {
        templates: nextTemplates,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return nextTemplates[idx];
  }
}

export const firebaseSettingsService = new FirebaseSettingsService();
