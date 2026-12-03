import { AuditLogEntry } from "@/types/audit";
import { MOCK_AUDIT_LOGS } from "./mockData";
import { firebaseAuditService } from "./firebase/auditService";
import { isFirebaseConfigured } from "./firebase/app";

export interface IAuditService {
  getLogs(limit?: number): Promise<AuditLogEntry[]>;
  subscribeToLogs(
    limitCount: number,
    onUpdate: (logs: AuditLogEntry[]) => void,
    onError?: (err: Error) => void
  ): () => void;
  purgeExpiredLogs(retentionDays?: number): Promise<{ deletedCount: number }>;
  logAction(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<AuditLogEntry>;
}

const STORAGE_KEY_AUDIT = "xmerg_audit_logs";

function getStoredLogs(): AuditLogEntry[] {
  if (typeof window === "undefined") return MOCK_AUDIT_LOGS;
  const raw = localStorage.getItem(STORAGE_KEY_AUDIT);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(MOCK_AUDIT_LOGS));
    return MOCK_AUDIT_LOGS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return MOCK_AUDIT_LOGS;
  }
}

class MockAuditService implements IAuditService {
  async getLogs(limit: number = 50): Promise<AuditLogEntry[]> {
    const list = getStoredLogs();
    return list.slice(0, limit);
  }

  subscribeToLogs(
    limitCount: number,
    onUpdate: (logs: AuditLogEntry[]) => void
  ): () => void {
    this.getLogs(limitCount).then(onUpdate).catch(() => {});
    return () => {};
  }

  async purgeExpiredLogs(retentionDays: number = 3): Promise<{ deletedCount: number }> {
    const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
    const list = getStoredLogs();
    const kept = list.filter((l) => new Date(l.timestamp).getTime() >= cutoffMs);
    const deletedCount = list.length - kept.length;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(kept));
    }
    return { deletedCount };
  }

  async logAction(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<AuditLogEntry> {
    const logs = getStoredLogs();
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `aud-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      ipAddress: entry.ipAddress || "192.168.1.10",
    };

    logs.unshift(newEntry);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(logs));
    }
    return newEntry;
  }
}

export const USE_FIREBASE_AUDIT =
  process.env.NEXT_PUBLIC_USE_FIREBASE === "true" || isFirebaseConfigured();

export const mockAuditService: IAuditService = new MockAuditService();
export { firebaseAuditService };

export const auditService: IAuditService = USE_FIREBASE_AUDIT
  ? firebaseAuditService
  : mockAuditService;

export function recordAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<AuditLogEntry> {
  return auditService.logAction(entry);
}
