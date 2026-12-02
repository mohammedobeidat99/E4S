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
} from "@/contracts/sponsors";
import { recordAuditLog } from "./auditService";
import { firebaseSponsorService } from "./firebase/sponsorService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_SPONSORS = "e4s_sponsors_list_v1";
const STORAGE_KEY_INQUIRIES = "e4s_sponsor_inquiries_v1";
const STORAGE_KEY_BOOTHS = "e4s_exhibitor_booths_v1";

const INITIAL_SPONSORS: SponsorProfile[] = [
  {
    id: "sp-01",
    companyName: "Siemens Energy Global",
    companyNameAr: "سيمنز للطاقة العالمية",
    tier: "diamond",
    logoUrl: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.siemens-energy.com",
    descriptionEn: "Global pioneer in pure-play renewable energy systems, grid stabilization, and green hydrogen solutions.",
    descriptionAr: "الرائد العالمي في حلول طاقة الهيدروجين الأخضر والشبكات الذكية لتوليد الطاقة النظيفة.",
    contactEmail: "alliances@siemens-energy.com",
    contactPhone: "+1 (336) 555-0192",
    boothNumber: "A-101",
    boothDimensionsM2: 24,
    allocatedBadges: [
      { fullName: "Dr. Marcus Vance", email: "m.vance@siemens.com", title: "VP Hydrogen Tech" },
      { fullName: "Elena Rostova", email: "e.rostova@siemens.com", title: "Chief Sustainability Architect" },
    ],
    status: "confirmed",
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-10T12:00:00Z",
  },
  {
    id: "sp-02",
    companyName: "Duke Energy Clean Transition",
    companyNameAr: "مؤسسة ديوك للطاقة النظيفة",
    tier: "platinum",
    logoUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.duke-energy.com",
    descriptionEn: "Powering North Carolina and the Southeast with carbon-neutral transmission and community solar grids.",
    descriptionAr: "شريك التحول الطاقي المستدام في ولاية كارولاينا الشمالية والشبكات الشمسية المجتمعية.",
    contactEmail: "partnerships@duke-energy.com",
    contactPhone: "+1 (336) 555-0144",
    boothNumber: "B-201",
    boothDimensionsM2: 16,
    allocatedBadges: [
      { fullName: "Sarah Jenkins, PE", email: "s.jenkins@duke-energy.com", title: "Director of Grid Innovation" }
    ],
    status: "confirmed",
    createdAt: "2026-11-04T14:30:00Z",
    updatedAt: "2026-11-12T09:15:00Z",
  },
  {
    id: "sp-03",
    companyName: "North Carolina Clean Energy Technology Center",
    companyNameAr: "مركز كارولاينا الشمالية لتقنيات الطاقة النظيفة",
    tier: "academic_partner",
    logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://nccleantech.ncsu.edu",
    descriptionEn: "Advancing clean energy economy, technology development, and industrial policy across North Carolina.",
    descriptionAr: "تعزيز سياسات الاقتصاد الدائري وتطوير ابتكارات الطاقة النظيفة في المؤسسات الأكاديمية.",
    contactEmail: "clean-energy@ncat.edu",
    contactPhone: "+1 (336) 285-4000",
    boothNumber: "C-305",
    boothDimensionsM2: 0,
    allocatedBadges: [
      { fullName: "Prof. Kenneth Alston", email: "k.alston@ncat.edu", title: "Executive Director" }
    ],
    status: "confirmed",
    createdAt: "2026-11-08T11:00:00Z",
    updatedAt: "2026-11-08T11:00:00Z",
  },
];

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
