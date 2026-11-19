import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import {
  ProgramSessionContract,
  ConferenceHall,
  E4S_CONFERENCE_HALLS,
  generateIcsCalendar,
} from "@/contracts/program";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";
import { INITIAL_E4S_SESSIONS } from "@/services/programService";

const SESSIONS_COLLECTION = "program_sessions";

export class FirebaseProgramService {
  private seeded = false;

  private async ensureSeeded(): Promise<void> {
    if (this.seeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snap = await getDocs(collection(db, SESSIONS_COLLECTION));
      if (snap.empty) {
        for (const session of INITIAL_E4S_SESSIONS) {
          await setDoc(doc(db, SESSIONS_COLLECTION, session.id), {
            ...session,
            updatedAt: new Date().toISOString(),
          });
        }
      }
      this.seeded = true;
    } catch (err) {
      console.warn("ensureSeeded program sessions error:", err);
    }
  }

  async listSessions(filters?: { day?: number; trackId?: string; type?: string }): Promise<ProgramSessionContract[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      return INITIAL_E4S_SESSIONS;
    }

    await this.ensureSeeded();

    try {
      const snap = await getDocs(collection(db, SESSIONS_COLLECTION));
      let list: ProgramSessionContract[] = snap.docs.map((d) => d.data() as ProgramSessionContract);

      if (filters?.day) {
        list = list.filter((s) => s.day === filters.day);
      }
      if (filters?.trackId && filters.trackId !== "all") {
        list = list.filter((s) => s.trackId === filters.trackId || s.trackId === "multidisciplinary");
      }
      if (filters?.type && filters.type !== "all") {
        list = list.filter((s) => s.type === filters.type);
      }

      return list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    } catch (err) {
      console.error("FirebaseProgramService.listSessions error:", err);
      return INITIAL_E4S_SESSIONS;
    }
  }

  async getSessionById(id: string): Promise<ProgramSessionContract | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const dSnap = await getDoc(doc(db, SESSIONS_COLLECTION, id));
      if (dSnap.exists()) {
        return dSnap.data() as ProgramSessionContract;
      }
      return null;
    } catch {
      return null;
    }
  }

  async createSession(data: Omit<ProgramSessionContract, "id">): Promise<ProgramSessionContract> {
    const db = getFirebaseFirestore();
    const id = `sess-${Date.now().toString(36)}`;
    const newSession: ProgramSessionContract = {
      ...data,
      id,
    };

    if (db) {
      await setDoc(doc(db, SESSIONS_COLLECTION, id), {
        ...newSession,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    await auditService.logAction({
      action: "session_created",
      actorId: "usr-admin",
      actorName: "E4S Conference Directorate",
      actorRole: "admin",
      targetId: newSession.id,
      targetName: newSession.titleEn,
      targetType: "session",
      details: { day: newSession.day, hallId: newSession.hallId },
    });

    return newSession;
  }

  async updateSession(id: string, updates: Partial<ProgramSessionContract>): Promise<ProgramSessionContract> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const current = await this.getSessionById(id);
    if (!current) throw new Error("Session not found");

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, SESSIONS_COLLECTION, id), updated, { merge: true });

    await auditService.logAction({
      action: "session_updated",
      actorId: "usr-admin",
      actorName: "E4S Conference Directorate",
      actorRole: "admin",
      targetId: id,
      targetName: updated.titleEn,
      targetType: "session",
      details: updates,
    });

    return updated;
  }

  async deleteSession(id: string): Promise<boolean> {
    const db = getFirebaseFirestore();
    const target = await this.getSessionById(id);

    if (db) {
      await deleteDoc(doc(db, SESSIONS_COLLECTION, id));
    }

    if (target) {
      await auditService.logAction({
        action: "session_deleted",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: id,
        targetName: target.titleEn,
        targetType: "session",
      });
    }

    return true;
  }

  async assignPaperToSession(sessionId: string, paperId: string): Promise<ProgramSessionContract> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    const assigned = session.assignedPaperIds || [];
    if (!assigned.includes(paperId)) {
      assigned.push(paperId);
      return this.updateSession(sessionId, { assignedPaperIds: assigned });
    }
    return session;
  }

  async removePaperFromSession(sessionId: string, paperId: string): Promise<ProgramSessionContract> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    const assigned = (session.assignedPaperIds || []).filter((p) => p !== paperId);
    return this.updateSession(sessionId, { assignedPaperIds: assigned });
  }

  async getHalls(): Promise<ConferenceHall[]> {
    return E4S_CONFERENCE_HALLS;
  }

  async generateIcsForSession(sessionId: string): Promise<string> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    return generateIcsCalendar({
      id: session.id,
      title: session.titleEn,
      description: session.descriptionEn,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      location: `${session.hallNameEn || session.hallId}, North Carolina A&T State University, Greensboro, NC, USA`,
    });
  }
}

export const firebaseProgramService = new FirebaseProgramService();
