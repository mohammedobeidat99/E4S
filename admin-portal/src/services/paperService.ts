import { 
  Paper, 
  PaperStatus, 
  TrackId, 
  NewPaperSubmissionData, 
  NewAbstractSubmissionData,
  SubmissionStage
} from "@/types/paper";
import { 
  BlindedPaperView, 
  createBlindedPaperView, 
  checkReviewerConflict 
} from "@/contracts/submissions";
import { MOCK_PAPERS } from "./mockData";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";
import { firebasePaperService } from "./firebase/paperService";

export interface PaperFilterOptions {
  search?: string;
  trackId?: TrackId | "all";
  status?: PaperStatus | "all";
  stage?: SubmissionStage | "all";
  authorId?: string;
  reviewerId?: string;
  page?: number;
  limit?: number;
}

export interface PaperListResult {
  papers: Paper[];
  total: number;
  page: number;
  totalPages: number;
}

export interface IPaperService {
  listPapers(filters?: PaperFilterOptions): Promise<PaperListResult>;
  getPaperById(id: string): Promise<Paper | null>;
  getBlindedPaperForReviewer(id: string): Promise<BlindedPaperView | null>;
  submitPaper(authorId: string, data: NewPaperSubmissionData): Promise<Paper>;
  submitAbstract(
    authorId: string, 
    authorInfo: { name: string; email: string; affiliation: string },
    data: NewAbstractSubmissionData
  ): Promise<Paper>;
  submitFullPaper(
    paperId: string, 
    authorId: string, 
    file: { name: string; size: number; url?: string }, 
    supplementaryFiles?: Array<{ name: string; size: number; url?: string }>
  ): Promise<Paper>;
  submitCameraReady(
    paperId: string,
    authorId: string,
    finalPdf: { name: string; size: number; url?: string },
    copyrightForm: { name: string; size: number; url?: string },
    authorRebuttal?: string
  ): Promise<Paper>;
  updatePaperStatus(paperId: string, status: PaperStatus, note: string, adminId?: string, adminName?: string): Promise<Paper>;
  issueEditorialDecision(
    paperId: string,
    decision: PaperStatus,
    note: string,
    emailBody?: string,
    adminId?: string,
    adminName?: string
  ): Promise<{ paper: Paper; emailSent: boolean; recipient: string }>;
  assignReviewers(paperId: string, reviewerIds: string[], adminId?: string): Promise<Paper>;
  assignReviewersWithCoiCheck(
    paperId: string, 
    reviewers: Array<{ id: string; name: string; email: string; affiliation: string }>,
    adminId?: string
  ): Promise<{ paper: Paper; conflicts: Array<{ reviewerId: string; reviewerName: string; reason: string }> }>;
  togglePublishFeedback(paperId: string, publish: boolean): Promise<Paper>;
  uploadRevisedVersion(paperId: string, file: File, notes: string): Promise<Paper>;
  sendMessage(paperId: string, senderId: string, senderName: string, role: "author" | "reviewer" | "admin", content: string): Promise<Paper>;
  exportPapersCsv(): Promise<string>;
}

const STORAGE_KEY_PAPERS = "xmerg_all_papers";

function getStoredPapers(): Paper[] {
  if (typeof window === "undefined") return MOCK_PAPERS;
  const raw = localStorage.getItem(STORAGE_KEY_PAPERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_PAPERS, JSON.stringify(MOCK_PAPERS));
    return MOCK_PAPERS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return MOCK_PAPERS;
  }
}

function saveStoredPapers(papers: Paper[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_PAPERS, JSON.stringify(papers));
}

class MockPaperService implements IPaperService {
  async listPapers(filters: PaperFilterOptions = {}): Promise<PaperListResult> {
    let list = [...getStoredPapers()];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.paperCode.toLowerCase().includes(q) ||
          p.primaryAuthorName.toLowerCase().includes(q) ||
          p.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }

    if (filters.trackId && filters.trackId !== "all") {
      list = list.filter((p) => p.trackId === filters.trackId);
    }

    if (filters.status && filters.status !== "all") {
      list = list.filter((p) => p.status === filters.status);
    }

