import type {
  Direction,
  Locale,
  LocaleTypographyClasses,
  LocalizedProgramData,
  LocalizedTimelineData,
  LocalizedTrackData,
  Translations,
} from "./types";
import { CONFERENCE_DICTIONARY } from "./dictionaries/conference";
import { PLATFORM_DICTIONARY } from "./dictionaries/platform";
import type { UserRole } from "@/contracts/user";

export * from "./types";
export { CONFERENCE_DICTIONARY } from "./dictionaries/conference";
export { PLATFORM_DICTIONARY } from "./dictionaries/platform";

export const LOCALE_STORAGE_KEY = "e4s_locale";

export const DICTIONARY: Translations = {
  ...CONFERENCE_DICTIONARY,
  ...PLATFORM_DICTIONARY,
};

export function isRtlLocale(locale: Locale): boolean {
  return locale === "ar";
}

export function getDirection(locale: Locale): Direction {
  return isRtlLocale(locale) ? "rtl" : "ltr";
}

/**
 * Bidirectional typography helper returning locale-appropriate Tailwind classes.
 * Prevents letter-spacing clipping on Arabic glyphs and applies balanced leading.
 */
export function getTypographyClasses(locale: Locale): LocaleTypographyClasses {
  if (locale === "ar") {
    return {
      body: "font-arabic leading-[1.8] tracking-normal",
      display: "font-arabicDisplay font-bold leading-[1.45] tracking-normal",
      label: "font-arabic font-semibold tracking-normal",
      numeric: "font-mono tabular-nums [direction:ltr]",
      textAlign: "text-right",
    };
  }

  return {
    body: "font-sans leading-relaxed",
    display: "font-display font-bold leading-tight tracking-tight",
    label: "font-sans font-semibold tracking-wide",
    numeric: "font-mono tabular-nums",
    textAlign: "text-left",
  };
}

export function hasTranslationKey(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(DICTIONARY, key);
}

/**
 * Resolves a dictionary key for the active locale with optional `{{var}}` interpolation.
 */
