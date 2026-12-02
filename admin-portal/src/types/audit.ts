export interface AuditLogEntry {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetId?: string;
  targetName?: string;
  targetType?: "user" | "paper" | "review" | "setting" | "session" | "challenge_entry";
  ipAddress?: string;
  timestamp: string;
  details?: Record<string, any>;
}

export interface AppNotification {
  id: string;
  userId: string;
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  type: "info" | "success" | "warning" | "error";
  isRead: boolean;
  createdAt: string;
  actionLink?: string;
}
