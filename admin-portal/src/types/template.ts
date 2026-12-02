export interface PaperTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  formatBadge: string; // e.g. "DOCX", "LATEX", "PDF", "CHECKLIST", "GUIDELINES"
  fileUrl: string;
  fileName?: string;
  fileSizeBytes?: number;
  actionLabelEn: string;
  actionLabelAr: string;
  actionType: "download" | "link";
  checklistItemsEn?: string[];
  checklistItemsAr?: string[];
  order: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateSectionSettings {
  sectionTitleEn: string;
  sectionTitleAr: string;
  guidelinesEn: string;
  guidelinesAr: string;
  isVisible: boolean;
  updatedAt?: string;
}

export type CreateTemplateInput = Omit<PaperTemplate, "id" | "createdAt" | "updatedAt">;
export type UpdateTemplateInput = Partial<CreateTemplateInput>;
