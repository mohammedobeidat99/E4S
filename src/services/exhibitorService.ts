/**
 * E4S International Conference 2027 — Dedicated Exhibitor Service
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

export interface ExhibitorAddOnConfig {
  id: string;
  title: string;
  priceUsd: number;
  priceDisplay: string;
  description?: string;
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
    includes: [
      "3m × 3m premium exhibition booth",
      "Prime exhibition location",
      "4 exhibitor passes",
      "Company profile on conference website",
      "Logo in conference program book",
      "Promotional material in attendee bags",
      "Access to networking reception",
      "Lead-generation opportunities",
    ],
  },
  {
    id: "standard",
    title: "Standard Exhibitor",
    priceUsd: 2500,
    priceDisplay: "$2,500",
    boothSize: "2m × 3m Exhibition Booth",
    passLimit: 2,
    includes: [
      "2m × 3m exhibition booth",
      "Standard exhibition location",
      "2 exhibitor passes",
      "Company listing on conference website",
      "Company listing in conference program",
      "Access to networking reception",
    ],
  },
  {
    id: "university_research",
    title: "University & Research Exhibitor",
    priceUsd: 1000,
    priceDisplay: "$1,000",
    boothSize: "Dedicated Academic Exhibit Space",
    passLimit: 2,
    includes: [
      "Dedicated exhibit space",
      "2 exhibitor passes",
      "University/research center profile on website",
      "Recognition in conference program",
      "Student recruitment opportunities",
      "Academic networking opportunities",
    ],
  },
  {
    id: "career_fair",
    title: "Career Fair Exhibitor",
    priceUsd: 2000,
    priceDisplay: "$2,000",
    boothSize: "Recruitment Exhibition Booth",
    passLimit: 2,
    includes: [
      "Recruitment-focused exhibition booth",
      "2 recruiter passes",
      "Job opportunities highlighted to attendees",
      "Access to career networking activities",
      "Company profile in recruitment directory",
    ],
  },
  {
    id: "startup",
    title: "Startup Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    boothSize: "Shared Startup Innovation Pavilion",
    passLimit: 1,
    includes: [
      "Shared Startup Innovation Pavilion space",
      "1 exhibitor pass",
      "Startup directory listing",
      "Website recognition",
      "Eligibility for Startup Showcase participation",
      "Access to investor and industry networking",
    ],
  },
  {
    id: "virtual",
    title: "Virtual Exhibitor",
    priceUsd: 750,
    priceDisplay: "$750",
    boothSize: "Digital / Virtual Booth",
    passLimit: 2,
    includes: [
      "Virtual exhibitor profile",
      "Company logo and website link",
      "Promotional video placement",
      "Digital attendee engagement tools",
      "Virtual networking opportunities",
    ],
  },
];

export const EXHIBITOR_ADD_ONS: ExhibitorAddOnConfig[] = [
  {
    id: "product_demo",
    title: "Product Demonstration Session",
    priceUsd: 1000,
    priceDisplay: "$1,000",
    description: "15-minute product or technology presentation",
  },
  {
    id: "corner_booth",
    title: "Corner Booth Upgrade",
    priceUsd: 500,
    priceDisplay: "$500",
    description: "Premium corner location",
  },
  {
    id: "bag_insert",
    title: "Conference Bag Insert",
    priceUsd: 500,
    priceDisplay: "$500",
    description: "One promotional item included in attendee bags",
  },
  {
    id: "additional_pass",
    title: "Additional Exhibitor Pass",
    priceUsd: 200,
    priceDisplay: "$200 per pass",
    description: "Adds +1 exhibitor staff pass to your booth allocation",
  },
  {
    id: "additional_table",
    title: "Additional Table",
    priceUsd: 250,
    priceDisplay: "$250",
    description: "Extra display table for product demos or brochures",
  },
  {
    id: "lead_retrieval",
    title: "Lead Retrieval Package",
    priceUsd: 300,
    priceDisplay: "$300",
    description: "Lead capture and attendee contact collection",
  },
  {
    id: "job_board",
    title: "Job Board Posting",
    priceUsd: 250,
    priceDisplay: "$250",
    description: "Position listing on the conference career board and website",
  },
];

const EXHIBITORS_COLLECTION = "exhibitors";
const EXHIBITORS_CONFIG_COLLECTION = "exhibitors_config";
const EXHIBITORS_CONFIG_DOC_ID = "main";
const STORAGE_KEY_EXHIBITORS = "e4s_exhibitors_list_v1";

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

export function calculateExhibitorTotal(
  packageId: ExhibitorPackageId,
  addOnIds: string[]
): number {
  const pkg = getExhibitorPackageConfig(packageId);
  const addOnsSum = EXHIBITOR_ADD_ONS.filter((a) => addOnIds.includes(a.id)).reduce(
    (sum, a) => sum + a.priceUsd,
    0
  );
  return pkg.priceUsd + addOnsSum;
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
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXHIBITORS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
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
        (err) => {
          console.error("subscribeExhibitors error:", err);
          callback([]);
        }
      );
      return () => unsub();
    }
  }
  getAllExhibitors().then(callback);
  return () => {};
}

export async function getExhibitorByUser(
  userId: string,
  email: string
): Promise<ExhibitorProfile | null> {
  const normalizedEmail = email.toLowerCase();
  const docId = `exh-${userId.slice(0, 12)}`;

  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      try {
        const directSnap = await getDoc(doc(db, EXHIBITORS_COLLECTION, docId));
        if (directSnap.exists()) {
          return {
            id: directSnap.id,
            ...(directSnap.data() as Omit<ExhibitorProfile, "id">),
          };
        }
        const allSnap = await getDocs(collection(db, EXHIBITORS_COLLECTION));
        const matched = allSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ExhibitorProfile, "id">),
          }))
          .find(
            (e) =>
              e.userId === userId ||
              e.contactEmail?.toLowerCase() === normalizedEmail
          );
        return matched || null;
      } catch (err) {
        console.warn("getExhibitorByUser Firestore read failed, checking local fallback:", err);
      }
    }
  }

  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXHIBITORS);
    const list: ExhibitorProfile[] = raw ? JSON.parse(raw) : [];
    return (
      list.find(
        (e) =>
          e.id === docId ||
          e.userId === userId ||
          e.contactEmail?.toLowerCase() === normalizedEmail
      ) || null
    );
  } catch {
    return null;
  }
}

export async function saveExhibitor(
  profile: ExhibitorProfile,
  operatorUid: string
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
          actorName: data.companyName,
          actorRole: "exhibitor",
          targetId: data.id,
          targetName: data.companyName,
          targetType: "setting",
          details: {
            packageId: data.packageId,
            addOnIds: data.addOnIds,
            totalUsd: data.totalUsd,
            isVisible: data.isVisible,
          },
        })
        .catch(() => {});
      return;
    }
  }

  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(STORAGE_KEY_EXHIBITORS);
    const list: ExhibitorProfile[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex((e) => e.id === data.id);
    if (idx >= 0) {
      list[idx] = data;
    } else {
      list.unshift(data);
    }
    localStorage.setItem(STORAGE_KEY_EXHIBITORS, JSON.stringify(list));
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
      return;
    }
  }

  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(STORAGE_KEY_EXHIBITORS);
    const list: ExhibitorProfile[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(
      STORAGE_KEY_EXHIBITORS,
      JSON.stringify(list.filter((e) => e.id !== id))
    );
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

export function subscribeExhibitorsSectionConfig(
  callback: (cfg: ExhibitorsSectionConfig) => void
): () => void {
  if (isFirebaseConfigured()) {
    const db = getFirebaseFirestore();
    if (db) {
      const unsub = onSnapshot(
        doc(db, EXHIBITORS_CONFIG_COLLECTION, EXHIBITORS_CONFIG_DOC_ID),
        (snap) => {
          if (snap.exists()) {
            callback({
              ...DEFAULT_EXHIBITORS_SECTION_CONFIG,
              ...(snap.data() as Partial<ExhibitorsSectionConfig>),
            });
          } else {
            callback(DEFAULT_EXHIBITORS_SECTION_CONFIG);
          }
        },
        () => callback(DEFAULT_EXHIBITORS_SECTION_CONFIG)
      );
      return () => unsub();
    }
  }
  callback(DEFAULT_EXHIBITORS_SECTION_CONFIG);
  return () => {};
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
