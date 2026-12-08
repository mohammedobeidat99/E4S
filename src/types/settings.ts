export interface ConferenceTrack {
  id: string;
  code: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  topicsEn: string[];
  topicsAr: string[];
  chairName: string;
  chairAffiliation: string;
}

export interface ImportantDate {
  id: string;
  titleEn: string;
  titleAr: string;
  itemsEn?: string[];
  date: string;
  isPassed: boolean;
  isCritical?: boolean;
}

export interface SessionSlot {
  id: string;
  day: number; // 1, 2, 3
  date: string;
  startTime: string;
  endTime: string;
  titleEn: string;
  titleAr: string;
  roomEn: string;
  roomAr: string;
  trackId?: string;
  speakers?: string[];
  paperIds?: string[];
  type: "keynote" | "technical_session" | "workshop" | "panel" | "break" | "ceremony";
}

export interface EmailTemplate {
  id: string;
  triggerEvent: string;
  subjectEn: string;
  subjectAr: string;
  bodyTemplateEn: string;
  bodyTemplateAr: string;
  availablePlaceholders: string[];
}

export interface ConferenceSettings {
  nameEn: string;
  nameAr: string;
  edition: string;
  taglineEn: string;
  taglineAr: string;
  hostEn?: string;
  hostAr?: string;
  startDate: string;
  endDate: string;
  venueNameEn: string;
  venueNameAr: string;
  venueCityEn: string;
  venueCityAr: string;
  contactEmail: string;
  secretariatEmail: string;
  contactPhone?: string;
  officeHours?: string;
  isRegistrationOpen: boolean;
  isSubmissionOpen: boolean;
  maxPaperSizeMb: number;
  maxIdDocumentSizeMb: number;
  blindReviewEnabled: boolean;
}
