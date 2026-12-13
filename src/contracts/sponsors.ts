/**
 * E4S International Conference 2027 — Sponsors, Exhibitors & Invoicing Contracts
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

export type SponsorTier = "diamond" | "platinum" | "gold" | "silver" | "academic_partner" | "institutional";

export interface SponsorTierBenefits {
  tier: SponsorTier;
  titleEn: string;
  titleAr: string;
  priceUsd: number;
  priceDisplay?: string;
  boothSizeM2: number;
  boothLocation: "prime_entrance" | "innovation_hall" | "standard" | "none";
  delegatePasses: number;
  vipGalaSeats: number;
  plenarySpeakingMinutes: number;
  digitalCatalogAd: "double_spread" | "full_page" | "half_page" | "logo_only" | "program_recognition" | "none";
  hasLanyardLogo: boolean;
  hasBannerLogo: boolean;
  hasProceedingsLogo: boolean;
  maxSlots?: number;
  benefits: string[];
}

export const SPONSOR_TIER_CONFIG: Record<SponsorTier, SponsorTierBenefits> = {
  diamond: {
    tier: "diamond",
    titleEn: "Diamond Strategic Partner",
    titleAr: "الشريك الاستراتيجي الماسي",
    priceUsd: 50000,
    priceDisplay: "$50,000",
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
    benefits: [
      "Title recognition",
      "24 m² premium booth",
      "10 registrations",
      "10 VIP dinner seats",
      "10-minute keynote",
      "Double-page program advertisement",
      "Homepage hero logo",
      "Exclusive conference lanyard sponsorship",
      "Featured sponsor profile",
    ],
  },
  platinum: {
    tier: "platinum",
    titleEn: "Platinum Sponsor",
    titleAr: "الراعي البلاتيني",
    priceUsd: 30000,
    priceDisplay: "$30,000",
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
    benefits: [
      "16 m² premium booth",
      "6 registrations",
      "6 VIP seats",
      "5-minute plenary address",
      "Full-page advertisement",
      "Homepage logo placement",
    ],
  },
  gold: {
    tier: "gold",
    titleEn: "Gold Sponsor",
    titleAr: "الراعي الذهبي",
    priceUsd: 15000,
    priceDisplay: "$15,000",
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
    benefits: [
      "9 m² booth",
      "4 registrations",
      "3 VIP seats",
      "Half-page advertisement",
      "Website logo placement",
    ],
  },
  silver: {
    tier: "silver",
    titleEn: "Silver Sponsor",
    titleAr: "الراعي الفضي",
    priceUsd: 7000,
    priceDisplay: "$7,000",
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
    benefits: [
      "6 m² booth",
      "2 registrations",
      "1 VIP seat",
      "Logo in conference program",
      "Website sponsor listing",
    ],
  },
  academic_partner: {
    tier: "academic_partner",
    titleEn: "Academic Partner",
    titleAr: "الشريك الأكاديمي",
    priceUsd: 0,
    priceDisplay: "Free / By Invitation",
    boothSizeM2: 0,
    boothLocation: "none",
    delegatePasses: 0,
    vipGalaSeats: 0,
    plenarySpeakingMinutes: 0,
    digitalCatalogAd: "logo_only",
    hasLanyardLogo: false,
    hasBannerLogo: false,
    hasProceedingsLogo: true,
    maxSlots: 20,
    benefits: [
      "Logo placement",
      "Faculty participation",
      "Reviewer nominations",
      "Student competition access",
    ],
  },
  institutional: {
    tier: "institutional",
    titleEn: "Institutional Sponsor",
    titleAr: "الراعي المؤسسي",
    priceUsd: 3000,
    priceDisplay: "$3,000",
    boothSizeM2: 0,
    boothLocation: "none",
    delegatePasses: 2,
    vipGalaSeats: 0,
    plenarySpeakingMinutes: 0,
    digitalCatalogAd: "program_recognition",
    hasLanyardLogo: false,
    hasBannerLogo: false,
    hasProceedingsLogo: true,
    maxSlots: 15,
    benefits: [
      "Branding package",
      "2 registrations",
      "Logo placement",
      "Program recognition",
    ],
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
  bannerUrl?: string;
  promoVideoUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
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
  isVisible?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorsSectionConfig {
  showSection: boolean;
  sectionTitle: string;
  sectionSubtitle: string;
  updatedAt?: string;
}

export const DEFAULT_SPONSORS_SECTION_CONFIG: SponsorsSectionConfig = {
  showSection: true,
  sectionTitle: "E4S 2027 Strategic Sponsors",
  sectionSubtitle:
    "Leading energy systems corporations and accredited research centers accelerating the sustainable transition.",
};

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
