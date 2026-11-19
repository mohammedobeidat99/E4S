import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  StartupChallengeSubmission,
  StudentChallengeSubmission,
  calculateStartupScore,
  calculateStudentScore,
} from "@/contracts/program";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";
import { INITIAL_STARTUP_ENTRIES, INITIAL_STUDENT_ENTRIES } from "@/services/challengesService";

const STARTUPS_COLLECTION = "startup_challenges";
const STUDENTS_COLLECTION = "student_challenges";

export class FirebaseChallengesService {
  private seeded = false;

  private async ensureSeeded(): Promise<void> {
    if (this.seeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snapS = await getDocs(collection(db, STARTUPS_COLLECTION));
      if (snapS.empty) {
        for (const entry of INITIAL_STARTUP_ENTRIES) {
          await setDoc(doc(db, STARTUPS_COLLECTION, entry.id), entry);
        }
      }
      const snapStu = await getDocs(collection(db, STUDENTS_COLLECTION));
      if (snapStu.empty) {
        for (const entry of INITIAL_STUDENT_ENTRIES) {
          await setDoc(doc(db, STUDENTS_COLLECTION, entry.id), entry);
        }
      }
      this.seeded = true;
    } catch (err) {
      console.warn("ensureSeeded challenges error:", err);
    }
  }

  // STARTUPS
  async listStartupEntries(): Promise<StartupChallengeSubmission[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return INITIAL_STARTUP_ENTRIES;

    await this.ensureSeeded();

    try {
      const snap = await getDocs(collection(db, STARTUPS_COLLECTION));
      if (snap.empty) return INITIAL_STARTUP_ENTRIES;
      return snap.docs.map((d) => d.data() as StartupChallengeSubmission);
    } catch (err) {
      console.error("FirebaseChallengesService.listStartupEntries error:", err);
      return INITIAL_STARTUP_ENTRIES;
    }
  }

  async getStartupEntry(id: string): Promise<StartupChallengeSubmission | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const dSnap = await getDoc(doc(db, STARTUPS_COLLECTION, id));
      return dSnap.exists() ? (dSnap.data() as StartupChallengeSubmission) : null;
    } catch {
      return null;
    }
  }

  async submitStartupEntry(data: Omit<StartupChallengeSubmission, "id" | "scores" | "status">): Promise<StartupChallengeSubmission> {
    const db = getFirebaseFirestore();
    const id = `sc-${Date.now().toString(36)}`;
    const newEntry: StartupChallengeSubmission = {
      ...data,
      id,
      scores: { marketFit: 3, technologyInnovation: 3, sustainabilityImpact: 3, executionTeam: 3 },
      weightedScore: 50,
      status: "submitted",
    };

    if (db) {
      await setDoc(doc(db, STARTUPS_COLLECTION, id), newEntry);
    }

    await auditService.logAction({
      action: "startup_challenge_submitted",
      actorId: "usr-startup",
      actorName: newEntry.leadFounderName,
      actorRole: "participant",
      targetId: id,
      targetName: newEntry.ventureName,
      targetType: "challenge_entry",
    });

    return newEntry;
  }

  async scoreStartupEntry(
    id: string,
    scores: StartupChallengeSubmission["scores"],
    evaluatorNotes?: string,
    statusOverride?: StartupChallengeSubmission["status"]
  ): Promise<StartupChallengeSubmission> {
    const db = getFirebaseFirestore();
    const weightedScore = calculateStartupScore(scores);
    const updates: Partial<StartupChallengeSubmission> = {
      scores,
      weightedScore,
      evaluatorNotes,
      status: statusOverride || (weightedScore >= 75 ? "shortlisted_finalist" : "under_review"),
    };

    if (db) {
      await updateDoc(doc(db, STARTUPS_COLLECTION, id), updates);
    }

    const current = await this.getStartupEntry(id);
    return { ...(current || ({} as StartupChallengeSubmission)), ...updates } as StartupChallengeSubmission;
  }

  async assignPitchSlot(id: string, pitchSlotId: string): Promise<StartupChallengeSubmission> {
    const db = getFirebaseFirestore();
    if (db) {
      await updateDoc(doc(db, STARTUPS_COLLECTION, id), { assignedPitchSlotId: pitchSlotId });
    }
    const current = await this.getStartupEntry(id);
    return { ...(current || ({} as StartupChallengeSubmission)), assignedPitchSlotId: pitchSlotId } as StartupChallengeSubmission;
  }

  // STUDENTS
  async listStudentEntries(): Promise<StudentChallengeSubmission[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return INITIAL_STUDENT_ENTRIES;

    await this.ensureSeeded();

    try {
      const snap = await getDocs(collection(db, STUDENTS_COLLECTION));
      if (snap.empty) return INITIAL_STUDENT_ENTRIES;
      return snap.docs.map((d) => d.data() as StudentChallengeSubmission);
    } catch (err) {
      console.error("FirebaseChallengesService.listStudentEntries error:", err);
      return INITIAL_STUDENT_ENTRIES;
    }
  }

  async getStudentEntry(id: string): Promise<StudentChallengeSubmission | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const dSnap = await getDoc(doc(db, STUDENTS_COLLECTION, id));
      return dSnap.exists() ? (dSnap.data() as StudentChallengeSubmission) : null;
    } catch {
      return null;
    }
  }

  async submitStudentEntry(data: Omit<StudentChallengeSubmission, "id" | "scores" | "status">): Promise<StudentChallengeSubmission> {
    const db = getFirebaseFirestore();
    const id = `stu-${Date.now().toString(36)}`;
    const newEntry: StudentChallengeSubmission = {
      ...data,
      id,
      scores: { academicRigor: 3, creativity: 3, sustainabilitySolution: 3, presentationQuality: 3 },
      weightedScore: 50,
      status: "submitted",
    };

    if (db) {
      await setDoc(doc(db, STUDENTS_COLLECTION, id), newEntry);
    }

    await auditService.logAction({
      action: "student_challenge_submitted",
      actorId: "usr-student",
      actorName: newEntry.studentName,
      actorRole: "student",
      targetId: id,
      targetName: newEntry.projectTitle,
      targetType: "challenge_entry",
    });

    return newEntry;
  }

  async scoreStudentEntry(
    id: string,
    scores: StudentChallengeSubmission["scores"],
    evaluatorNotes?: string,
    statusOverride?: StudentChallengeSubmission["status"]
  ): Promise<StudentChallengeSubmission> {
    const db = getFirebaseFirestore();
    const weightedScore = calculateStudentScore(scores);
    const updates: Partial<StudentChallengeSubmission> = {
      scores,
      weightedScore,
      evaluatorNotes,
      status: statusOverride || (weightedScore >= 75 ? "shortlisted_finalist" : "under_review"),
    };

    if (db) {
      await updateDoc(doc(db, STUDENTS_COLLECTION, id), updates);
    }

    const current = await this.getStudentEntry(id);
    return { ...(current || ({} as StudentChallengeSubmission)), ...updates } as StudentChallengeSubmission;
  }
}

export const firebaseChallengesService = new FirebaseChallengesService();
