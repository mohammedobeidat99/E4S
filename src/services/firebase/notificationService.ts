import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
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

export class FirebaseNotificationService implements INotificationService {
  async getNotifications(userId: string): Promise<AppNotification[]> {
    const db = getFirebaseFirestore();
    if (!db) return [];

    try {
      const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where("userId", "in", [userId, "all"]),
        orderBy("createdAt", "desc"),
        limit(50)
      );
      const snap = await getDocs(q);
      const list: AppNotification[] = [];

      snap.forEach((d) => {
        const data = d.data();
        let createdAt = new Date().toISOString();
        if (data.createdAt) {
          if (typeof data.createdAt === "string") {
            createdAt = data.createdAt;
          } else if (data.createdAt.toDate) {
            createdAt = data.createdAt.toDate().toISOString();
          }
        }
        list.push({
          id: d.id,
          userId: data.userId || userId,
          titleEn: data.titleEn || "",
          titleAr: data.titleAr || "",
          messageEn: data.messageEn || "",
          messageAr: data.messageAr || "",
          type: data.type || "info",
          isRead: Boolean(data.isRead),
          createdAt,
          actionLink: data.actionLink,
        });
      });

      return list;
    } catch (err) {
      console.warn("[FirebaseNotificationService] Failed to fetch notifications:", err);
      return [];
    }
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

  async markAllAsRead(userId: string): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where("userId", "in", [userId, "all"]),
        where("isRead", "==", false)
      );
      const snap = await getDocs(q);
      const updates = snap.docs.map((d) =>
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

    const payload = {
      ...notif,
      id: docRef.id,
      isRead: false,
      createdAt: serverTimestamp(),
    };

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
