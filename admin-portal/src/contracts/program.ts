/**
 * E4S International Conference 2027 — Program, Sessions & Innovation Challenges Contracts
 * Owned by: Solution Architect
 * 
 * Defines conference schedule slots, halls, session assignments,
 * iCalendar (.ics) exports, and Startup & Student Innovation Challenges.
 */

import { E4STrackId } from "./submissions";

export type SessionType =
  | "keynote"
  | "plenary"
  | "technical_session"
  | "poster_session"
  | "startup_pitch"
  | "student_competition"
  | "panel"
  | "ceremony"
  | "networking";

export interface ConferenceHall {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  buildingEn: string;
  buildingAr: string;
  capacity: number;
  features: string[]; // e.g. ["Live Streaming", "Dual Projectors", "Poster Boards"]
}

export interface ProgramDayConfig {
  day: number;
  date: string; // YYYY-MM-DD
  displayDate: string; // e.g. "June 15, 2027"
  label: string; // e.g. "Day 1: Tuesday, June 15, 2027"
  subtitle: string; // e.g. "Opening Plenary, Energy & Engineering Tracks, Startup Pitches"
}

export interface ProgramPageConfig {
  comingSoonMode: boolean;
  comingSoonTitle: string;
  comingSoonSubtitle: string;
  pageBadge: string;
  pageTitle: string;
  pageSubtitle: string;
  days: ProgramDayConfig[];
  updatedAt?: string;
}

export const DEFAULT_PROGRAM_CONFIG: ProgramPageConfig = {
  comingSoonMode: false,
  comingSoonTitle: "Conference Program Coming Soon",
  comingSoonSubtitle:
    "The official E4S International Conference 2027 technical program, keynote schedule, and session timetable are currently being finalized by our Scientific Committee. Please check back soon for the complete schedule.",
  pageBadge: "OFFICIAL CONFERENCE SCHEDULE",
  pageTitle: "Conference Program & Sessions",
  pageSubtitle:
    "Two full days of visionary keynotes, peer-reviewed technical tracks, and innovation challenges at North Carolina A&T State University, Greensboro, NC, USA.",
  days: [
    {
      day: 1,
      date: "2027-06-15",
      displayDate: "June 15, 2027",
      label: "Day 1: Tuesday, June 15, 2027",
      subtitle: "Opening Plenary, Energy & Engineering Tracks, Startup Pitches",
    },
    {
      day: 2,
      date: "2027-06-16",
      displayDate: "June 16, 2027",
      label: "Day 2: Wednesday, June 16, 2027",
      subtitle: "Environment & Sustainability Tracks, Student Posters, Awards",
    },
  ],
};

export interface ProgramSessionContract {
  id: string;
  day: number;
  date: string;
  startTime: string; // "09:00"
  endTime: string;   // "10:30"
  titleEn: string;
  titleAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  type: SessionType;
  trackId: E4STrackId | "multidisciplinary";
  hallId: string;
  hallNameEn?: string;
  hallNameAr?: string;
  chairName?: string;
  chairAffiliation?: string;
  speakers?: Array<{
    id: string;
    name: string;
    affiliation: string;
    role: "keynote" | "speaker" | "panelist";
  }>;
  assignedPaperIds: string[];
}

export interface StartupChallengeSubmission {
  id: string;
  ventureName: string;
  leadFounderName: string;
  email: string;
  country: string;
  track: E4STrackId;
  stage: "idea" | "prototype" | "mvp" | "commercialized";
  oneLinerEn: string;
  oneLinerAr?: string;
  executiveSummary: string;
  pitchDeckUrl?: string;
  pitchDeckFileName?: string;
  scores: {
    marketFit: number;          // 1 - 5 (Weight: 25%)
    technologyInnovation: number;// 1 - 5 (Weight: 25%)
    sustainabilityImpact: number;// 1 - 5 (Weight: 30%)
    executionTeam: number;       // 1 - 5 (Weight: 20%)
  };
  weightedScore?: number; // 0 - 100
  status: "submitted" | "under_review" | "shortlisted_finalist" | "winner" | "not_selected";
  evaluatorNotes?: string;
  assignedPitchSlotId?: string;
}

