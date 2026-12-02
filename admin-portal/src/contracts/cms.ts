/**
 * @file cms.ts
 * Shared CMS contracts for E4S International Conference 2027.
 * Single source of truth for home blocks, dynamic sections, and special programs.
 */

export type HomeBlockId =
  | "hero"
  | "tracks"
  | "special_programs"
  | "speakers"
  | "key_dates"
  | "sponsors"
  | "faq";

export interface HomeBlock {
  id: HomeBlockId;
  order: number;
  isEnabled: boolean;
  nameEn: string;
  nameAr: string;
  badgeEn?: string;
  badgeAr?: string;
  headlineEn?: string;
  headlineAr?: string;
  subtitleEn?: string;
  subtitleAr?: string;
  imageUrl?: string;
  ctaTextEn?: string;
  ctaTextAr?: string;
  ctaUrl?: string;
  customConfig?: Record<string, unknown>;
  updatedAt: string;
  updatedBy: string;
}

export interface CmsSpecialProgramContract {
  id: "international-research" | "startup-challenge" | "student-challenge";
  code: string;
  titleEn: string;
  titleAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  featuresEn: string[];
  featuresAr: string[];
  ctaTextEn: string;
  ctaTextAr: string;
  ctaUrl: string;
  iconName: string;
  order: number;
  isEnabled: boolean;
  updatedAt?: string;
}

export interface TimelineMilestoneContract {
  id: string;
  timelineGroup: "authors" | "sponsors" | "exhibitors";
  titleEn: string;
  titleAr: string;
  date: string;
  displayDateEn: string;
  displayDateAr: string;
  isCritical: boolean;
  order: number;
  automationTrigger?: "open_submissions" | "close_submissions" | "open_reviews" | "close_reviews";
}

export const DEFAULT_HOME_BLOCKS: HomeBlock[] = [
  {
    id: "hero",
    order: 1,
    isEnabled: true,
    nameEn: "Hero Section & Countdown",
    nameAr: "قسم الواجهة الرئيسية والعد التنازلي",
    badgeEn: "North Carolina A&T State University • June 15–16, 2027",
    badgeAr: "جامعة ولاية كارولاينا الشمالية A&T • 15–16 حزيران 2027",
    headlineEn: "E4S International Conference 2027",
    headlineAr: "مؤتمر E4S الدولي 2027",
    subtitleEn: "Ideas • Innovation • Impact",
    subtitleAr: "أفكار • ابتكار • أثر",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "tracks",
    order: 2,
    isEnabled: true,
    nameEn: "The 4 Core Scientific Tracks",
    nameAr: "المسارات العلمية الأربعة",
    badgeEn: "THE 4 CORE PILLARS",
    badgeAr: "المسارات العلمية الأربعة",
    headlineEn: "Conference Scientific Tracks",
    headlineAr: "المسارات العلمية والمحاور البحثية",
    subtitleEn: "Explore our four dedicated tracks covering 24 critical multidisciplinary topics across energy, engineering, environmental stewardship, and sustainability.",
    subtitleAr: "ترحب اللجنة العلمية بتقديم الأوراق البحثية والملخصات عبر 4 مسارات متخصصة تغطي 24 محوراً بحثياً مع تحكيم علمي دقيق.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "special_programs",
    order: 3,
    isEnabled: true,
    nameEn: "Special Programs & Innovation Challenges",
    nameAr: "البرامج الخاصة وتحديات الابتكار",
    badgeEn: "SPECIAL PROGRAMS",
    badgeAr: "برامج وتحديات متميزة",
    headlineEn: "Special Initiatives & Flagship Competitions",
    headlineAr: "المبادرات الخاصة والتحديات الرائدة",
    subtitleEn: "High-impact programs connecting academic researchers, student inventors, and emerging climate-tech startups.",
    subtitleAr: "برامج متخصصة تربط الباحثين الأكاديميين والمبتكرين من الطلاب والشركات الناشئة في مجال الاستدامة.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "speakers",
    order: 4,
    isEnabled: true,
    nameEn: "Featured Keynote Speakers",
    nameAr: "المتحدثون الرئيسيون",
    badgeEn: "DISTINGUISHED SPEAKERS",
    badgeAr: "نخبة المتحدثين",
    headlineEn: "World-Class Keynotes & Visionaries",
    headlineAr: "رواد الفكر والابتكار العالميون",
    subtitleEn: "Hear from leading global experts at the forefront of clean energy, sustainable engineering, and environmental policy.",
    subtitleAr: "استمع إلى نخبة من كبار الخبراء العالميين في مجالات الطاقة النظيفة، والهندسة المستدامة، والسياسات البيئية.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "key_dates",
    order: 5,
    isEnabled: true,
    nameEn: "Important Dates & Timelines",
    nameAr: "المواعيد الهامة والجدول الزمني",
    badgeEn: "IMPORTANT MILESTONES",
    badgeAr: "المواعيد النهائية والجدول الزمني",
    headlineEn: "Important Dates & Submission Deadlines",
    headlineAr: "المواعيد الهامة ومراحل التسليم",
    subtitleEn: "Strict adherence to submission deadlines is required. Dates apply to all four technical tracks.",
    subtitleAr: "يُرجى الالتزام التام بالمواعيد المحددة لضمان استكمال إجراءات التحكيم وإدراج الأبحاث في وقائع المؤتمر.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "sponsors",
    order: 6,
    isEnabled: true,
    nameEn: "Partners & Sponsors",
    nameAr: "الشركاء والرعاة",
    badgeEn: "OUR PARTNERS",
    badgeAr: "شركاء النجاح",
    headlineEn: "Supported by Global Leaders & Universities",
    headlineAr: "بدعم من المؤسسات والجامعات الرائدة",
    subtitleEn: "Proudly hosted by North Carolina A&T State University in collaboration with distinguished partners.",
    subtitleAr: "باستضافة كريمة من جامعة ولاية كارولاينا الشمالية الزراعية والتقنية وبالتعاون مع شركاء التميز.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
  {
    id: "faq",
    order: 7,
    isEnabled: true,
    nameEn: "Frequently Asked Questions",
    nameAr: "الأسئلة الشائعة",
    badgeEn: "FAQ",
    badgeAr: "الأسئلة الشائعة",
    headlineEn: "Frequently Asked Questions",
    headlineAr: "كل ما تود معرفته عن المؤتمر",
    subtitleEn: "Everything you need to know about registration, participation, visas, and peer review.",
    subtitleAr: "إجابات وافية على كافة التساؤلات المتعلقة بالتسجيل، والحضور، والتأشيرات، والتحكيم العلمي.",
    updatedAt: "2026-11-17T00:00:00Z",
    updatedBy: "system_seed",
  },
];
