export interface Speaker {
  id: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  titleAr: string;
  affiliationEn: string;
  affiliationAr: string;
  bioEn: string;
  bioAr: string;
  talkTitleEn: string;
  talkTitleAr: string;
  imageUrl: string;
  photoUrl?: string;
  trackId: string;
  isKeynote: boolean;
  order?: number;
  linkedinUrl?: string;
  orcidUrl?: string;
  email?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateSpeakerInput = Omit<Speaker, "id" | "createdAt" | "updatedAt">;
export type UpdateSpeakerInput = Partial<CreateSpeakerInput>;