export interface StudentChallengeSubmission {
  id: string;
  studentName: string;
  email: string;
  university: string;
  degreeLevel: "undergraduate" | "masters" | "phd";
  expectedGraduation: string;
  advisorName?: string;
  projectTitle: string;
  track: E4STrackId;
  abstract: string;
  posterFileUrl?: string;
  posterFileName?: string;
  scores: {
    academicRigor: number;        // 1 - 5 (Weight: 25%)
    creativity: number;           // 1 - 5 (Weight: 25%)
    sustainabilitySolution: number;// 1 - 5 (Weight: 30%)
    presentationQuality: number;  // 1 - 5 (Weight: 20%)
  };
  weightedScore?: number; // 0 - 100
  status: "submitted" | "under_review" | "shortlisted_finalist" | "winner" | "not_selected";
  evaluatorNotes?: string;
}

export const E4S_CONFERENCE_HALLS: ConferenceHall[] = [
  {
    id: "hall-auditorium",
    code: "AUD-01",
    nameEn: "Grand Academic Auditorium",
    nameAr: "المدرج الأكاديمي الرئيسي",
    buildingEn: "Student Center Complex",
    buildingAr: "مجمع مركز الطلاب",
    capacity: 650,
    features: ["4K Broadcast", "Simultaneous Interpretation", "Stage Podium"],
  },
  {
    id: "hall-a",
    code: "HALL-A",
    nameEn: "Hall A (Energy & CleanTech)",
    nameAr: "قاعة أ (الطاقة والتقنيات النظيفة)",
    buildingEn: "McNair Hall of Engineering",
    buildingAr: "مبنى ماكنير للهندسة",
    capacity: 220,
    features: ["Dual Displays", "Surround Audio", "Audience Q&A Mics"],
  },
  {
    id: "hall-b",
    code: "HALL-B",
    nameEn: "Hall B (Engineering & Sustainability)",
    nameAr: "قاعة ب (الهندسة والتنمية المستدامة)",
    buildingEn: "McNair Hall of Engineering",
    buildingAr: "مبنى ماكنير للهندسة",
    capacity: 220,
    features: ["Interactive Whiteboards", "Recording Rig", "Smart Podium"],
  },
  {
    id: "hall-atrium",
    code: "ATRIUM",
    nameEn: "Innovation Showcase Atrium",
    nameAr: "بهو عرض الابتكارات والمشاريع",
    buildingEn: "Research & Innovation Pavilion",
    buildingAr: "جناح الأبحاث والابتكار",
    capacity: 400,
    features: ["Pitch Stage", "Exhibition Booths", "Poster Displays"],
  },
];

/**
 * Calculates weighted score for Startup Challenge (0-100)
 */
export function calculateStartupScore(scores: StartupChallengeSubmission["scores"]): number {
  const weighted = 
    (scores.marketFit * 0.25) +
    (scores.technologyInnovation * 0.25) +
    (scores.sustainabilityImpact * 0.30) +
    (scores.executionTeam * 0.20);
  return Math.round(((weighted - 1) / 4) * 100);
}

/**
 * Calculates weighted score for Student Challenge (0-100)
 */
export function calculateStudentScore(scores: StudentChallengeSubmission["scores"]): number {
  const weighted = 
    (scores.academicRigor * 0.25) +
    (scores.creativity * 0.25) +
    (scores.sustainabilitySolution * 0.30) +
    (scores.presentationQuality * 0.20);
  return Math.round(((weighted - 1) / 4) * 100);
}

/**
 * Generates an RFC 5545 compliant iCalendar (.ics) string for a session
 */
export function generateIcsCalendar(session: {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  location: string;
}): string {
  const formatDateToIcs = (dateStr: string, timeStr: string) => {
    const cleanDate = dateStr.replace(/-/g, "");
    const cleanTime = timeStr.replace(/:/g, "") + "00";
    return `${cleanDate}T${cleanTime}Z`;
  };

  const dtStart = formatDateToIcs(session.date, session.startTime);
  const dtEnd = formatDateToIcs(session.date, session.endTime);
  const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//E4S Conference 2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:e4s-2027-${session.id}@e4s-conference.org`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${session.title}`,
    `DESCRIPTION:${(session.description || "E4S International Conference 2027 Session").replace(/\n/g, "\\n")}`,
    `LOCATION:${session.location}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
