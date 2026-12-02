import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { AuditLogEntry } from "@/types/audit";
import type { IAuditService } from "@/services/auditService";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

const AUDIT_COLLECTION = "audit_logs";

export class FirebaseAuditService implements IAuditService {
  async getLogs(limitCount: number = 50): Promise<AuditLogEntry[]> {
    const db = getFirebaseFirestore();
    if (!db) return [];

    try {
      const q = query(
        collection(db, AUDIT_COLLECTION),
        orderBy("timestamp", "desc"),
        limit(limitCount)
      );
      const snap = await getDocs(q);
      const logs: AuditLogEntry[] = [];

      snap.forEach((d) => {
        const data = d.data();
        let ts = new Date().toISOString();
        if (data.timestamp) {
          if (typeof data.timestamp === "string") {
            ts = data.timestamp;
          } else if (data.timestamp.toDate) {
            ts = data.timestamp.toDate().toISOString();
          }
        }
        logs.push({
          id: d.id,
          action: data.action || "unknown_action",
          actorId: data.actorId || "unknown",
          actorName: data.actorName || "Unknown",
          actorRole: data.actorRole || "user",
          targetId: data.targetId,
          targetName: data.targetName,
          targetType: data.targetType,
          ipAddress: data.ipAddress || "127.0.0.1",
          timestamp: ts,
          details: data.details,
        });
      });

      return logs;
    } catch (err) {
      console.warn("[FirebaseAuditService] Failed to read audit logs:", err);
      return [];
    }
  }

  async logAction(
    entry: Omit<AuditLogEntry, "id" | "timestamp">
  ): Promise<AuditLogEntry> {
    const { db } = requireFirebaseServices();
    const docRef = doc(collection(db, AUDIT_COLLECTION));
    const nowIso = new Date().toISOString();

    const payload = {
      ...entry,
      id: docRef.id,
      timestamp: serverTimestamp(),
      ipAddress: entry.ipAddress || (typeof window !== "undefined" ? "client-session" : "server"),
    };

    await setDoc(docRef, payload).catch((err) => {
      console.warn("[FirebaseAuditService] Failed to persist audit log:", err);
    });

    return {
      ...entry,
      id: docRef.id,
      timestamp: nowIso,
      ipAddress: payload.ipAddress,
    };
  }
}

export const firebaseAuditService = new FirebaseAuditService();
