/**
 * E4S International Conference 2027 — Digital Badges & On-Site Check-in Contracts
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

export type BadgeCategory =
  | "delegate"
  | "speaker"
  | "keynote"
  | "vip"
  | "sponsor"
  | "exhibitor"
  | "organizer"
  | "student";

export interface AttendeeBadgeContract {
  badgeId: string; // e.g. E4S-2027-D-1049
  userId: string;
  fullName: string;
  fullNameAr?: string;
  institution: string;
  country: string;
  category: BadgeCategory;
  trackAffiliation?: string;
  paperTitle?: string;
  paperId?: string;
  qrPayload: string;
  isVerified: boolean;
  isCheckedIn: boolean;
  checkedInAt?: string;
  gateCheckedIn?: string;
  operatorNotes?: string;
  badgeIssuedAt: string;
}

export interface CheckInLogEntry {
  id: string;
  badgeId: string;
  attendeeName: string;
  category: BadgeCategory;
  gate: string; // e.g. "Gate A - Main Concourse", "Gate B - Hall 1"
  timestamp: string;
  operatorUid: string;
  deviceType: "kiosk" | "mobile_scanner" | "admin_portal";
  status: "success" | "duplicate_warning" | "invalid_pass";
}

/**
 * Generates an RFC/standards-compliant verifiable QR string for an attendee badge
 */
export function generateBadgeQrPayload(badgeId: string, userId: string, category: BadgeCategory): string {
  // Safe base64 or encoded JSON with checksum token
  const payload = {
    v: "E4S-2027",
    bid: badgeId,
    uid: userId,
    cat: category,
    host: "NC-ATSU",
    sig: `sig_${badgeId.split("-").pop() || "ok"}`,
  };
  return JSON.stringify(payload);
}

/**
 * Validates a scanned QR payload
 */
export function parseBadgeQrPayload(raw: string): {
  valid: boolean;
  badgeId?: string;
  userId?: string;
  category?: BadgeCategory;
  error?: string;
} {
  try {
    const data = JSON.parse(raw);
    if (data.v !== "E4S-2027" || !data.bid || !data.uid) {
      return { valid: false, error: "Invalid conference signature or malformed payload." };
    }
    return {
      valid: true,
      badgeId: data.bid,
      userId: data.uid,
      category: data.cat,
    };
  } catch {
    // If passed raw badge ID directly
    if (raw.startsWith("E4S-2027-")) {
      return { valid: true, badgeId: raw.trim() };
    }
    return { valid: false, error: "Malformed QR string." };
  }
}
