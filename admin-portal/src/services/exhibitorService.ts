/**
 * E4S International Conference 2027 — Dedicated Exhibitor Service (Admin Portal)
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { getFirebaseFirestore, isFirebaseConfigured } from "./firebase/app";
import { auditService } from "./auditService";

export type ExhibitorPackageId =
  | "premier"
  | "standard"
  | "university_research"
  | "career_fair"
  | "startup"
  | "virtual";

export interface ExhibitorPackageConfig {
  id: ExhibitorPackageId;
  title: string;
  priceUsd: number;
  priceDisplay: string;
  badge?: string;
  boothSize: string;
  passLimit: number;
  includes: string[];
}

export interface ExhibitorProfile {
  id: string;
  userId: string;
  companyName: string;
  packageId: ExhibitorPackageId;
  addOnIds: string[];
  totalUsd: number;
  logoUrl?: string;
  bannerUrl?: string;
  promoVideoUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  descriptionEn?: string;
  contactEmail: string;
  contactPhone?: string;
  boothNumber?: string;
  boothDimensions: string;
  allocatedBadges: Array<{
    fullName: string;
    email: string;
    title?: string;
  }>;
  status: "pending_payment" | "confirmed" | "cancelled";
  isVisible?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExhibitorsSectionConfig {
  showSection: boolean;
  sectionTitle: string;
  sectionSubtitle: string;
  updatedAt?: string;
}

export const DEFAULT_EXHIBITORS_SECTION_CONFIG: ExhibitorsSectionConfig = {
  showSection: true,
  sectionTitle: "E4S 2027 Confirmed Exhibitors",
  sectionSubtitle:
    "Innovative technology companies, research institutions, and clean-energy pioneers exhibiting at E4S 2027.",
};

export const EXHIBITOR_PACKAGES: ExhibitorPackageConfig[] = [
  {
    id: "premier",
    title: "Premier Exhibitor",
    priceUsd: 4500,
    priceDisplay: "$4,500",
    badge: "Premier Choice",
    boothSize: "3m × 3m Premium Booth",
    passLimit: 4,
    includes: [],
  },
  {
    id: "standard",
    title: "Standard Exhibitor",
    priceUsd: 2500,
    priceDisplay: "$2,500",
    boothSize: "2m × 3m Exhibition Booth",
    passLimit: 2,
    includes: [],
  },
  {
    id: "university_research",
    title: "University & Research Exhibitor",
    priceUsd: 1000,
    priceDisplay: "$1,000",
    boothSize: "Dedicated Academic Exhibit Space",
    passLimit: 2,
    includes: [],
  },
  {
    id: "career_fair",
    title: "Career Fair Exhibitor",
    priceUsd: 2000,
    priceDisplay: "$2,000",
    boothSize: "Recruitment Exhibition Booth",
    passLimit: 2,
    includes: [],
  },
  {
    id: "startup",
    title: "Startup Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    boothSize: "Shared Startup Innovation Pavilion",
    passLimit: 1,
    includes: [],
  },
  {
    id: "virtual",
    title: "Virtual Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    boothSize: "Digital / Virtual Booth",
    passLimit: 2,
    includes: [],
  },
];

const EXHIBITORS_COLLECTION = "exhibitors";
const EXHIBITORS_CONFIG_COLLECTION = "exhibitors_config";
const EXHIBITORS_CONFIG_DOC_ID = "main";

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = v;
  }
  return result;
}

export function getExhibitorPackageConfig(id: string): ExhibitorPackageConfig {
  return EXHIBITOR_PACKAGES.find((p) => p.id === id) || EXHIBITOR_PACKAGES[0];
}

export async function getAllExhibitors(): Promise<ExhibitorProfile[]> {
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      try {
        const snap = await getDocs(collection(db, EXHIBITORS_COLLECTION));
        return snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ExhibitorProfile, "id">),
        }));
      } catch (err) {
        console.error("getAllExhibitors error:", err);
        return [];
      }
    }
  }
  return [];
}

export function subscribeExhibitors(
  callback: (list: ExhibitorProfile[]) => void
): () => void {
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      const unsub = onSnapshot(
        collection(db, EXHIBITORS_COLLECTION),
        (snap) => {
          callback(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ExhibitorProfile, "id">),
            }))
          );
        },
        () => callback([])
      );
      return () => unsub();
    }
  }
  callback([]);
  return () => {};
}

export async function saveExhibitor(
  profile: ExhibitorProfile,
  operatorUid = "admin"
): Promise<void> {
  const data: ExhibitorProfile = {
    ...profile,
    isVisible: profile.isVisible !== false,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      await setDoc(doc(db, EXHIBITORS_COLLECTION, data.id), cleanForFirestore(data), {
        merge: true,
      });
      await auditService
        .logAction({
          action: "exhibitor_saved",
          actorId: operatorUid,
          actorName: "E4S Conference Directorate",
          actorRole: "admin",
          targetId: data.id,
          targetName: data.companyName,
          targetType: "setting",
          details: { packageId: data.packageId, isVisible: data.isVisible },
        })
        .catch(() => {});
    }
  }
}

export async function deleteExhibitor(id: string, operatorUid = "admin"): Promise<void> {
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      await deleteDoc(doc(db, EXHIBITORS_COLLECTION, id));
      await auditService
        .logAction({
          action: "exhibitor_deleted",
          actorId: operatorUid,
          actorName: "E4S Conference Directorate",
          actorRole: "admin",
          targetId: id,
          targetName: id,
          targetType: "setting",
        })
        .catch(() => {});
    }
  }
}

export async function getExhibitorsSectionConfig(): Promise<ExhibitorsSectionConfig> {
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      try {
        const snap = await getDoc(
          doc(db, EXHIBITORS_CONFIG_COLLECTION, EXHIBITORS_CONFIG_DOC_ID)
        );
        if (snap.exists()) {
          return {
            ...DEFAULT_EXHIBITORS_SECTION_CONFIG,
            ...(snap.data() as Partial<ExhibitorsSectionConfig>),
          };
        }
      } catch {}
    }
  }
  return DEFAULT_EXHIBITORS_SECTION_CONFIG;
}

export async function saveExhibitorsSectionConfig(
  updates: Partial<ExhibitorsSectionConfig>
): Promise<ExhibitorsSectionConfig> {
  const current = await getExhibitorsSectionConfig();
  const merged: ExhibitorsSectionConfig = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      await setDoc(
        doc(db, EXHIBITORS_CONFIG_COLLECTION, EXHIBITORS_CONFIG_DOC_ID),
        cleanForFirestore(merged),
        { merge: true }
      );
    }
  }
  return merged;
}
