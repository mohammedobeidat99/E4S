import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  ProgramSessionContract,
  ProgramPageConfig,
  DEFAULT_PROGRAM_CONFIG,
  ConferenceHall,
  E4S_CONFERENCE_HALLS,
  generateIcsCalendar,
} from "@/contracts/program";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";

const SESSIONS_COLLECTION = "program_sessions";
const CONFIG_COLLECTION = "program_config";
const CONFIG_DOC_ID = "main";

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = v;
  }
  return result;
}

function sortSessions(list: ProgramSessionContract[]): ProgramSessionContract[] {
  return [...list].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return (a.startTime || "").localeCompare(b.startTime || "");
  });
}

export class FirebaseProgramService {
  async listSessions(filters?: {
    day?: number;
    trackId?: string;
    type?: string;
  }): Promise<ProgramSessionContract[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      return [];
    }

    try {
      const snap = await getDocs(collection(db, SESSIONS_COLLECTION));
      let list: ProgramSessionContract[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ProgramSessionContract, "id">),
      }));

      if (filters?.day) {
        list = list.filter((s) => s.day === filters.day);
      }
      if (filters?.trackId && filters.trackId !== "all") {
        list = list.filter(
          (s) => s.trackId === filters.trackId || s.trackId === "multidisciplinary"
        );
      }
      if (filters?.type && filters.type !== "all") {
        list = list.filter((s) => s.type === filters.type);
      }

      return sortSessions(list);
    } catch (err) {
      console.error("FirebaseProgramService.listSessions error:", err);
      return [];
    }
  }

  subscribeSessions(
    callback: (sessions: ProgramSessionContract[]) => void
  ): () => void {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      callback([]);
      return () => {};
    }

    const unsub = onSnapshot(
      collection(db, SESSIONS_COLLECTION),
      (snap) => {
        const list: ProgramSessionContract[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProgramSessionContract, "id">),
        }));
        callback(sortSessions(list));
      },
      (err) => {
        console.error("FirebaseProgramService.subscribeSessions error:", err);
        callback([]);
      }
    );

    return () => unsub();
  }

  async getConfig(): Promise<ProgramPageConfig> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      return DEFAULT_PROGRAM_CONFIG;
    }

    try {
      const snap = await getDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID));
      if (snap.exists()) {
        const data = snap.data() as Partial<ProgramPageConfig>;
        return {
          ...DEFAULT_PROGRAM_CONFIG,
          ...data,
          days:
            Array.isArray(data.days) && data.days.length > 0
              ? data.days
              : DEFAULT_PROGRAM_CONFIG.days,
        };
      }
      return DEFAULT_PROGRAM_CONFIG;
    } catch (err) {
      console.error("FirebaseProgramService.getConfig error:", err);
      return DEFAULT_PROGRAM_CONFIG;
    }
  }

  subscribeConfig(callback: (config: ProgramPageConfig) => void): () => void {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      callback(DEFAULT_PROGRAM_CONFIG);
      return () => {};
    }

    const unsub = onSnapshot(
      doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<ProgramPageConfig>;
          callback({
            ...DEFAULT_PROGRAM_CONFIG,
            ...data,
            days:
              Array.isArray(data.days) && data.days.length > 0
                ? data.days
                : DEFAULT_PROGRAM_CONFIG.days,
          });
        } else {
          callback(DEFAULT_PROGRAM_CONFIG);
        }
      },
      (err) => {
        console.error("FirebaseProgramService.subscribeConfig error:", err);
        callback(DEFAULT_PROGRAM_CONFIG);
      }
    );

    return () => unsub();
  }

  async saveConfig(
    updates: Partial<ProgramPageConfig>
  ): Promise<ProgramPageConfig> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const current = await this.getConfig();
    const merged: ProgramPageConfig = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(
      doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID),
      cleanForFirestore(merged),
      { merge: true }
    );

    await auditService
      .logAction({
        action: "program_config_updated",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: CONFIG_DOC_ID,
        targetName: "Conference Program Settings",
        targetType: "session",
        details: { comingSoonMode: merged.comingSoonMode },
      })
      .catch(() => {});

    return merged;
  }

  async getSessionById(id: string): Promise<ProgramSessionContract | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const dSnap = await getDoc(doc(db, SESSIONS_COLLECTION, id));
      if (dSnap.exists()) {
        return {
          id: dSnap.id,
          ...(dSnap.data() as Omit<ProgramSessionContract, "id">),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async createSession(
    data: Omit<ProgramSessionContract, "id">
  ): Promise<ProgramSessionContract> {
    const db = getFirebaseFirestore();
    const id = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const newSession: ProgramSessionContract = {
      ...data,
      id,
      assignedPaperIds: data.assignedPaperIds || [],
      speakers: data.speakers || [],
    };

    if (db) {
      await setDoc(
        doc(db, SESSIONS_COLLECTION, id),
        cleanForFirestore({
          ...newSession,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      );
    }

    await auditService
      .logAction({
        action: "session_created",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: newSession.id,
        targetName: newSession.titleEn,
        targetType: "session",
        details: { day: newSession.day, hallId: newSession.hallId },
      })
      .catch(() => {});

    return newSession;
  }

  async updateSession(
    id: string,
    updates: Partial<ProgramSessionContract>
  ): Promise<ProgramSessionContract> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const current = await this.getSessionById(id);
    if (!current) throw new Error("Session not found");

    const updated: ProgramSessionContract = {
      ...current,
      ...updates,
      id,
    };

    await setDoc(
      doc(db, SESSIONS_COLLECTION, id),
      cleanForFirestore({
        ...updated,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );

    await auditService
      .logAction({
        action: "session_updated",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: id,
        targetName: updated.titleEn,
        targetType: "session",
        details: updates,
      })
      .catch(() => {});

    return updated;
  }

  async deleteSession(id: string): Promise<boolean> {
    const db = getFirebaseFirestore();
    const target = await this.getSessionById(id);

    if (db) {
      await deleteDoc(doc(db, SESSIONS_COLLECTION, id));
    }

    if (target) {
      await auditService
        .logAction({
          action: "session_deleted",
          actorId: "usr-admin",
          actorName: "E4S Conference Directorate",
          actorRole: "admin",
          targetId: id,
          targetName: target.titleEn,
          targetType: "session",
        })
        .catch(() => {});
    }

    return true;
  }

  async deleteAllSessions(): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) return;
    const snap = await getDocs(collection(db, SESSIONS_COLLECTION));
    await Promise.all(
      snap.docs.map((d) => deleteDoc(doc(db, SESSIONS_COLLECTION, d.id)))
    );
  }

  async assignPaperToSession(
    sessionId: string,
    paperId: string
  ): Promise<ProgramSessionContract> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    const assigned = [...(session.assignedPaperIds || [])];
    if (!assigned.includes(paperId)) {
      assigned.push(paperId);
      return this.updateSession(sessionId, { assignedPaperIds: assigned });
    }
    return session;
  }

  async removePaperFromSession(
    sessionId: string,
    paperId: string
  ): Promise<ProgramSessionContract> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    const assigned = (session.assignedPaperIds || []).filter(
      (p) => p !== paperId
    );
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
