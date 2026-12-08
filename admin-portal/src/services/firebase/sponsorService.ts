import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  SponsorProfile,
  SponsorInquiry,
  ExhibitorBooth,
  SponsorsSectionConfig,
  DEFAULT_SPONSORS_SECTION_CONFIG,
} from "@/contracts/sponsors";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";

const SPONSORS_COLLECTION = "sponsors";
const SPONSORS_CONFIG_COLLECTION = "sponsors_config";
const SPONSORS_CONFIG_DOC_ID = "main";
const INQUIRIES_COLLECTION = "sponsor_inquiries";
const BOOTHS_COLLECTION = "exhibitor_booths";

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = v;
  }
  return result;
}

export class FirebaseSponsorService {
  private boothsSeeded = false;

  private async ensureBoothsSeeded(initialBooths: ExhibitorBooth[]): Promise<void> {
    if (this.boothsSeeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snap = await getDocs(collection(db, BOOTHS_COLLECTION));
      if (snap.empty) {
        for (const b of initialBooths) {
          await setDoc(doc(db, BOOTHS_COLLECTION, b.boothNumber), b);
        }
      }
      this.boothsSeeded = true;
    } catch (err) {
      console.warn("ensureBoothsSeeded error:", err);
    }
  }

  async getSponsors(initialSponsors: SponsorProfile[]): Promise<SponsorProfile[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return initialSponsors;

    try {
      const snap = await getDocs(collection(db, SPONSORS_COLLECTION));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SponsorProfile, "id">),
      }));
    } catch (err) {
      console.error("FirebaseSponsorService.getSponsors error:", err);
      return [];
    }
  }

  subscribeSponsors(callback: (sponsors: SponsorProfile[]) => void): () => void {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      callback([]);
      return () => {};
    }

    const unsub = onSnapshot(
      collection(db, SPONSORS_COLLECTION),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SponsorProfile, "id">),
        }));
        callback(list);
      },
      (err) => {
        console.error("FirebaseSponsorService.subscribeSponsors error:", err);
        callback([]);
      }
    );

    return () => unsub();
  }

  async saveSponsor(sponsor: SponsorProfile, operatorUid = "admin"): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const id = sponsor.id || `sp-${Date.now().toString(36)}`;
    const data: SponsorProfile = {
      ...sponsor,
      id,
      isVisible: sponsor.isVisible !== false,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, SPONSORS_COLLECTION, id), cleanForFirestore(data), {
      merge: true,
    });

    await auditService
      .logAction({
        action: "sponsor_saved",
        actorId: operatorUid,
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: id,
        targetName: sponsor.companyName,
        targetType: "setting",
        details: { tier: sponsor.tier, isVisible: data.isVisible },
      })
      .catch(() => {});
  }

  async deleteSponsor(id: string, operatorUid = "admin"): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    await deleteDoc(doc(db, SPONSORS_COLLECTION, id));

    await auditService
      .logAction({
        action: "sponsor_deleted",
        actorId: operatorUid,
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: id,
        targetName: id,
        targetType: "setting",
      })
      .catch(() => {});
  }

  async getSectionConfig(): Promise<SponsorsSectionConfig> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return DEFAULT_SPONSORS_SECTION_CONFIG;

    try {
      const snap = await getDoc(
        doc(db, SPONSORS_CONFIG_COLLECTION, SPONSORS_CONFIG_DOC_ID)
      );
      if (snap.exists()) {
        return {
          ...DEFAULT_SPONSORS_SECTION_CONFIG,
          ...(snap.data() as Partial<SponsorsSectionConfig>),
        };
      }
      return DEFAULT_SPONSORS_SECTION_CONFIG;
    } catch {
      return DEFAULT_SPONSORS_SECTION_CONFIG;
    }
  }

  subscribeSectionConfig(
    callback: (config: SponsorsSectionConfig) => void
  ): () => void {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) {
      callback(DEFAULT_SPONSORS_SECTION_CONFIG);
      return () => {};
    }

    const unsub = onSnapshot(
      doc(db, SPONSORS_CONFIG_COLLECTION, SPONSORS_CONFIG_DOC_ID),
      (snap) => {
        if (snap.exists()) {
          callback({
            ...DEFAULT_SPONSORS_SECTION_CONFIG,
            ...(snap.data() as Partial<SponsorsSectionConfig>),
          });
        } else {
          callback(DEFAULT_SPONSORS_SECTION_CONFIG);
        }
      },
      () => callback(DEFAULT_SPONSORS_SECTION_CONFIG)
    );

    return () => unsub();
  }

  async saveSectionConfig(
    updates: Partial<SponsorsSectionConfig>
  ): Promise<SponsorsSectionConfig> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const current = await this.getSectionConfig();
    const merged: SponsorsSectionConfig = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(
      doc(db, SPONSORS_CONFIG_COLLECTION, SPONSORS_CONFIG_DOC_ID),
      cleanForFirestore(merged),
      { merge: true }
    );
    return merged;
  }

  async getExhibitorBooths(initialBooths: ExhibitorBooth[]): Promise<ExhibitorBooth[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return initialBooths;

    await this.ensureBoothsSeeded(initialBooths);

    try {
      const snap = await getDocs(collection(db, BOOTHS_COLLECTION));
      if (snap.empty) return initialBooths;
      return snap.docs.map((d) => d.data() as ExhibitorBooth);
    } catch (err) {
      console.error("FirebaseSponsorService.getExhibitorBooths error:", err);
      return initialBooths;
    }
  }

  async reserveBooth(
    boothNumber: string,
    sponsorId: string,
    companyName: string
  ): Promise<boolean> {
    const db = getFirebaseFirestore();
    if (!db) return false;

    const bDoc = doc(db, BOOTHS_COLLECTION, boothNumber);
    const snap = await getDoc(bDoc);
    if (!snap.exists()) return false;
    const current = snap.data() as ExhibitorBooth;
    if (current.status === "occupied") return false;

    await updateDoc(bDoc, {
      status: "occupied",
      assignedSponsorId: sponsorId,
      assignedCompanyName: companyName,
      updatedAt: new Date().toISOString(),
    });

    return true;
  }

  async submitSponsorInquiry(
    inquiry: Omit<SponsorInquiry, "id" | "status" | "createdAt">
  ): Promise<SponsorInquiry> {
    const db = getFirebaseFirestore();
    const id = `inq-${Date.now()}`;
    const newInquiry: SponsorInquiry = {
      ...inquiry,
      id,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    if (db) {
      await setDoc(doc(db, INQUIRIES_COLLECTION, id), newInquiry);
    }

    return newInquiry;
  }

  async getSponsorInquiries(): Promise<SponsorInquiry[]> {
    const db = getFirebaseFirestore();
    if (!db) return [];

    try {
      const snap = await getDocs(collection(db, INQUIRIES_COLLECTION));
      return snap.docs.map((d) => d.data() as SponsorInquiry);
    } catch (err) {
      console.error("FirebaseSponsorService.getSponsorInquiries error:", err);
      return [];
    }
  }

  async updateInquiryStatus(
    id: string,
    status: SponsorInquiry["status"]
  ): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) return;

    await updateDoc(doc(db, INQUIRIES_COLLECTION, id), {
      status,
      updatedAt: new Date().toISOString(),
    });
  }
}

export const firebaseSponsorService = new FirebaseSponsorService();
