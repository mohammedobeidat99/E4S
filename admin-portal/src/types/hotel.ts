export interface PartnerHotel {
  id: string;
  nameEn: string;
  nameAr: string;
  starsEn: string;
  starsAr: string;
  distanceEn: string;
  distanceAr: string;
  rateEn: string;
  rateAr: string;
  promoCode: string;
  bookingUrl?: string;
  imageUrl?: string;
  order: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HotelSectionSettings {
  sectionTitleEn: string;
  sectionTitleAr: string;
  isVisible: boolean;
  updatedAt?: string;
}

export type CreateHotelInput = Omit<PartnerHotel, "id" | "createdAt" | "updatedAt">;
export type UpdateHotelInput = Partial<CreateHotelInput>;
