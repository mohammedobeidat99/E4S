/**
 * E4S International Conference 2027 — Sponsors, Exhibitors & Invoicing Contracts
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

export type SponsorTier = "diamond" | "platinum" | "gold" | "silver" | "academic_partner";

export interface SponsorTierBenefits {
  tier: SponsorTier;
  titleEn: string;
  titleAr: string;
  priceUsd: number;
  boothSizeM2: number;
  boothLocation: "prime_entrance" | "innovation_hall" | "standard";
  delegatePasses: number;
  vipGalaSeats: number;
  plenarySpeakingMinutes: number;
  digitalCatalogAd: "double_spread" | "full_page" | "half_page" | "logo_only";
  hasLanyardLogo: boolean;
  hasBannerLogo: boolean;
  hasProceedingsLogo: boolean;
  maxSlots: number;
}

export const SPONSOR_TIER_CONFIG: Record<SponsorTier, SponsorTierBenefits> = {
  diamond: {
    tier: "diamond",
    titleEn: "Diamond Strategic Partner",
    titleAr: "الشريك الاستراتيجي الماسي",
    priceUsd: 25000,
    boothSizeM2: 24,
    boothLocation: "prime_entrance",
    delegatePasses: 10,
    vipGalaSeats: 10,
    plenarySpeakingMinutes: 10,
    digitalCatalogAd: "double_spread",
    hasLanyardLogo: true,
    hasBannerLogo: true,
    hasProceedingsLogo: true,
    maxSlots: 2,
  },
  platinum: {
    tier: "platinum",
    titleEn: "Platinum Sponsor",
    titleAr: "الراعي البلاتيني",
    priceUsd: 15000,
    boothSizeM2: 16,
    boothLocation: "innovation_hall",
    delegatePasses: 6,
    vipGalaSeats: 6,
    plenarySpeakingMinutes: 5,
    digitalCatalogAd: "full_page",
    hasLanyardLogo: false,
    hasBannerLogo: true,
    hasProceedingsLogo: true,
    maxSlots: 4,
  },
  gold: {
    tier: "gold",
    titleEn: "Gold Sponsor",
    titleAr: "الراعي الذهبي",
    priceUsd: 7500,
    boothSizeM2: 9,
    boothLocation: "standard",
    delegatePasses: 4,
    vipGalaSeats: 3,
    plenarySpeakingMinutes: 0,
    digitalCatalogAd: "half_page",
    hasLanyardLogo: false,
    hasBannerLogo: true,
    hasProceedingsLogo: true,
    maxSlots: 8,
  },
  silver: {
    tier: "silver",
    titleEn: "Silver Sponsor",
    titleAr: "الراعي الفضي",
    priceUsd: 3500,
    boothSizeM2: 6,
    boothLocation: "standard",
    delegatePasses: 2,
    vipGalaSeats: 1,
    plenarySpeakingMinutes: 0,
    digitalCatalogAd: "logo_only",
    hasLanyardLogo: false,
    hasBannerLogo: false,
    hasProceedingsLogo: true,
    maxSlots: 12,
  },
  academic_partner: {
    tier: "academic_partner",
    titleEn: "Academic & Institutional Partner",
    titleAr: "الشريك الأكاديمي والمؤسسي",
    priceUsd: 1500,
    boothSizeM2: 0,
    boothLocation: "standard",
    delegatePasses: 2,
    vipGalaSeats: 0,
    plenarySpeakingMinutes: 0,
    digitalCatalogAd: "logo_only",
    hasLanyardLogo: false,
    hasBannerLogo: false,
    hasProceedingsLogo: true,
    maxSlots: 20,
  },
};

export interface SponsorInquiry {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  country: string;
  targetTier: SponsorTier;
  message?: string;
  status: "pending" | "contacted" | "contracted" | "declined";
  createdAt: string;
}

export interface SponsorProfile {
  id: string;
  companyName: string;
  companyNameAr?: string;
  tier: SponsorTier;
  logoUrl?: string;
  vectorLogoUrl?: string; // SVG or EPS
  websiteUrl?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  contactEmail: string;
  contactPhone?: string;
  boothNumber?: string;
  boothDimensionsM2: number;
  allocatedBadges: Array<{
    fullName: string;
    email: string;
    title: string;
  }>;
  status: "active" | "pending_payment" | "confirmed";
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue" | "cancelled";
export type PaymentMethod = "stripe_card" | "bank_wire" | "cheque" | "complimentary";

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPriceUsd: number;
  totalUsd: number;
}

export interface InvoiceContract {
  id: string;
  invoiceNumber: string; // e.g. INV-2027-E4S-0104
  recipientName: string;
  recipientEmail: string;
  organization: string;
  taxOrVatId?: string;
  billingAddress: string;
  items: InvoiceLineItem[];
  subtotalUsd: number;
  taxUsd: number;
  totalUsd: number;
  currency: "USD";
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  pdfUrl?: string;
  notes?: string;
}

export interface ExhibitorBooth {
  boothNumber: string; // e.g. A-101, B-204
  hall: "Grand Ballroom" | "Innovation Pavilion" | "Academic Concourse";
  dimensionsM2: number;
  status: "available" | "reserved" | "occupied";
  assignedSponsorId?: string;
  assignedCompanyName?: string;
  powerRequirementsKw?: number;
  hasWifiHighSpeed: boolean;
  setupDeadline: string; // June 14, 2027 18:00 EST
}

/**
 * Calculates total invoice sum from line items
 */
export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxRatePercent = 0
): { subtotal: number; tax: number; total: number } {
  const subtotal = items.reduce((acc, item) => acc + item.quantity * item.unitPriceUsd, 0);
  const tax = Math.round((subtotal * (taxRatePercent / 100)) * 100) / 100;
  const total = subtotal + tax;
  return { subtotal, tax, total };
}
