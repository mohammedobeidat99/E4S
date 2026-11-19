import { Speaker, CreateSpeakerInput, UpdateSpeakerInput } from "@/types/speaker";
import { KEYNOTE_SPEAKERS } from "@/config/site";
import { isFirebaseConfigured, getFirebaseFirestore } from "./firebase/app";
import { storageService } from "./storageService";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

const STORAGE_KEY_SPEAKERS = "xmerg_speakers";

const INITIAL_SPEAKERS: Speaker[] = KEYNOTE_SPEAKERS.map((s, idx) => ({
  id: s.id,
  nameEn: s.nameEn,
  nameAr: s.nameAr,
  titleEn: s.titleEn,
  titleAr: s.titleAr,
  affiliationEn: s.affiliationEn,
  affiliationAr: s.affiliationAr,
  bioEn: s.bioEn,
  bioAr: s.bioAr,
  talkTitleEn: s.talkTitleEn,
  talkTitleAr: s.talkTitleAr,
  imageUrl: s.imageUrl || s.photoUrl || "",
  photoUrl: s.photoUrl || s.imageUrl || "",
  trackId: s.trackId || "engineering",
  isKeynote: Boolean(s.isKeynote),
  order: idx + 1,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
}));

function getStoredLocalSpeakers(): Speaker[] {
  if (typeof window === "undefined") return INITIAL_SPEAKERS;
  const raw = localStorage.getItem(STORAGE_KEY_SPEAKERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_SPEAKERS, JSON.stringify(INITIAL_SPEAKERS));
    return INITIAL_SPEAKERS;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SPEAKERS;
  } catch {
    return INITIAL_SPEAKERS;
  }
}

function saveStoredLocalSpeakers(speakers: Speaker[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_SPEAKERS, JSON.stringify(speakers));
}

function notifySpeakersUpdated(speakers: Speaker[]) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("e4s_speakers_updated", { detail: speakers }));
  }
}

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
}

class SpeakerService {
  private memoryCache: Speaker[] | null = null;
  private isSeeded = false;

  async getSpeakers(): Promise<Speaker[]> {
    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          const colRef = collection(db, "speakers");
          const snap = await getDocs(colRef);
          if (!snap.empty) {
            const list: Speaker[] = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<Speaker, "id">),
            }));
            list.sort((a, b) => (a.order || 999) - (b.order || 999));
            this.memoryCache = list;
            saveStoredLocalSpeakers(list);
            return list;
          } else if (!this.isSeeded) {
            // Seed default speakers into Firestore on first empty read
            this.isSeeded = true;
            for (const spk of INITIAL_SPEAKERS) {
              await setDoc(doc(db, "speakers", spk.id), cleanForFirestore(spk));
            }
            this.memoryCache = INITIAL_SPEAKERS;
            saveStoredLocalSpeakers(INITIAL_SPEAKERS);
            return INITIAL_SPEAKERS;
          }
        }
      } catch (err) {
        console.warn("Firestore speakers fetch failed, falling back to local:", err);
      }
    }

    const local = getStoredLocalSpeakers();
    local.sort((a, b) => (a.order || 999) - (b.order || 999));
    this.memoryCache = local;
    return local;
  }

  async getSpeakerById(id: string): Promise<Speaker | null> {
    const all = await this.getSpeakers();
    return all.find((s) => s.id === id) || null;
  }

  async createSpeaker(input: CreateSpeakerInput): Promise<Speaker> {
    const now = new Date().toISOString();
    const id = `spk-${Date.now().toString(36)}`;
    const newSpeaker: Speaker = {
      ...input,
      id,
      imageUrl: input.imageUrl || input.photoUrl || "",
      photoUrl: input.photoUrl || input.imageUrl || "",
      order: input.order ?? 10,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await setDoc(doc(db, "speakers", id), cleanForFirestore(newSpeaker));
        } catch (err) {
          console.error("Firestore createSpeaker error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalSpeakers();
    const filtered = current.filter((s) => s.id !== id);
    const updated = [...filtered, newSpeaker];
    updated.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalSpeakers(updated);
    this.memoryCache = updated;
    notifySpeakersUpdated(updated);

    return newSpeaker;
  }

  async updateSpeaker(id: string, input: UpdateSpeakerInput): Promise<Speaker> {
    const current = await this.getSpeakers();
    const existingIndex = current.findIndex((s) => s.id === id);
    if (existingIndex === -1) {
      throw new Error(`Speaker with ID ${id} not found.`);
    }

    const now = new Date().toISOString();
    const updatedSpeaker: Speaker = {
      ...current[existingIndex],
      ...input,
      imageUrl: input.imageUrl || input.photoUrl || current[existingIndex].imageUrl,
      photoUrl: input.photoUrl || input.imageUrl || current[existingIndex].photoUrl,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await updateDoc(doc(db, "speakers", id), cleanForFirestore(updatedSpeaker) as any);
        } catch (err) {
          console.error("Firestore updateSpeaker error:", err);
          throw err;
        }
      }
    }

    const updatedList = [...current];
    updatedList[existingIndex] = updatedSpeaker;
    updatedList.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalSpeakers(updatedList);
    this.memoryCache = updatedList;
    notifySpeakersUpdated(updatedList);

    return updatedSpeaker;
  }

  async deleteSpeaker(id: string): Promise<boolean> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await deleteDoc(doc(db, "speakers", id));
        } catch (err) {
          console.error("Firestore deleteSpeaker error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalSpeakers();
    const filtered = current.filter((s) => s.id !== id);
    saveStoredLocalSpeakers(filtered);
    this.memoryCache = filtered;
    notifySpeakersUpdated(filtered);

    return true;
  }

  async uploadPhoto(file: File): Promise<string> {
    const res = await storageService.uploadFile(file, "speakers", {
      maxSizeMb: 5,
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/jpg"],
    });
    return res.fileUrl;
  }

  subscribe(callback: (speakers: Speaker[]) => void): () => void {
    let firestoreUnsubscribe: (() => void) | null = null;

    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          firestoreUnsubscribe = onSnapshot(collection(db, "speakers"), (snap) => {
            if (!snap.empty) {
              const map = new Map<string, Speaker>();
              for (const d of snap.docs) {
                map.set(d.id, {
                  id: d.id,
                  ...(d.data() as Omit<Speaker, "id">),
                });
              }
              const list = Array.from(map.values());
              list.sort((a, b) => (a.order || 999) - (b.order || 999));
              this.memoryCache = list;
              saveStoredLocalSpeakers(list);
              callback(list);
            }
          });
        }
      } catch (err) {
        console.warn("Firestore snapshot listener failed, using local events:", err);
      }
    }

    // Window event listener for cross-component / local sync
    const handleUpdate = (e: any) => {
      if (e?.detail) callback(e.detail);
      else this.getSpeakers().then(callback);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("e4s_speakers_updated", handleUpdate);
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY_SPEAKERS) {
          this.getSpeakers().then(callback);
        }
      });
    }

    // Initial delivery
    this.getSpeakers().then(callback);

    return () => {
      if (firestoreUnsubscribe) firestoreUnsubscribe();
      if (typeof window !== "undefined") {
        window.removeEventListener("e4s_speakers_updated", handleUpdate);
      }
    };
  }
}

export const speakerService = new SpeakerService();
