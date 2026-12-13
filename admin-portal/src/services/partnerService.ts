import { isFirebaseConfigured, getFirebaseFirestore } from "./firebase/app";
import { storageService } from "./storageService";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

export type PartnerLogoFit = "contain" | "cover" | "fill";
export type PartnerLogoPadding = "none" | "sm" | "md" | "lg";
export type PartnerLogoBg = "white" | "dark" | "transparent";

export interface PartnerProfile {
  id: string;
  name: string;
  category: string;
  logoUrl?: string;
  logoFit?: PartnerLogoFit;
  logoScale?: number;
  logoPadding?: PartnerLogoPadding;
  logoBg?: PartnerLogoBg;
  websiteUrl?: string;
  description?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type CreatePartnerInput = Omit<
  PartnerProfile,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdatePartnerInput = Partial<CreatePartnerInput>;

const COLLECTION_NAME = "partners";
const STORAGE_KEY = "e4s_partners_v1";

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = v;
  }
  return result;
}

function getLocalPartners(): PartnerProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalPartners(list: PartnerProfile[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function sortPartners(list: PartnerProfile[]): PartnerProfile[] {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order || 999) - (b.order || 999);
    if (orderDiff !== 0) return orderDiff;
    return (a.name || "").localeCompare(b.name || "");
  });
}

class PartnerService {
  async getAll(): Promise<PartnerProfile[]> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          const snap = await getDocs(collection(db, COLLECTION_NAME));
          const list = sortPartners(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<PartnerProfile, "id">),
            }))
          );
          saveLocalPartners(list);
          return list;
        } catch (err) {
          console.error("PartnerService.getAll error:", err);
        }
      }
    }
    return sortPartners(getLocalPartners());
  }

  subscribe(callback: (partners: PartnerProfile[]) => void): () => void {
    let unsub: (() => void) | null = null;

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        unsub = onSnapshot(
          collection(db, COLLECTION_NAME),
          (snap) => {
            const list = sortPartners(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<PartnerProfile, "id">),
              }))
            );
            saveLocalPartners(list);
            callback(list);
          },
          (err) => {
            console.error("PartnerService.subscribe error:", err);
            callback(sortPartners(getLocalPartners()));
          }
        );
        return () => {
          if (unsub) unsub();
        };
      }
    }

    callback(sortPartners(getLocalPartners()));
    return () => {};
  }

  async create(input: CreatePartnerInput): Promise<PartnerProfile> {
    const now = new Date().toISOString();
    const id = `prt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const partner: PartnerProfile = {
      ...input,
      id,
      order: Number(input.order) || 1,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await setDoc(doc(db, COLLECTION_NAME, id), cleanForFirestore(partner));
      }
    }

    const updated = sortPartners([...getLocalPartners(), partner]);
    saveLocalPartners(updated);
    return partner;
  }

  async update(id: string, input: UpdatePartnerInput): Promise<PartnerProfile> {
    const now = new Date().toISOString();
    const current = getLocalPartners();
    const existing = current.find((p) => p.id === id);
    const updatedPartner: PartnerProfile = {
      id,
      name: input.name ?? existing?.name ?? "",
      category: input.category ?? existing?.category ?? "Strategic Partner",
      logoUrl: input.logoUrl ?? existing?.logoUrl ?? "",
      logoFit: input.logoFit ?? existing?.logoFit ?? "contain",
      logoScale: input.logoScale ?? existing?.logoScale ?? 100,
      logoPadding: input.logoPadding ?? existing?.logoPadding ?? "sm",
      logoBg: input.logoBg ?? existing?.logoBg ?? "white",
      websiteUrl: input.websiteUrl ?? existing?.websiteUrl ?? "",
      description: input.description ?? existing?.description ?? "",
      order: Number(input.order ?? existing?.order ?? 1),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await updateDoc(
          doc(db, COLLECTION_NAME, id),
          cleanForFirestore(updatedPartner) as any
        );
      }
    }

    const nextList = sortPartners(
      current.some((p) => p.id === id)
        ? current.map((p) => (p.id === id ? updatedPartner : p))
        : [...current, updatedPartner]
    );
    saveLocalPartners(nextList);
    return updatedPartner;
  }

  async remove(id: string): Promise<void> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
      }
    }
    const filtered = getLocalPartners().filter((p) => p.id !== id);
    saveLocalPartners(filtered);
  }

  async uploadPhoto(file: File): Promise<string> {
    const res = await storageService.uploadFile(file, "partners", {
      maxSizeMb: 5,
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/jpg"],
    });
    return res.fileUrl;
  }
}

export const partnerService = new PartnerService();
