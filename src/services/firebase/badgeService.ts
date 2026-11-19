import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  AttendeeBadgeContract,
  CheckInLogEntry,
  BadgeCategory,
  generateBadgeQrPayload,
  parseBadgeQrPayload,
} from "@/contracts/badges";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";

const BADGES_COLLECTION = "badges";
const CHECKIN_LOGS_COLLECTION = "checkin_logs";

export class FirebaseBadgeService {
  private seeded = false;

  private async ensureSeeded(initialBadges: AttendeeBadgeContract[]): Promise<void> {
    if (this.seeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snap = await getDocs(collection(db, BADGES_COLLECTION));
      if (snap.empty) {
        for (const b of initialBadges) {
          await setDoc(doc(db, BADGES_COLLECTION, b.badgeId), b);
        }
      }
      this.seeded = true;
    } catch (err) {
      console.warn("ensureSeeded badges error:", err);
    }
  }

  async getAllBadges(initialBadges: AttendeeBadgeContract[]): Promise<AttendeeBadgeContract[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return initialBadges;

    await this.ensureSeeded(initialBadges);

    try {
      const snap = await getDocs(collection(db, BADGES_COLLECTION));
      if (snap.empty) return initialBadges;
      return snap.docs.map((d) => d.data() as AttendeeBadgeContract);
    } catch (err) {
      console.error("FirebaseBadgeService.getAllBadges error:", err);
      return initialBadges;
    }
  }

  async getBadgeById(badgeId: string, initialBadges: AttendeeBadgeContract[]): Promise<AttendeeBadgeContract | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const snap = await getDoc(doc(db, BADGES_COLLECTION, badgeId));
      if (snap.exists()) return snap.data() as AttendeeBadgeContract;
      return null;
    } catch {
      return null;
    }
  }

  async executeCheckIn(
    params: {
      badgeIdentifier: string;
      gateName: string;
      operatorUid: string;
      deviceType?: CheckInLogEntry["deviceType"];
    },
    initialBadges: AttendeeBadgeContract[]
  ): Promise<{
    success: boolean;
    message: string;
    badge?: AttendeeBadgeContract;
    isDuplicate?: boolean;
  }> {
    const parsed = parseBadgeQrPayload(params.badgeIdentifier);
    if (!parsed.valid || !parsed.badgeId) {
      return { success: false, message: parsed.error || "Unrecognized badge credential or QR code." };
    }

    const db = getFirebaseFirestore();
    const badges = await this.getAllBadges(initialBadges);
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

    if (db) {
      await updateDoc(doc(db, BADGES_COLLECTION, badge.badgeId), {
        isCheckedIn: true,
        checkedInAt: badge.checkedInAt,
        gateCheckedIn: badge.gateCheckedIn,
      });
      await setDoc(doc(db, CHECKIN_LOGS_COLLECTION, logEntry.id), logEntry);
    }

    await auditService.logAction({
      action: "onsite_checkin",
      actorId: params.operatorUid,
      actorName: "Gate Operator",
      actorRole: "staff",
      targetId: badge.userId,
      targetName: badge.fullName,
      targetType: "user",
      details: {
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

  async getCheckInLogs(): Promise<CheckInLogEntry[]> {
    const db = getFirebaseFirestore();
    if (!db) return [];

    try {
      const snap = await getDocs(collection(db, CHECKIN_LOGS_COLLECTION));
      const logs = snap.docs.map((d) => d.data() as CheckInLogEntry);
      return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    } catch {
      return [];
    }
  }
}

export const firebaseBadgeService = new FirebaseBadgeService();
