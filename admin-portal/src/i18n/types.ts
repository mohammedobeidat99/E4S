/**
 * E4S International Conference 2027 — Localization Types & Contracts
 */

export type Locale = "en" | "ar";

export type Direction = "rtl" | "ltr";

export interface TranslationEntry {
  en: string;
  ar: string;
}

export interface Translations {
  [key: string]: TranslationEntry;
}

export interface LocaleTypographyClasses {
  /** Base body font family, line-height, and letter-spacing for active locale */
  body: string;
  /** Heading / display typography classes safe for Arabic diacritics and Latin tracking */
  display: string;
  /** Compact UI label / badge typography classes */
  label: string;
  /** Tabular numeric / date / code typography classes */
  numeric: string;
  /** Semantic text alignment class */
  textAlign: string;
}

export interface LocalizedTrackData {
  id: "energy" | "engineering" | "environment" | "sustainability";
  code: string;
  titleKey: string;
  descriptionKey: string;
  topicKeys: readonly string[];
}

export interface LocalizedProgramData {
  id: "international_research" | "startup_challenge" | "student_challenge";
  titleKey: string;
  descriptionKey: string;
}

export interface LocalizedMilestoneData {
  id: string;
  date: string;
  dateDisplayKey: string;
  labelKey: string;
  deadlineType?: "submission_open" | "submission_close" | "notification" | "camera_ready" | "event";
}

export interface LocalizedTimelineData {
  id: "authors" | "sponsors" | "exhibitors";
  titleKey: string;
  milestones: LocalizedMilestoneData[];
}