    if (filters.stage && filters.stage !== "all") {
      list = list.filter((p) => {
        if (filters.stage === "stage_1_abstract") {
          return p.stage === "stage_1_abstract" || p.status.startsWith("abstract_");
        }
        if (filters.stage === "stage_2_full_paper") {
          return p.stage === "stage_2_full_paper" || p.status.includes("paper_") || p.status === "full_paper_submitted" || p.status === "full_paper_pending";
        }
        if (filters.stage === "stage_3_camera_ready") {
          return p.stage === "stage_3_camera_ready" || p.status.includes("camera_ready") || p.status === "scheduled";
        }
        return true;
      });
    }

    if (filters.authorId) {
      list = list.filter((p) => p.primaryAuthorId === filters.authorId);
    }

    if (filters.reviewerId) {
      list = list.filter((p) => p.assignedReviewerIds.includes(filters.reviewerId!));
    }

    const total = list.length;
    const page = filters.page || 1;
    const limit = filters.limit || 15;
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      papers: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getPaperById(id: string): Promise<Paper | null> {
    const list = getStoredPapers();
    return list.find((p) => p.id === id || p.paperCode === id) || null;
  }

  async getBlindedPaperForReviewer(id: string): Promise<BlindedPaperView | null> {
    const paper = await this.getPaperById(id);
    if (!paper) return null;
    return createBlindedPaperView(paper);
  }

  /**
   * Stage 1: Abstract Submission
   */
  async submitAbstract(
    authorId: string,
    authorInfo: { name: string; email: string; affiliation: string },
    data: NewAbstractSubmissionData
  ): Promise<Paper> {
    const words = data.abstract.trim().split(/\s+/).filter(Boolean).length;
    if (words > 300) {
      throw new Error(`Abstract exceeds limit of 300 words (currently ${words} words). Please shorten your abstract.`);
    }

    const papers = getStoredPapers();
    const trackCode = data.trackId.toUpperCase().slice(0, 4);
    const nextNum = papers.filter((p) => p.trackId === data.trackId).length + 1;
    const paperCode = `E4S-${trackCode}-${String(nextNum).padStart(3, "0")}`;

    const newPaper: Paper = {
      id: `pap-${Date.now().toString(36)}`,
      paperCode,
      title: data.title,
      abstract: data.abstract,
      keywords: data.keywords,
      trackId: data.trackId,
      topic: data.topic,
      stage: "stage_1_abstract",
      primaryAuthorId: authorId,
      primaryAuthorName: authorInfo.name,
      primaryAuthorEmail: authorInfo.email,
      primaryAuthorAffiliation: authorInfo.affiliation,
      coAuthors: data.coAuthors.map((c, i) => ({ ...c, id: `coa-${Date.now()}-${i}` })),
      currentVersion: 1,
      versions: [],
      supplementaryFiles: [],
      declarationOfOriginality: data.declarations?.originalWork ?? true,
      declarations: data.declarations,
      status: "abstract_submitted",
      statusHistory: [
        {
          id: `sh-${Date.now()}`,
          fromStatus: "abstract_submitted",
          toStatus: "abstract_submitted",
          changedBy: authorId,
          changedByName: authorInfo.name,
          changedAt: new Date().toISOString(),
          note: "Stage 1 Abstract submitted by author into editorial screening queue.",
        },
      ],
      assignedReviewerIds: [],
      reviewsCount: 0,
      reviewsCompleted: 0,
      averageScore: null,
      feedbackPublished: false,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    papers.unshift(newPaper);
    saveStoredPapers(papers);

    await auditService.logAction({
      action: "abstract_submitted",
      actorId: authorId,
      actorName: authorInfo.name,
      actorRole: "author",
      targetId: newPaper.id,
      targetName: newPaper.paperCode,
      targetType: "paper",
      details: { title: newPaper.title, trackId: newPaper.trackId, words },
    });

    return newPaper;
  }

  /**
   * Stage 2: Full Paper Submission (Unlocked ONLY upon Abstract Acceptance)
   */
  async submitFullPaper(
    paperId: string,
    authorId: string,
    file: { name: string; size: number; url?: string },
    supplementaryFiles: Array<{ name: string; size: number; url?: string }> = []
  ): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Submission not found");

    const paper = papers[idx];

    // Security Gate: Ensure Stage 1 is accepted
    const isStage1Accepted = 
      paper.status === "abstract_accepted" || 
      paper.status === "full_paper_pending" ||
      paper.stage === "stage_2_full_paper";

    if (!isStage1Accepted) {
      throw new Error("Stage 2 Full Paper submission is locked. Your abstract must first be accepted by the editorial committee.");
    }

    const versionNum = (paper.currentVersion || 1) + 1;
    const fileUrl = file.url || `/mock-papers/${paper.paperCode}_Blinded_Manuscript.pdf`;

    paper.currentVersion = versionNum;
    paper.blindedPdfUrl = fileUrl;
    paper.blindedPdfFileName = file.name;
    paper.stage = "stage_2_full_paper";
    paper.status = "full_paper_submitted";
    paper.updatedAt = new Date().toISOString();

    paper.versions.unshift({
      versionNumber: versionNum,
      uploadedAt: new Date().toISOString(),
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      notes: "Blinded full manuscript submitted for double-blind peer review.",
      isBlinded: true,
    });

    if (supplementaryFiles.length > 0) {
      paper.supplementaryFiles.push(
        ...supplementaryFiles.map((sf) => ({
          name: sf.name,
          url: sf.url || `/mock-files/${sf.name}`,
          size: sf.size,
        }))
      );
    }

    paper.statusHistory.unshift({
      id: `sh-${Date.now()}`,
      fromStatus: "abstract_accepted",
      toStatus: "full_paper_submitted",
      changedBy: authorId,
      changedByName: paper.primaryAuthorName,
      changedAt: new Date().toISOString(),
      note: `Blinded Full Paper PDF (${file.name}) uploaded for double-blind review.`,
    });

    papers[idx] = paper;
    saveStoredPapers(papers);

    await auditService.logAction({
      action: "full_paper_submitted",
      actorId: authorId,
      actorName: paper.primaryAuthorName,
      actorRole: "author",
      targetId: paper.id,
      targetName: paper.paperCode,
      targetType: "paper",
      details: { fileName: file.name, fileSize: file.size },
    });

    return paper;
  }

