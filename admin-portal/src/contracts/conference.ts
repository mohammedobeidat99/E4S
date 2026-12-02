/**
 * E4S 2027 Conference Platform — Conference Constants & Data Contracts
 * Owned by: Solution Architect
 */

export interface TrackTopic {
  id: string;
  nameEn: string;
  nameAr: string;
}

export interface ConferenceTrackContract {
  id: "energy" | "engineering" | "environment" | "sustainability";
  code: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  iconName: "energy" | "engineering" | "environment" | "sustainability";
  topics: TrackTopic[];
  chairName?: string;
  chairAffiliation?: string;
}

export interface MilestoneContract {
  id: string;
  date: string; // ISO format YYYY-MM-DD or display string
  actionEn: string;
  actionAr: string;
  deadlineType?: "submission_open" | "submission_close" | "notification" | "camera_ready" | "event";
  automationKey?: string;
  isCompleted?: boolean;
}

export interface TimelineContract {
  id: "authors" | "sponsors" | "exhibitors";
  titleEn: string;
  titleAr: string;
  milestones: MilestoneContract[];
}

export interface SpecialProgramContract {
  id: "international_research" | "startup_challenge" | "student_challenge";
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  iconName: "research" | "startup" | "student";
}

export interface ConferenceSettingsContract {
  nameEn: string;
  nameAr: string;
  meaningEn: string;
  meaningAr: string;
  edition: string;
  taglineEn: string;
  taglineAr: string;
  hostEn: string;
  hostAr: string;
  startDate: string; // 2027-06-15
  endDate: string;   // 2027-06-16
  venueNameEn: string;
  venueNameAr: string;
  venueCityEn: string;
  venueCityAr: string;
  contactEmail: string;
  isRegistrationOpen: boolean;
  isSubmissionOpen: boolean;
  blindReviewEnabled: boolean;
  maxPaperSizeMb: number;
  maxIdDocumentSizeMb: number;
}