export function translate(
  key: string,
  locale: Locale,
  vars?: Record<string, string | number>
): string {
  const entry = DICTIONARY[key];
  let text = entry ? entry[locale] || entry.en || key : key;

  if (vars) {
    for (const [varKey, varVal] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{\\{\\s*${varKey}\\s*\\}\\}`, "g"), String(varVal));
    }
  }

  return text;
}

/**
 * Authoritative 4 Scientific Tracks & 24 Topic Keys (6 per track).
 */
export const E4S_TRACKS_I18N: readonly LocalizedTrackData[] = [
  {
    id: "energy",
    code: "TRACK 01",
    titleKey: "track.energy.title",
    descriptionKey: "track.energy.description",
    topicKeys: [
      "topic.energy.1",
      "topic.energy.2",
      "topic.energy.3",
      "topic.energy.4",
      "topic.energy.5",
      "topic.energy.6",
    ],
  },
  {
    id: "engineering",
    code: "TRACK 02",
    titleKey: "track.engineering.title",
    descriptionKey: "track.engineering.description",
    topicKeys: [
      "topic.engineering.1",
      "topic.engineering.2",
      "topic.engineering.3",
      "topic.engineering.4",
      "topic.engineering.5",
      "topic.engineering.6",
    ],
  },
  {
    id: "environment",
    code: "TRACK 03",
    titleKey: "track.environment.title",
    descriptionKey: "track.environment.description",
    topicKeys: [
      "topic.environment.1",
      "topic.environment.2",
      "topic.environment.3",
      "topic.environment.4",
      "topic.environment.5",
      "topic.environment.6",
    ],
  },
  {
    id: "sustainability",
    code: "TRACK 04",
    titleKey: "track.sustainability.title",
    descriptionKey: "track.sustainability.description",
    topicKeys: [
      "topic.sustainability.1",
      "topic.sustainability.2",
      "topic.sustainability.3",
      "topic.sustainability.4",
      "topic.sustainability.5",
      "topic.sustainability.6",
    ],
  },
] as const;

/**
 * Authoritative 3 Special Programs.
 */
export const E4S_PROGRAMS_I18N: readonly LocalizedProgramData[] = [
  {
    id: "international_research",
    titleKey: "program.international_research.title",
    descriptionKey: "program.international_research.description",
  },
  {
    id: "startup_challenge",
    titleKey: "program.startup_challenge.title",
    descriptionKey: "program.startup_challenge.description",
  },
  {
    id: "student_challenge",
    titleKey: "program.student_challenge.title",
    descriptionKey: "program.student_challenge.description",
  },
] as const;

/**
 * Authoritative 3 Conference Timelines (Authors, Sponsors, Exhibitors).
 */
export const E4S_TIMELINES_I18N: readonly LocalizedTimelineData[] = [
  {
    id: "authors",
    titleKey: "timeline.authors.title",
    milestones: [
      {
        id: "authors-m1",
        date: "2026-12-15",
        dateDisplayKey: "timeline.authors.m1.date",
        labelKey: "timeline.authors.m1.label",
        deadlineType: "submission_open",
      },
      {
        id: "authors-m2",
        date: "2027-02-15",
        dateDisplayKey: "timeline.authors.m2.date",
        labelKey: "timeline.authors.m2.label",
        deadlineType: "submission_close",
      },
      {
        id: "authors-m3",
        date: "2027-02-20",
        dateDisplayKey: "timeline.authors.m3.date",
        labelKey: "timeline.authors.m3.label",
        deadlineType: "notification",
      },
      {
        id: "authors-m4",
        date: "2027-02-21",
        dateDisplayKey: "timeline.authors.m4.date",
        labelKey: "timeline.authors.m4.label",
        deadlineType: "submission_open",
      },
      {
        id: "authors-m5",
        date: "2027-04-01",
        dateDisplayKey: "timeline.authors.m5.date",
        labelKey: "timeline.authors.m5.label",
        deadlineType: "submission_close",
      },
      {
        id: "authors-m6",
        date: "2027-04-15",
        dateDisplayKey: "timeline.authors.m6.date",
        labelKey: "timeline.authors.m6.label",
        deadlineType: "notification",
      },
      {
        id: "authors-m7",
        date: "2027-05-01",
        dateDisplayKey: "timeline.authors.m7.date",
        labelKey: "timeline.authors.m7.label",
        deadlineType: "camera_ready",
      },
      {
        id: "authors-m8",
        date: "2027-06-15",
        dateDisplayKey: "timeline.authors.m8.date",
        labelKey: "timeline.authors.m8.label",
        deadlineType: "event",
      },
    ],
  },
  {
    id: "sponsors",
    titleKey: "timeline.sponsors.title",
    milestones: [
      {
        id: "sponsors-m1",
        date: "2026-12-15",
        dateDisplayKey: "timeline.sponsors.m1.date",
        labelKey: "timeline.sponsors.m1.label",
        deadlineType: "submission_open",
      },
      {
        id: "sponsors-m2",
        date: "2027-05-20",
        dateDisplayKey: "timeline.sponsors.m2.date",
        labelKey: "timeline.sponsors.m2.label",
        deadlineType: "submission_close",
      },
      {
        id: "sponsors-m3",
        date: "2027-05-20",
        dateDisplayKey: "timeline.sponsors.m3.date",
        labelKey: "timeline.sponsors.m3.label",
        deadlineType: "camera_ready",
      },
      {
        id: "sponsors-m4",
        date: "2027-05-25",
        dateDisplayKey: "timeline.sponsors.m4.date",
        labelKey: "timeline.sponsors.m4.label",
        deadlineType: "submission_close",
      },
      {
        id: "sponsors-m5",
        date: "2027-06-14",
        dateDisplayKey: "timeline.sponsors.m5.date",
        labelKey: "timeline.sponsors.m5.label",
        deadlineType: "event",
      },
      {
        id: "sponsors-m6",
        date: "2027-06-15",
        dateDisplayKey: "timeline.sponsors.m6.date",
        labelKey: "timeline.sponsors.m6.label",
        deadlineType: "event",
      },
    ],
  },
  {
    id: "exhibitors",
    titleKey: "timeline.exhibitors.title",
    milestones: [
      {
        id: "exhibitors-m1",
        date: "2026-12-15",
        dateDisplayKey: "timeline.exhibitors.m1.date",
        labelKey: "timeline.exhibitors.m1.label",
        deadlineType: "submission_open",
      },
      {
        id: "exhibitors-m2",
        date: "2027-05-20",
        dateDisplayKey: "timeline.exhibitors.m2.date",
        labelKey: "timeline.exhibitors.m2.label",
        deadlineType: "submission_close",
      },
      {
        id: "exhibitors-m3",
        date: "2027-05-20",
        dateDisplayKey: "timeline.exhibitors.m3.date",
        labelKey: "timeline.exhibitors.m3.label",
        deadlineType: "camera_ready",
      },
      {
        id: "exhibitors-m4",
        date: "2027-05-25",
        dateDisplayKey: "timeline.exhibitors.m4.date",
        labelKey: "timeline.exhibitors.m4.label",
        deadlineType: "submission_close",
      },
      {
        id: "exhibitors-m5",
        date: "2027-06-14",
        dateDisplayKey: "timeline.exhibitors.m5.date",
        labelKey: "timeline.exhibitors.m5.label",
        deadlineType: "event",
      },
      {
        id: "exhibitors-m6",
        date: "2027-06-15",
        dateDisplayKey: "timeline.exhibitors.m6.date",
        labelKey: "timeline.exhibitors.m6.label",
        deadlineType: "event",
      },
    ],
  },
] as const;

/**
 * Authoritative 11 Role Key Mappings.
 */
export const E4S_ROLE_KEYS: Record<UserRole, { labelKey: string; descriptionKey: string }> = {
  attendee: { labelKey: "role.attendee", descriptionKey: "roleDesc.attendee" },
  author: { labelKey: "role.author", descriptionKey: "roleDesc.author" },
  reviewer: { labelKey: "role.reviewer", descriptionKey: "roleDesc.reviewer" },
  startup_participant: {
    labelKey: "role.startup_participant",
    descriptionKey: "roleDesc.startup_participant",
  },
  student_competitor: {
    labelKey: "role.student_competitor",
    descriptionKey: "roleDesc.student_competitor",
  },
  sponsor: { labelKey: "role.sponsor", descriptionKey: "roleDesc.sponsor" },
  exhibitor: { labelKey: "role.exhibitor", descriptionKey: "roleDesc.exhibitor" },
  speaker: { labelKey: "role.speaker", descriptionKey: "roleDesc.speaker" },
  session_chair: {
    labelKey: "role.session_chair",
    descriptionKey: "roleDesc.session_chair",
  },
  committee_member: {
    labelKey: "role.committee_member",
    descriptionKey: "roleDesc.committee_member",
  },
  administrator: {
    labelKey: "role.administrator",
    descriptionKey: "roleDesc.administrator",
  },
  admin: {
    labelKey: "role.admin",
    descriptionKey: "roleDesc.admin",
  },
};
