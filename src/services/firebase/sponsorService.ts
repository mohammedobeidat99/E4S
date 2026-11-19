import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  SponsorProfile,
  SponsorInquiry,
  ExhibitorBooth,
} from "@/contracts/sponsors";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";

const SPONSORS_COLLECTION = "sponsors";
const INQUIRIES_COLLECTION = "sponsor_inquiries";
const BOOTHS_COLLECTION = "exhibitor_booths";

export class FirebaseSponsorService {
  private sponsorsSeeded = false;
  private boothsSeeded = false;

  private async ensureSponsorsSeeded(initialSponsors: SponsorProfile[]): Promise<void> {
    if (this.sponsorsSeeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snap = await getDocs(collection(db, SPONSORS_COLLECTION));
      if (snap.empty) {
        for (const sp of initialSponsors) {
          await setDoc(doc(db, SPONSORS_COLLECTION, sp.id), {
            ...sp,
            updatedAt: new Date().toISOString(),
          });
        }
      }
      this.sponsorsSeeded = true;
    } catch (err) {
      console.warn("ensureSponsorsSeeded error:", err);
    }
  }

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

    await this.ensureSponsorsSeeded(initialSponsors);

    try {
      const snap = await getDocs(collection(db, SPONSORS_COLLECTION));
      if (snap.empty) return initialSponsors;
      return snap.docs.map((d) => d.data() as SponsorProfile);
    } catch (err) {
      console.error("FirebaseSponsorService.getSponsors error:", err);
      return initialSponsors;
    }
  }

  async saveSponsor(sponsor: SponsorProfile, operatorUid = "admin"): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) throw new Error("Firestore not initialized");

    const id = sponsor.id || `sp-${Date.now().toString(36)}`;
    const data: SponsorProfile = {
      ...sponsor,
      id,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, SPONSORS_COLLECTION, id), data, { merge: true });

    await auditService.logAction({
      action: "sponsor_saved",
      actorId: operatorUid,
      actorName: "E4S Conference Directorate",
      actorRole: "admin",
      targetId: id,
      targetName: sponsor.companyName,
      targetType: "setting",
      details: { tier: sponsor.tier },
    });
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
