/**
 * E4S International Conference 2027 — Sponsor & Exhibitor Service
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

import {
  SponsorProfile,
  SponsorInquiry,
  ExhibitorBooth,
  SponsorTier,
  SPONSOR_TIER_CONFIG,
  SponsorsSectionConfig,
  DEFAULT_SPONSORS_SECTION_CONFIG,
} from "@/contracts/sponsors";
import { recordAuditLog } from "./auditService";
import { firebaseSponsorService } from "./firebase/sponsorService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_SPONSORS = "e4s_sponsors_list_v1";
const STORAGE_KEY_INQUIRIES = "e4s_sponsor_inquiries_v1";
const STORAGE_KEY_BOOTHS = "e4s_exhibitor_booths_v1";

const INITIAL_SPONSORS: SponsorProfile[] = [];

const INITIAL_BOOTHS: ExhibitorBooth[] = [
  {
    boothNumber: "A-101",
    hall: "Grand Ballroom",
    dimensionsM2: 24,
    status: "occupied",
    assignedSponsorId: "sp-01",
    assignedCompanyName: "Siemens Energy Global",
    powerRequirementsKw: 15,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "A-102",
    hall: "Grand Ballroom",
    dimensionsM2: 24,
    status: "available",
    powerRequirementsKw: 15,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "B-201",
    hall: "Innovation Pavilion",
    dimensionsM2: 16,
    status: "occupied",
    assignedSponsorId: "sp-02",
    assignedCompanyName: "Duke Energy Clean Transition",
    powerRequirementsKw: 10,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "B-202",
    hall: "Innovation Pavilion",
    dimensionsM2: 16,
    status: "available",
    powerRequirementsKw: 10,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "C-301",
    hall: "Academic Concourse",
    dimensionsM2: 9,
    status: "available",
    powerRequirementsKw: 5,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "C-302",
    hall: "Academic Concourse",
    dimensionsM2: 9,
    status: "available",
    powerRequirementsKw: 5,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "D-401",
    hall: "Innovation Pavilion",
    dimensionsM2: 6,
    status: "available",
    powerRequirementsKw: 5,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
  {
    boothNumber: "D-402",
    hall: "Innovation Pavilion",
    dimensionsM2: 6,
    status: "available",
    powerRequirementsKw: 5,
    hasWifiHighSpeed: true,
    setupDeadline: "2027-06-14T18:00:00Z",
  },
];

export async function getSponsors(): Promise<SponsorProfile[]> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.getSponsors(INITIAL_SPONSORS);
  }
  if (typeof window === "undefined") return INITIAL_SPONSORS;
  const raw = localStorage.getItem(STORAGE_KEY_SPONSORS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(INITIAL_SPONSORS));
    return INITIAL_SPONSORS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_SPONSORS;
  }
}

export async function saveSponsor(sponsor: SponsorProfile, operatorUid = "admin"): Promise<void> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.saveSponsor(sponsor, operatorUid);
  }
  const current = await getSponsors();
  const idx = current.findIndex((s) => s.id === sponsor.id);
  let updated: SponsorProfile[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...sponsor, updatedAt: new Date().toISOString() };
  } else {
    updated = [sponsor, ...current];
  }
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(updated));
  }
  recordAuditLog({
    action: idx >= 0 ? "update" : "create",
    actorId: operatorUid,
    actorName: "Administrator",
    actorRole: "admin",
    targetType: "setting",
    targetId: sponsor.id,
    details: { companyName: sponsor.companyName, tier: sponsor.tier },
  });
}

export async function deleteSponsor(id: string, operatorUid = "admin"): Promise<void> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.deleteSponsor(id, operatorUid);
  }
  const current = await getSponsors();
  const filtered = current.filter((s) => s.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(filtered));
  }
}

export function subscribeSponsors(callback: (sponsors: SponsorProfile[]) => void): () => void {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.subscribeSponsors(callback);
  }
  getSponsors().then(callback);
  return () => {};
}

export async function getSponsorsSectionConfig(): Promise<SponsorsSectionConfig> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.getSectionConfig();
  }
  return DEFAULT_SPONSORS_SECTION_CONFIG;
}

export function subscribeSponsorsSectionConfig(
  callback: (config: SponsorsSectionConfig) => void
): () => void {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.subscribeSectionConfig(callback);
  }
  callback(DEFAULT_SPONSORS_SECTION_CONFIG);
  return () => {};
}

export async function saveSponsorsSectionConfig(
  updates: Partial<SponsorsSectionConfig>
): Promise<SponsorsSectionConfig> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.saveSectionConfig(updates);
  }
  return { ...DEFAULT_SPONSORS_SECTION_CONFIG, ...updates };
}

export async function getExhibitorBooths(): Promise<ExhibitorBooth[]> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.getExhibitorBooths(INITIAL_BOOTHS);
  }
  if (typeof window === "undefined") return INITIAL_BOOTHS;
  const raw = localStorage.getItem(STORAGE_KEY_BOOTHS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_BOOTHS, JSON.stringify(INITIAL_BOOTHS));
    return INITIAL_BOOTHS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_BOOTHS;
  }
}

export async function reserveBooth(
  boothNumber: string,
  sponsorId: string,
  companyName: string
): Promise<boolean> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.reserveBooth(boothNumber, sponsorId, companyName);
  }
  const booths = await getExhibitorBooths();
  const target = booths.find((b) => b.boothNumber === boothNumber);
  if (!target || target.status === "occupied") return false;

  target.status = "occupied";
  target.assignedSponsorId = sponsorId;
  target.assignedCompanyName = companyName;

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_BOOTHS, JSON.stringify(booths));
  }
  return true;
}

export async function submitSponsorInquiry(
  inquiry: Omit<SponsorInquiry, "id" | "status" | "createdAt">
): Promise<SponsorInquiry> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.submitSponsorInquiry(inquiry);
  }
  const newInquiry: SponsorInquiry = {
    ...inquiry,
    id: `inq-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(STORAGE_KEY_INQUIRIES);
    const list: SponsorInquiry[] = raw ? JSON.parse(raw) : [];
    list.unshift(newInquiry);
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(list));
  }
  return newInquiry;
}

export async function getSponsorInquiries(): Promise<SponsorInquiry[]> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.getSponsorInquiries();
  }
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY_INQUIRIES);
  return raw ? JSON.parse(raw) : [];
}

export async function updateInquiryStatus(
  id: string,
  status: SponsorInquiry["status"]
): Promise<void> {
  if (isFirebaseConfigured()) {
    return firebaseSponsorService.updateInquiryStatus(id, status);
  }
  if (typeof window === "undefined") return;
  const list = await getSponsorInquiries();
  const target = list.find((i) => i.id === id);
  if (target) {
    target.status = status;
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(list));
  }
}
