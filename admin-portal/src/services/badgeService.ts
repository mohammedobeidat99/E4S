/**
 * E4S International Conference 2027 — Digital Badges & On-Site Gate Check-In Service
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

import {
  AttendeeBadgeContract,
  CheckInLogEntry,
  BadgeCategory,
  generateBadgeQrPayload,
  parseBadgeQrPayload,
} from "@/contracts/badges";
import { recordAuditLog } from "./auditService";
import { firebaseBadgeService } from "./firebase/badgeService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_BADGES = "e4s_badges_v1";
const STORAGE_KEY_CHECKIN_LOG = "e4s_checkin_log_v1";

const INITIAL_BADGES: AttendeeBadgeContract[] = [
  {
    badgeId: "E4S-2027-D-1001",
    userId: "usr-demo-author",
    fullName: "Dr. Alexander Wright",
    fullNameAr: "د. ألكسندر رايت",
    institution: "North Carolina A&T State University",
    country: "United States",
    category: "speaker",
    trackAffiliation: "Energy",
    paperTitle: "Solid-State Hydrogen Storage Alloys with High Volumetric Density",
    paperId: "E4S-2027-PAP-0401",
    qrPayload: generateBadgeQrPayload("E4S-2027-D-1001", "usr-demo-author", "speaker"),
    isVerified: true,
    isCheckedIn: true,
    checkedInAt: "2027-06-15T08:14:22Z",
    gateCheckedIn: "Gate A - Main Concourse",
    badgeIssuedAt: "2027-05-15T10:00:00Z",
  },
  {
    badgeId: "E4S-2027-D-1002",
    userId: "usr-demo-del-02",
    fullName: "Elena Rostova",
    fullNameAr: "إيلينا روستوفا",
    institution: "Siemens Energy Global",
    country: "Germany",
    category: "sponsor",
    trackAffiliation: "Energy",
    qrPayload: generateBadgeQrPayload("E4S-2027-D-1002", "usr-demo-del-02", "sponsor"),
    isVerified: true,
    isCheckedIn: false,
    badgeIssuedAt: "2027-05-20T14:30:00Z",
  },
  {
    badgeId: "E4S-2027-D-1003",
    userId: "usr-demo-del-03",
    fullName: "Eng. Tariq Al-Husseini",
    fullNameAr: "م. طارق الحسيني",
    institution: "King Fahd University of Petroleum & Minerals",
    country: "Saudi Arabia",
    category: "delegate",
    trackAffiliation: "Engineering",
    qrPayload: generateBadgeQrPayload("E4S-2027-D-1003", "usr-demo-del-03", "delegate"),
    isVerified: true,
    isCheckedIn: false,
    badgeIssuedAt: "2027-05-22T09:00:00Z",
  },
];

let inMemoryBadges: AttendeeBadgeContract[] = [...INITIAL_BADGES];
let inMemoryCheckInLogs: CheckInLogEntry[] = [];

export async function getAllBadges(): Promise<AttendeeBadgeContract[]> {
  if (isFirebaseConfigured()) {
    return firebaseBadgeService.getAllBadges(INITIAL_BADGES);
  }
  if (typeof window === "undefined") return inMemoryBadges;
  const raw = localStorage.getItem(STORAGE_KEY_BADGES);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_BADGES, JSON.stringify(INITIAL_BADGES));
    return inMemoryBadges;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return inMemoryBadges;
  }
}

export async function getBadgeByUserId(userId: string): Promise<AttendeeBadgeContract | null> {
  const badges = await getAllBadges();
  return badges.find((b) => b.userId === userId) || null;
}

export async function getBadgeById(badgeId: string): Promise<AttendeeBadgeContract | null> {
  if (isFirebaseConfigured()) {
    return firebaseBadgeService.getBadgeById(badgeId, INITIAL_BADGES);
  }
  const badges = await getAllBadges();
  return badges.find((b) => b.badgeId === badgeId) || null;
}

export async function issueBadge(params: {
  userId: string;
  fullName: string;
  fullNameAr?: string;
  institution: string;
  country: string;
  category: BadgeCategory;
  trackAffiliation?: string;
  paperTitle?: string;
  paperId?: string;
}): Promise<AttendeeBadgeContract> {
  const badges = await getAllBadges();
  const existing = badges.find((b) => b.userId === params.userId);
  if (existing) return existing;

  const nextNum = badges.length + 1001;
  const badgeId = `E4S-2027-D-${nextNum}`;
  const qrPayload = generateBadgeQrPayload(badgeId, params.userId, params.category);

  const newBadge: AttendeeBadgeContract = {
    badgeId,
    userId: params.userId,
    fullName: params.fullName,
    fullNameAr: params.fullNameAr,
    institution: params.institution,
    country: params.country,
    category: params.category,
    trackAffiliation: params.trackAffiliation,
    paperTitle: params.paperTitle,
    paperId: params.paperId,
    qrPayload,
    isVerified: true,
    isCheckedIn: false,
    badgeIssuedAt: new Date().toISOString(),
  };

  const updated = [newBadge, ...badges];
  inMemoryBadges = updated;
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_BADGES, JSON.stringify(updated));
  }
  return newBadge;
}

export async function executeCheckIn(params: {
  badgeIdentifier: string; // can be raw badgeId or raw QR payload
  gateName: string;
  operatorUid: string;
  deviceType?: CheckInLogEntry["deviceType"];
}): Promise<{
  success: boolean;
  message: string;
  badge?: AttendeeBadgeContract;
  isDuplicate?: boolean;
}> {
  if (isFirebaseConfigured()) {
    return firebaseBadgeService.executeCheckIn(params, INITIAL_BADGES);
  }
  const parsed = parseBadgeQrPayload(params.badgeIdentifier);
  if (!parsed.valid || !parsed.badgeId) {
    return { success: false, message: parsed.error || "Unrecognized badge credential or QR code." };
  }

  const badges = await getAllBadges();
  const badge = badges.find((b) => b.badgeId === parsed.badgeId);

  if (!badge) {
    return { success: false, message: `Badge ${parsed.badgeId} not found in conference accreditation database.` };
  }

  const isDuplicate = badge.isCheckedIn;
  const now = new Date().toISOString();

  badge.isCheckedIn = true;
  badge.checkedInAt = badge.checkedInAt || now;
  badge.gateCheckedIn = params.gateName;

  const logEntry: CheckInLogEntry = {
    id: `chk-${Date.now()}`,
    badgeId: badge.badgeId,
    attendeeName: badge.fullName,
    category: badge.category,
    gate: params.gateName,
    timestamp: now,
    operatorUid: params.operatorUid,
    deviceType: params.deviceType || "admin_portal",
    status: isDuplicate ? "duplicate_warning" : "success",
  };
  inMemoryCheckInLogs.unshift(logEntry);

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_BADGES, JSON.stringify(badges));

    const rawLogs = localStorage.getItem(STORAGE_KEY_CHECKIN_LOG);
    const logs: CheckInLogEntry[] = rawLogs ? JSON.parse(rawLogs) : [];
    logs.unshift(logEntry);
    localStorage.setItem(STORAGE_KEY_CHECKIN_LOG, JSON.stringify(logs));
  }

  recordAuditLog({
    action: "update",
    actorId: params.operatorUid,
    actorName: "Gate Operator",
    actorRole: "staff",
    targetType: "user",
    targetId: badge.userId,
    details: {
      action: "onsite_checkin",
      badgeId: badge.badgeId,
      gate: params.gateName,
      isDuplicate,
    },
  });

  return {
    success: true,
    message: isDuplicate
      ? `Badge ${badge.badgeId} was ALREADY checked in previously at ${badge.checkedInAt}. Check-in logged.`
      : `Welcome ${badge.fullName}! Successfully checked in at ${params.gateName}.`,
    badge,
    isDuplicate,
  };
}

export async function getCheckInLogs(): Promise<CheckInLogEntry[]> {
  if (isFirebaseConfigured()) {
    return firebaseBadgeService.getCheckInLogs();
  }
  if (typeof window === "undefined") return inMemoryCheckInLogs;
  const raw = localStorage.getItem(STORAGE_KEY_CHECKIN_LOG);
  return raw ? JSON.parse(raw) : inMemoryCheckInLogs;
}