  /**
   * Stage 3: Camera-Ready Submission (Unlocked ONLY upon Paper Acceptance)
   */
  async submitCameraReady(
    paperId: string,
    authorId: string,
    finalPdf: { name: string; size: number; url?: string },
    copyrightForm: { name: string; size: number; url?: string },
    authorRebuttal?: string
  ): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Submission not found");

    const paper = papers[idx];

    const isAccepted = 
      paper.status === "accepted" || 
      paper.status === "accepted_with_minor_revision";

    if (!isAccepted) {
      throw new Error("Camera-ready submission is locked. Your full manuscript must first be officially accepted.");
    }

    paper.cameraReadyPdfUrl = finalPdf.url || `/mock-papers/${paper.paperCode}_CameraReady.pdf`;
    paper.cameraReadyFileName = finalPdf.name;
    paper.copyrightFormUrl = copyrightForm.url || `/mock-papers/${paper.paperCode}_CopyrightSigned.pdf`;
    paper.authorRebuttal = authorRebuttal;
    paper.stage = "stage_3_camera_ready";
    paper.status = "camera_ready_submitted";
    paper.updatedAt = new Date().toISOString();

    paper.statusHistory.unshift({
      id: `sh-${Date.now()}`,
      fromStatus: "accepted",
      toStatus: "camera_ready_submitted",
      changedBy: authorId,
      changedByName: paper.primaryAuthorName,
      changedAt: new Date().toISOString(),
      note: `Camera-ready unblinded manuscript and signed copyright form submitted.`,
    });

    papers[idx] = paper;
    saveStoredPapers(papers);

    await auditService.logAction({
      action: "camera_ready_submitted",
      actorId: authorId,
      actorName: paper.primaryAuthorName,
      actorRole: "author",
      targetId: paper.id,
      targetName: paper.paperCode,
      targetType: "paper",
      details: { fileName: finalPdf.name },
    });

