import { AppNotification } from "@/types/audit";
import { MOCK_NOTIFICATIONS } from "./mockData";
import { firebaseNotificationService } from "./firebase/notificationService";
import { isFirebaseConfigured } from "./firebase/app";

export interface INotificationService {
  getNotifications(userId: string, extraTargetIds?: string[]): Promise<AppNotification[]>;
  subscribeToNotifications(
    userId: string,
    onUpdate: (notifications: AppNotification[]) => void,
    extraTargetIds?: string[]
  ): () => void;
  markAsRead(notificationId: string): Promise<void>;
  markAllAsRead(userId: string, extraTargetIds?: string[]): Promise<void>;
  createNotification(
    notif: Omit<AppNotification, "id" | "createdAt" | "isRead">
  ): Promise<AppNotification>;
}

const STORAGE_KEY_NOTIF = "xmerg_notifications";

function getStoredNotifications(): AppNotification[] {
  if (typeof window === "undefined") return MOCK_NOTIFICATIONS;
  const raw = localStorage.getItem(STORAGE_KEY_NOTIF);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_NOTIF, JSON.stringify(MOCK_NOTIFICATIONS));
    return MOCK_NOTIFICATIONS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return MOCK_NOTIFICATIONS;
  }
}

class MockNotificationService implements INotificationService {
  async getNotifications(
    userId: string,
    extraTargetIds?: string[]
  ): Promise<AppNotification[]> {
    const allowed = new Set<string>([userId, "all", ...(extraTargetIds || [])]);
    const list = getStoredNotifications();
    return list.filter((n) => allowed.has(n.userId));
  }

  subscribeToNotifications(
    userId: string,
    onUpdate: (notifications: AppNotification[]) => void,
    extraTargetIds?: string[]
  ): () => void {
    this.getNotifications(userId, extraTargetIds).then(onUpdate).catch(() => {});
    return () => {};
  }

  async markAsRead(notificationId: string): Promise<void> {
    const list = getStoredNotifications();
    const target = list.find((n) => n.id === notificationId);
    if (target) {
      target.isRead = true;
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY_NOTIF, JSON.stringify(list));
      }
    }
  }

  async markAllAsRead(userId: string, extraTargetIds?: string[]): Promise<void> {
    const allowed = new Set<string>([userId, "all", ...(extraTargetIds || [])]);
    const list = getStoredNotifications();
    list.forEach((n) => {
      if (allowed.has(n.userId)) {
        n.isRead = true;
      }
    });
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_NOTIF, JSON.stringify(list));
    }
  }

  async createNotification(
    notif: Omit<AppNotification, "id" | "createdAt" | "isRead">
  ): Promise<AppNotification> {
    const list = getStoredNotifications();
    const created: AppNotification = {
      ...notif,
      id: `notif-${Date.now().toString(36)}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(created);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_NOTIF, JSON.stringify(list));
    }
    return created;
  }
}

export const USE_FIREBASE_NOTIFICATIONS =
  process.env.NEXT_PUBLIC_USE_FIREBASE === "true" || isFirebaseConfigured();

export const mockNotificationService: INotificationService = new MockNotificationService();
export { firebaseNotificationService };

export const notificationService: INotificationService = USE_FIREBASE_NOTIFICATIONS
  ? firebaseNotificationService
  : mockNotificationService;
