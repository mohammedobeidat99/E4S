import {
  Timestamp,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { AuditLogEntry } from "@/types/audit";
import type { IAuditService } from "@/services/auditService";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

const AUDIT_COLLECTION = "audit_logs";
const DEFAULT_RETENTION_DAYS = 3;
const MAX_BATCH_DELETE = 400;
const MAX_BATCHES_PER_PURGE = 5;

function mapDocToAuditLog(id: string, data: Record<string, any>): AuditLogEntry {
  let ts = new Date().toISOString();
  if (data.timestamp) {
    if (typeof data.timestamp === "string") {
      ts = data.timestamp;
    } else if (typeof data.timestamp?.toDate === "function") {
      ts = data.timestamp.toDate().toISOString();
    }
  }
  return {
    id,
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
  };
}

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
      snap.forEach((d) => logs.push(mapDocToAuditLog(d.id, d.data())));
      return logs;
    } catch (err) {
      console.warn("[FirebaseAuditService] Failed to read audit logs:", err);
      return [];
    }
  }

  /**
   * Real-time bounded listener with 500ms render throttling to remain smooth
   * and cost-efficient even under high-traffic request bursts.
   */
  subscribeToLogs(
    limitCount: number,
    onUpdate: (logs: AuditLogEntry[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    const db = getFirebaseFirestore();
    if (!db) {
      onUpdate([]);
      return () => {};
    }

    const q = query(
      collection(db, AUDIT_COLLECTION),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );

    let pendingLogs: AuditLogEntry[] | null = null;
    let throttleTimer: ReturnType<typeof setTimeout> | null = null;
    let lastEmit = 0;

    const flush = (logs: AuditLogEntry[]) => {
      lastEmit = Date.now();
      pendingLogs = null;
      onUpdate(logs);
    };

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const logs: AuditLogEntry[] = [];
        snap.forEach((d) => logs.push(mapDocToAuditLog(d.id, d.data())));

        const elapsed = Date.now() - lastEmit;
        if (elapsed >= 500 || lastEmit === 0) {
          if (throttleTimer) {
            clearTimeout(throttleTimer);
            throttleTimer = null;
          }
          flush(logs);
        } else {
          pendingLogs = logs;
          if (!throttleTimer) {
            throttleTimer = setTimeout(() => {
              throttleTimer = null;
              if (pendingLogs) flush(pendingLogs);
            }, 500 - elapsed);
          }
        }
      },
      (err) => {
        console.warn("[FirebaseAuditService] Live listener error:", err);
        onError?.(err);
        this.getLogs(limitCount).then(onUpdate).catch(() => {});
      }
    );

    return () => {
      if (throttleTimer) clearTimeout(throttleTimer);
      unsubscribe();
    };
  }

  /**
   * Deletes audit logs older than `retentionDays` (default 3 days) in safe Firestore batches.
   */
  async purgeExpiredLogs(retentionDays: number = DEFAULT_RETENTION_DAYS): Promise<{ deletedCount: number }> {
    const db = getFirebaseFirestore();
    if (!db) return { deletedCount: 0 };

    const safeDays = Math.max(1, Math.min(30, retentionDays));
    const cutoff = Timestamp.fromMillis(Date.now() - safeDays * 24 * 60 * 60 * 1000);
    let totalDeleted = 0;

    try {
      for (let round = 0; round < MAX_BATCHES_PER_PURGE; round++) {
        const expiredQuery = query(
          collection(db, AUDIT_COLLECTION),
          where("timestamp", "<", cutoff),
          limit(MAX_BATCH_DELETE)
        );
        const snap = await getDocs(expiredQuery);
        if (snap.empty) break;

        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
        totalDeleted += snap.size;

        if (snap.size < MAX_BATCH_DELETE) break;
      }
    } catch (err) {
      console.warn("[FirebaseAuditService] Failed to purge expired audit logs:", err);
    }

    return { deletedCount: totalDeleted };
  }

  async logAction(
    entry: Omit<AuditLogEntry, "id" | "timestamp">
  ): Promise<AuditLogEntry> {
    const { db } = requireFirebaseServices();
    const docRef = doc(collection(db, AUDIT_COLLECTION));
    const nowIso = new Date().toISOString();
    const expiresAt = Timestamp.fromMillis(
      Date.now() + DEFAULT_RETENTION_DAYS * 24 * 60 * 60 * 1000
    );

    const payload = {
      ...entry,
      id: docRef.id,
      timestamp: serverTimestamp(),
      expiresAt,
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
