import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { AppNotification } from "@/types/audit";
import type { INotificationService } from "@/services/notificationService";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

const NOTIFICATIONS_COLLECTION = "notifications";

function mapDocToNotification(
  id: string,
  data: Record<string, any>,
  fallbackUserId: string
): AppNotification {
  let createdAt = new Date().toISOString();
  if (data.createdAt) {
    if (typeof data.createdAt === "string") {
      createdAt = data.createdAt;
    } else if (typeof data.createdAt?.toDate === "function") {
      createdAt = data.createdAt.toDate().toISOString();
    }
  }
  return {
    id,
    userId: data.userId || fallbackUserId,
    titleEn: data.titleEn || "",
    titleAr: data.titleAr || "",
    messageEn: data.messageEn || "",
    messageAr: data.messageAr || "",
    type: data.type || "info",
    isRead: Boolean(data.isRead),
    createdAt,
    actionLink: typeof data.actionLink === "string" ? data.actionLink : undefined,
  };
}

function buildTargetIds(userId: string, extraTargetIds?: string[]): string[] {
  const set = new Set<string>([userId, "all"]);
  if (Array.isArray(extraTargetIds)) {
    for (const id of extraTargetIds) {
      if (id && id.trim()) set.add(id.trim());
    }
  }
  return Array.from(set).slice(0, 10);
}

export class FirebaseNotificationService implements INotificationService {
  async getNotifications(
    userId: string,
    extraTargetIds?: string[]
  ): Promise<AppNotification[]> {
    const db = getFirebaseFirestore();
    if (!db || !userId) return [];

    try {
      const targetIds = buildTargetIds(userId, extraTargetIds);
      const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where("userId", "in", targetIds)
      );
      const snap = await getDocs(q);
      const list: AppNotification[] = [];

      snap.forEach((d) => {
        list.push(mapDocToNotification(d.id, d.data(), userId));
      });

      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return list.slice(0, 50);
    } catch (err) {
      console.warn("[FirebaseNotificationService] Failed to fetch notifications:", err);
      return [];
    }
  }

  subscribeToNotifications(
    userId: string,
    onUpdate: (notifications: AppNotification[]) => void,
    extraTargetIds?: string[]
  ): () => void {
    const db = getFirebaseFirestore();
    if (!db || !userId) {
      onUpdate([]);
      return () => {};
    }

    const targetIds = buildTargetIds(userId, extraTargetIds);
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where("userId", "in", targetIds)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: AppNotification[] = [];
        snap.forEach((d) => {
          list.push(mapDocToNotification(d.id, d.data(), userId));
        });
        list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        onUpdate(list.slice(0, 50));
      },
      (err) => {
        console.warn("[FirebaseNotificationService] Live listener error:", err);
        this.getNotifications(userId, extraTargetIds).then(onUpdate).catch(() => {});
      }
    );

    return unsubscribe;
  }

  async markAsRead(notificationId: string): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const ref = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
      await updateDoc(ref, {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn("[FirebaseNotificationService] Failed to mark as read:", err);
    }
  }

  async markAllAsRead(userId: string, extraTargetIds?: string[]): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db || !userId) return;

    try {
      const targetIds = buildTargetIds(userId, extraTargetIds);
      const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where("userId", "in", targetIds)
      );
      const snap = await getDocs(q);
      const updates = snap.docs
        .filter((d) => !d.data().isRead)
        .map((d) =>
          updateDoc(d.ref, { isRead: true, updatedAt: serverTimestamp() })
        );
      await Promise.all(updates);
    } catch (err) {
      console.warn("[FirebaseNotificationService] Failed to mark all as read:", err);
    }
  }

  async createNotification(
    notif: Omit<AppNotification, "id" | "createdAt" | "isRead">
  ): Promise<AppNotification> {
    const { db } = requireFirebaseServices();
    const docRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    const nowIso = new Date().toISOString();

    const payload: Record<string, unknown> = {
      userId: notif.userId,
      titleEn: notif.titleEn,
      titleAr: notif.titleAr || notif.titleEn,
      messageEn: notif.messageEn,
      messageAr: notif.messageAr || notif.messageEn,
      type: notif.type || "info",
      id: docRef.id,
      isRead: false,
      createdAt: serverTimestamp(),
    };
    if (notif.actionLink) {
      payload.actionLink = notif.actionLink;
    }

    await setDoc(docRef, payload).catch((err) => {
      console.warn("[FirebaseNotificationService] Failed to save notification:", err);
    });

    return {
      ...notif,
      id: docRef.id,
      isRead: false,
      createdAt: nowIso,
    };
  }
}

export const firebaseNotificationService = new FirebaseNotificationService();
