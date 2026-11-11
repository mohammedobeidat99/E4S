import { Paper, PaperStatus, TrackId, NewPaperSubmissionData } from "@/types/paper";
import { MOCK_PAPERS } from "./mockData";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

export interface PaperFilterOptions {
  search?: string;
  trackId?: TrackId | "all";
  status?: PaperStatus | "all";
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
  submitPaper(authorId: string, data: NewPaperSubmissionData): Promise<Paper>;
  updatePaperStatus(paperId: string, status: PaperStatus, note: string, adminId?: string, adminName?: string): Promise<Paper>;
  assignReviewers(paperId: string, reviewerIds: string[], adminId?: string): Promise<Paper>;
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

  async submitPaper(authorId: string, data: NewPaperSubmissionData): Promise<Paper> {
    const papers = getStoredPapers();
    const trackUpper = data.trackId.toUpperCase();
    const nextNum = papers.filter((p) => p.trackId === data.trackId).length + 1;
    const paperCode = `XM-${trackUpper}-${String(nextNum).padStart(3, "0")}`;

    const newPaper: Paper = {
      id: `pap-${Date.now().toString(36)}`,
      paperCode,
      title: data.title,
      abstract: data.abstract,
      keywords: data.keywords,
      trackId: data.trackId,
      primaryAuthorId: authorId,
      primaryAuthorName: "Dr. Reem Al-Khatib",
      primaryAuthorEmail: "author@demo.com",
      primaryAuthorAffiliation: "Levant Technology University",
      coAuthors: data.coAuthors.map((c, i) => ({ ...c, id: `coa-${Date.now()}-${i}` })),
      currentVersion: 1,
      versions: [
        {
          versionNumber: 1,
          uploadedAt: new Date().toISOString(),
          fileUrl: `/mock-papers/${paperCode}_Manuscript.pdf`,
          fileName: data.file.name,
          fileSize: data.file.size,
          notes: "Initial submission for double-blind review",
        },
      ],
      supplementaryFiles: (data.supplementaryFiles || []).map((f) => ({
        name: f.name,
        url: `/mock-files/${f.name}`,
        size: f.size,
      })),
      declarationOfOriginality: data.declarationOfOriginality,
      status: "submitted",
      statusHistory: [
        {
          id: `sh-${Date.now()}`,
          fromStatus: "submitted",
          toStatus: "submitted",
          changedBy: authorId,
          changedByName: "Dr. Reem Al-Khatib",
          changedAt: new Date().toISOString(),
          note: "Paper submitted by author and logged into editorial review queue.",
        },
      ],
      assignedReviewerIds: [],
      reviewsCount: 0,
      reviewsCompleted: 0,
      averageScore: null,
      feedbackPublished: false,
      plagiarismCheckScore: 5,
      plagiarismCheckStatus: "passed",
      messages: [],
    };

    papers.unshift(newPaper);
    saveStoredPapers(papers);

    await auditService.logAction({
      action: "paper_submitted",
      actorId: authorId,
      actorName: "Dr. Reem Al-Khatib",
      actorRole: "author",
      targetId: newPaper.id,
      targetName: newPaper.paperCode,
      targetType: "paper",
      details: { title: newPaper.title, trackId: newPaper.trackId },
    });

    return newPaper;
  }

  async updatePaperStatus(
    paperId: string,
    status: PaperStatus,
    note: string,
    adminId: string = "usr-001",
    adminName: string = "Dr. Zaid Al-Qadi"
  ): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    const target = papers[idx];
    const prevStatus = target.status;
    target.status = status;

    target.statusHistory.unshift({
      id: `sh-${Date.now()}`,
      fromStatus: prevStatus,
      toStatus: status,
      changedBy: adminId,
      changedByName: adminName,
      changedAt: new Date().toISOString(),
      note,
    });

    papers[idx] = target;
    saveStoredPapers(papers);

    // Automatic notification to author
    await notificationService.createNotification({
      userId: target.primaryAuthorId,
      titleEn: `Paper Status Updated: ${target.paperCode}`,
      titleAr: `تحديث حالة الورقة البحثية: ${target.paperCode}`,
      messageEn: `Your paper status has been updated to "${status}". Note: ${note}`,
      messageAr: `تم تحديث حالة ورقتكم البحثية إلى "${status}". ملاحظة المحرر: ${note}`,
      type: status === "accepted" || status === "accepted_with_minor_revision" ? "success" : status === "rejected" ? "error" : "info",
      actionLink: `/portal/submissions/${target.id}`,
    });

    // Record audit
    await auditService.logAction({
      action: `paper_status_changed_to_${status}`,
      actorId: adminId,
      actorName: adminName,
      actorRole: "admin",
      targetId: target.id,
      targetName: target.paperCode,
      targetType: "paper",
      details: { fromStatus: prevStatus, toStatus: status, note },
    });

    return target;
  }

  async assignReviewers(paperId: string, reviewerIds: string[], adminId: string = "usr-001"): Promise<Paper> {
    const papers = getStoredPapers();
    const idx = papers.findIndex((p) => p.id === paperId);
    if (idx === -1) throw new Error("Paper not found");

    papers[idx].assignedReviewerIds = reviewerIds;
    papers[idx].reviewsCount = reviewerIds.length;
    if (papers[idx].status === "submitted") {
      papers[idx].status = "under_review";
    }

    saveStoredPapers(papers);

    await auditService.logAction({
      action: "reviewers_assigned",
      actorId: adminId,
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: papers[idx].id,
      targetName: papers[idx].paperCode,
      targetType: "paper",
      details: { assignedReviewersCount: reviewerIds.length },
    });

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

    // Update status to under_review
    papers[idx].status = "under_review";
    papers[idx].statusHistory.unshift({
      id: `sh-${Date.now()}`,
      fromStatus: "revision_required",
      toStatus: "under_review",
      changedBy: papers[idx].primaryAuthorId,
      changedByName: papers[idx].primaryAuthorName,
      changedAt: new Date().toISOString(),
      note: `Revised version v${nextVer} submitted by author with notes: ${notes}`,
    });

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

    papers[idx].messages.push({
      id: `msg-${Date.now()}`,
      senderId,
      senderName,
      senderRole: role,
      content,
      timestamp: new Date().toISOString(),
    });

    saveStoredPapers(papers);
    return papers[idx];
  }

  async exportPapersCsv(): Promise<string> {
    const papers = getStoredPapers();
    const headers = [
      "Paper Code",
      "Title",
      "Track",
      "Status",
      "Primary Author",
      "Email",
      "Affiliation",
      "Co-authors Count",
      "Reviews Completed",
      "Average Score",
      "Submitted At",
    ];

    const rows = papers.map((p) => [
      p.paperCode,
      `"${p.title.replace(/"/g, '""')}"`,
      p.trackId.toUpperCase(),
      p.status,
      `"${p.primaryAuthorName}"`,
      p.primaryAuthorEmail,
      `"${p.primaryAuthorAffiliation.replace(/"/g, '""')}"`,
      p.coAuthors.length,
      `${p.reviewsCompleted}/${p.reviewsCount}`,
      p.averageScore || "N/A",
      p.versions[0]?.uploadedAt || "",
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }
}

export const paperService: IPaperService = new MockPaperService();