    return paper;
  }

  /**
   * Editorial Decision Engine with Email Notification & Dynamic Stage Unlocking
   */
  async issueEditorialDecision(
    paperId: string,
    decision: PaperStatus,
    note: string,
    emailBody?: string,
    adminId: string = "usr-001",
    adminName: string = "Dr. Zaid Al-Qadi"
  ): Promise<{ paper: Paper; emailSent: boolean; recipient: string }> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    const paper = papers[idx];
    const prevStatus = paper.status;
    paper.status = decision;

    // Stage progression logic
    if (decision === "abstract_accepted") {
      paper.stage = "stage_2_full_paper";
    } else if (decision === "accepted" || decision === "accepted_with_minor_revision") {
      paper.stage = "stage_3_camera_ready";
    }

    paper.statusHistory.unshift({
      id: `sh-${Date.now()}`,
      fromStatus: prevStatus,
      toStatus: decision,
      changedBy: adminId,
      changedByName: adminName,
      changedAt: new Date().toISOString(),
      note,
    });

    papers[idx] = paper;
    saveStoredPapers(papers);

    // Dynamic decision email dispatch
    const defaultSubject = `[E4S 2027] Editorial Decision: ${paper.paperCode} - ${paper.title}`;
    const defaultBody = emailBody || 
      `Dear ${paper.primaryAuthorName},\n\nThe editorial board for Track "${paper.trackId.toUpperCase()}" has reviewed your submission "${paper.title}".\n\nDecision: ${decision.toUpperCase()}\n\nEditorial Notes:\n${note}\n\nPlease log in to your author portal at https://e4s-2027-conference.netlify.app/portal/submissions/${paper.id} to view the next steps.\n\nBest regards,\nE4S 2027 Editorial Committee`;

    await notificationService.createNotification({
      userId: paper.primaryAuthorId,
      titleEn: `Editorial Decision: ${paper.paperCode}`,
      titleAr: `قرار هيئة التحرير: ${paper.paperCode}`,
      messageEn: `Decision reached for your submission: "${decision}". ${note}`,
      messageAr: `تم إصدار قرار لهيئتكم البحثية: "${decision}". ${note}`,
      type: decision.includes("accepted") ? "success" : decision.includes("reject") ? "error" : "info",
      actionLink: `/portal/submissions/${paper.id}`,
    });

    await auditService.logAction({
      action: `editorial_decision_${decision}`,
      actorId: adminId,
      actorName: adminName,
      actorRole: "admin",
      targetId: paper.id,
      targetName: paper.paperCode,
      targetType: "paper",
      details: { decision, note, emailSent: true, recipient: paper.primaryAuthorEmail },
    });

    return {
      paper,
      emailSent: true,
      recipient: paper.primaryAuthorEmail,
    };
  }

  async assignReviewersWithCoiCheck(
    paperId: string,
    reviewers: Array<{ id: string; name: string; email: string; affiliation: string }>,
    adminId: string = "usr-001"
  ): Promise<{ paper: Paper; conflicts: Array<{ reviewerId: string; reviewerName: string; reason: string }> }> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    const paper = papers[idx];
    const conflicts: Array<{ reviewerId: string; reviewerName: string; reason: string }> = [];

    const safeReviewerIds: string[] = [];

    for (const rev of reviewers) {
      const check = checkReviewerConflict(rev, {
        primaryAuthorEmail: paper.primaryAuthorEmail,
        primaryAuthorAffiliation: paper.primaryAuthorAffiliation,
        coAuthors: paper.coAuthors,
      });

      if (check.hasConflict) {
        conflicts.push({
          reviewerId: rev.id,
          reviewerName: rev.name,
          reason: check.reason || "Conflict of interest detected.",
        });
      } else {
        safeReviewerIds.push(rev.id);
      }
    }

    paper.assignedReviewerIds = Array.from(new Set([...paper.assignedReviewerIds, ...safeReviewerIds]));
    paper.reviewsCount = paper.assignedReviewerIds.length;
    
    if (paper.status === "full_paper_submitted") {
      paper.status = "paper_under_review";
    } else if (paper.status === "abstract_submitted") {
      paper.status = "abstract_under_review";
    }

    papers[idx] = paper;
    saveStoredPapers(papers);

    await auditService.logAction({
      action: "reviewers_assigned_with_coi",
      actorId: adminId,
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: paper.id,
      targetName: paper.paperCode,
      targetType: "paper",
      details: { assignedCount: safeReviewerIds.length, conflictsCount: conflicts.length },
    });

    return { paper, conflicts };
  }

  // Legacy compatibility methods
  async submitPaper(authorId: string, data: NewPaperSubmissionData): Promise<Paper> {
    const p = await this.submitAbstract(
      authorId,
      { name: "Dr. Reem Al-Khatib", email: "author@demo.com", affiliation: "Levant Technology University" },
      {
        title: data.title,
        abstract: data.abstract,
        keywords: data.keywords,
        trackId: data.trackId,
        topic: data.topic,
        coAuthors: data.coAuthors,
        declarations: data.declarations || {
          originalWork: true,
          ethicsCompliance: true,
          noConflictsOfInterest: true,
          agreedToPublicationTerms: true,
        },
      }
    );
    p.status = "submitted";
    saveStoredPapers(getStoredPapers());
    return p;
  }

  async updatePaperStatus(
    paperId: string,
    status: PaperStatus,
    note: string,
    adminId: string = "usr-001",
    adminName: string = "Dr. Zaid Al-Qadi"
  ): Promise<Paper> {
    const res = await this.issueEditorialDecision(paperId, status, note, undefined, adminId, adminName);
    return res.paper;
  }

  async assignReviewers(paperId: string, reviewerIds: string[], adminId: string = "usr-001"): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    papers[idx].assignedReviewerIds = reviewerIds;
    papers[idx].reviewsCount = reviewerIds.length;
    if (papers[idx].status === "submitted" || papers[idx].status === "abstract_submitted") {
      papers[idx].status = "under_review";
    }

    saveStoredPapers(papers);
    return papers[idx];
  }

  async togglePublishFeedback(paperId: string, publish: boolean): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    papers[idx].feedbackPublished = publish;
    saveStoredPapers(papers);

    if (publish) {
      await notificationService.createNotification({
        userId: papers[idx].primaryAuthorId,
        titleEn: `Peer Review Feedback Published: ${papers[idx].paperCode}`,
        titleAr: `تم نشر تقرير وملاحظات التحكيم: ${papers[idx].paperCode}`,
        messageEn: `Peer review evaluation reports are now available in your author portal for manuscript ${papers[idx].paperCode}.`,
        messageAr: `تقارير وملاحظات هيئة التحكيم العلمي أصبحت متاحة الآن للاطلاع في بوابتك للورقة ${papers[idx].paperCode}.`,
        type: "info",
        actionLink: `/portal/submissions/${papers[idx].id}`,
      });
    }

    return papers[idx];
  }

  async uploadRevisedVersion(paperId: string, file: File, notes: string): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    const nextVer = (papers[idx].currentVersion || 1) + 1;
    papers[idx].currentVersion = nextVer;
    papers[idx].versions.unshift({
      versionNumber: nextVer,
      uploadedAt: new Date().toISOString(),
      fileUrl: `/mock-papers/${papers[idx].paperCode}_v${nextVer}.pdf`,
      fileName: file.name,
      fileSize: file.size,
      notes,
    });

    papers[idx].status = "paper_under_review";
    saveStoredPapers(papers);
    return papers[idx];
  }

  async sendMessage(
    paperId: string,
    senderId: string,
    senderName: string,
    role: "author" | "reviewer" | "admin",
    content: string
  ): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId,
      senderName,
      senderRole: role,
      content,
      timestamp: new Date().toISOString(),
    };

    papers[idx].messages.push(newMsg);
    saveStoredPapers(papers);
    return papers[idx];
  }

  async exportPapersCsv(): Promise<string> {
    const papers = getStoredPapers();
    const header = "PaperCode,Title,Track,Stage,Status,Author,Affiliation,ReviewsCompleted,AverageScore\n";
    const rows = papers
      .map(
        (p) =>
          `"${p.paperCode}","${p.title.replace(/"/g, '""')}","${p.trackId}","${p.stage || 'abstract'}","${p.status}","${p.primaryAuthorName}","${p.primaryAuthorAffiliation}",${p.reviewsCompleted},${p.averageScore || ""}`
      )
      .join("\n");
    return header + rows;
  }
}

export const USE_FIREBASE_PAPERS = process.env.NEXT_PUBLIC_USE_FIREBASE === "true";

export const mockPaperService = new MockPaperService();
export { firebasePaperService };

export const paperService: IPaperService = USE_FIREBASE_PAPERS
  ? firebasePaperService
  : mockPaperService;
