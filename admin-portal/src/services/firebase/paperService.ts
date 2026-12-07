import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fsLimit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  Paper,
  PaperStatus,
  TrackId,
  NewPaperSubmissionData,
  NewAbstractSubmissionData,
  SubmissionStage,
} from "@/types/paper";
import {
  BlindedPaperView,
  createBlindedPaperView,
  checkReviewerConflict,
} from "@/contracts/submissions";
import type {
  IPaperService,
  PaperFilterOptions,
  PaperListResult,
} from "@/services/paperService";
import { auditService } from "@/services/auditService";
import { notificationService } from "@/services/notificationService";
import { storageService } from "@/services/storageService";
import { sendTransactionalEmail } from "@/services/emailService";
import { fileToDataUrl } from "@/lib/downloadFile";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

const PAPERS_COLLECTION = "papers";

function mapDocToPaper(id: string, data: Record<string, unknown>): Paper {
  const now = new Date().toISOString();

  let createdAt = now;
  if (data.createdAt) {
    if (typeof data.createdAt === "string") createdAt = data.createdAt;
    else if ((data.createdAt as { toDate?: () => Date }).toDate) {
      createdAt = (data.createdAt as { toDate: () => Date }).toDate().toISOString();
    }
  }

  let updatedAt = createdAt;
  if (data.updatedAt) {
    if (typeof data.updatedAt === "string") updatedAt = data.updatedAt;
    else if ((data.updatedAt as { toDate?: () => Date }).toDate) {
      updatedAt = (data.updatedAt as { toDate: () => Date }).toDate().toISOString();
    }
  }

  return {
    id: id || (typeof data.id === "string" ? data.id : ""),
    paperCode: typeof data.paperCode === "string" ? data.paperCode : `E4S-${id.slice(0, 6).toUpperCase()}`,
    title: typeof data.title === "string" ? data.title : "Untitled Paper",
    abstract: typeof data.abstract === "string" ? data.abstract : "",
    keywords: Array.isArray(data.keywords) ? (data.keywords as string[]) : [],
    trackId: (data.trackId as TrackId) || "energy",
    topic: typeof data.topic === "string" ? data.topic : undefined,
    stage: (data.stage as SubmissionStage) || "stage_1_abstract",
    primaryAuthorId: typeof data.primaryAuthorId === "string" ? data.primaryAuthorId : "",
    primaryAuthorName: typeof data.primaryAuthorName === "string" ? data.primaryAuthorName : "Author",
    primaryAuthorEmail: typeof data.primaryAuthorEmail === "string" ? data.primaryAuthorEmail : "",
    primaryAuthorAffiliation: typeof data.primaryAuthorAffiliation === "string" ? data.primaryAuthorAffiliation : "",
    coAuthors: Array.isArray(data.coAuthors) ? (data.coAuthors as any[]) : [],
    currentVersion: typeof data.currentVersion === "number" ? data.currentVersion : 1,
    versions: Array.isArray(data.versions) ? (data.versions as any[]) : [],
    supplementaryFiles: Array.isArray(data.supplementaryFiles) ? (data.supplementaryFiles as any[]) : [],
    blindedPdfUrl: typeof data.blindedPdfUrl === "string" ? data.blindedPdfUrl : undefined,
    blindedPdfFileName: typeof data.blindedPdfFileName === "string" ? data.blindedPdfFileName : undefined,
    cameraReadyPdfUrl: typeof data.cameraReadyPdfUrl === "string" ? data.cameraReadyPdfUrl : undefined,
    cameraReadyFileName: typeof data.cameraReadyFileName === "string" ? data.cameraReadyFileName : undefined,
    copyrightFormUrl: typeof data.copyrightFormUrl === "string" ? data.copyrightFormUrl : undefined,
    declarationOfOriginality: Boolean(data.declarationOfOriginality ?? true),
    status: (data.status as PaperStatus) || "submitted",
    statusHistory: Array.isArray(data.statusHistory) ? (data.statusHistory as any[]) : [],
    assignedReviewerIds: Array.isArray(data.assignedReviewerIds) ? (data.assignedReviewerIds as string[]) : [],
    reviewsCount: typeof data.reviewsCount === "number" ? data.reviewsCount : 0,
    reviewsCompleted: typeof data.reviewsCompleted === "number" ? data.reviewsCompleted : 0,
    averageScore: typeof data.averageScore === "number" ? data.averageScore : null,
    feedbackPublished: Boolean(data.feedbackPublished),
    messages: Array.isArray(data.messages) ? (data.messages as any[]) : [],
    createdAt,
    updatedAt,
  };
}

export class FirebasePaperService implements IPaperService {
  async listPapers(filters: PaperFilterOptions = {}): Promise<PaperListResult> {
    const db = getFirebaseFirestore();
    if (!db) {
      return { papers: [], total: 0, page: 1, totalPages: 1 };
    }

    try {
      const q = query(collection(db, PAPERS_COLLECTION), orderBy("createdAt", "desc"), fsLimit(100));
      const snap = await getDocs(q);
      let list: Paper[] = [];

      snap.forEach((d) => {
        list.push(mapDocToPaper(d.id, d.data()));
      });

      if (filters.search) {
        const queryStr = filters.search.toLowerCase();
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(queryStr) ||
            p.paperCode.toLowerCase().includes(queryStr) ||
            p.primaryAuthorName.toLowerCase().includes(queryStr) ||
            p.keywords.some((k) => k.toLowerCase().includes(queryStr))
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
            return (
              p.stage === "stage_2_full_paper" ||
              p.status.includes("paper_") ||
              p.status === "full_paper_submitted" ||
              p.status === "full_paper_pending"
            );
          }
          if (filters.stage === "stage_3_camera_ready") {
            return (
              p.stage === "stage_3_camera_ready" ||
              p.status.includes("camera_ready") ||
              p.status === "scheduled"
            );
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
    } catch (err) {
      console.warn("[FirebasePaperService] Failed to list papers:", err);
      return { papers: [], total: 0, page: 1, totalPages: 1 };
    }
  }

  async getPaperById(id: string): Promise<Paper | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const docRef = doc(db, PAPERS_COLLECTION, id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return mapDocToPaper(snap.id, snap.data());
      }

      const q = query(collection(db, PAPERS_COLLECTION), where("paperCode", "==", id), fsLimit(1));
      const codeSnap = await getDocs(q);
      if (!codeSnap.empty) {
        return mapDocToPaper(codeSnap.docs[0].id, codeSnap.docs[0].data());
      }
      return null;
    } catch (err) {
      console.warn("[FirebasePaperService] Failed to get paper by id:", err);
      return null;
    }
  }

  async getBlindedPaperForReviewer(id: string): Promise<BlindedPaperView | null> {
    const paper = await this.getPaperById(id);
    if (!paper) return null;
    return createBlindedPaperView(paper);
  }

  async submitPaper(authorId: string, data: NewPaperSubmissionData): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(collection(db, PAPERS_COLLECTION));
    const nowIso = new Date().toISOString();

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const paperCode = `E4S-2027-${randomSuffix}`;

    let uploadedFileUrl = "";
    if (data.file && typeof window !== "undefined") {
      try {
        const res = await storageService.uploadFile(data.file, `papers/${docRef.id}`, {
          maxSizeMb: 25,
          asAttachment: true,
        });
        uploadedFileUrl = res.fileUrl;
      } catch (uploadErr) {
        if (data.file.size <= 700 * 1024) {
          uploadedFileUrl = await fileToDataUrl(data.file);
        } else {
          throw uploadErr;
        }
      }
    }

    const newPaperPayload: Record<string, unknown> = {
      id: docRef.id,
      paperCode,
      title: data.title,
      abstract: data.abstract,
      trackId: data.trackId,
      topic: data.topic || "",
      keywords: data.keywords,
      stage: "stage_2_full_paper",
      status: "full_paper_submitted",
      primaryAuthorId: authorId,
      primaryAuthorName: "Author",
      primaryAuthorEmail: "",
      primaryAuthorAffiliation: "",
      coAuthors: data.coAuthors || [],
      currentVersion: 1,
      versions: uploadedFileUrl
        ? [
            {
              versionNumber: 1,
              uploadedAt: nowIso,
              fileUrl: uploadedFileUrl,
              fileName: data.file?.name || "full_paper.pdf",
              fileSize: data.file?.size || 0,
              notes: "Initial manuscript submission",
            },
          ]
        : [],
      supplementaryFiles: [],
      declarationOfOriginality: Boolean(data.declarationOfOriginality),
      statusHistory: [
        {
          status: "full_paper_submitted",
          timestamp: nowIso,
          note: "Full paper submitted",
        },
      ],
      assignedReviewerIds: [],
      reviewsCount: 0,
      reviewsCompleted: 0,
      feedbackPublished: false,
      messages: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, newPaperPayload);

    await auditService.logAction({
      action: "paper_submitted",
      actorId: authorId,
      actorName: "Author",
      actorRole: "author",
      targetId: docRef.id,
      targetName: data.title,
      targetType: "paper",
      details: { paperCode, trackId: data.trackId },
    });

    return mapDocToPaper(docRef.id, { ...newPaperPayload, createdAt: nowIso, updatedAt: nowIso });
  }

  async submitAbstract(
    authorId: string,
    authorInfo: { name: string; email: string; affiliation: string },
    data: NewAbstractSubmissionData
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();

    // Strict security gate: only approved researchers can submit abstracts
    const userRef = doc(db, "users", authorId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const userData = userSnap.data();
      if (userData.verificationStatus !== "approved") {
        throw new Error(
          userData.verificationStatus === "rejected"
            ? "تم رفض طلب التحقق الخاص بك من قِبل إدارة المؤتمر. لا يمكنك تقديم أوراق بحثية حتى يتم اعتماد وثيقتك."
            : "حسابك لا يزال قيد التدقيق. يرجى الانتظار حتى يتم اعتماد وثيقة هويتك رسمياً لتتمكن من تسليم الملخص."
        );
      }
    }

    const docRef = doc(collection(db, PAPERS_COLLECTION));
    const nowIso = new Date().toISOString();

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const paperCode = `E4S-2027-${randomSuffix}`;

    const newPaperPayload: Record<string, unknown> = {
      id: docRef.id,
      paperCode,
      title: data.title,
      abstract: data.abstract,
      trackId: data.trackId,
      topic: data.topic || "",
      keywords: data.keywords,
      stage: "stage_1_abstract",
      status: "abstract_submitted",
      primaryAuthorId: authorId,
      primaryAuthorName: authorInfo.name,
      primaryAuthorEmail: authorInfo.email,
      primaryAuthorAffiliation: authorInfo.affiliation,
      coAuthors: data.coAuthors || [],
      currentVersion: 1,
      versions: [],
      supplementaryFiles: [],
      declarationOfOriginality: true,
      statusHistory: [
        {
          status: "abstract_submitted",
          timestamp: nowIso,
          note: "Abstract submitted",
        },
      ],
      assignedReviewerIds: [],
      reviewsCount: 0,
      reviewsCompleted: 0,
      feedbackPublished: false,
      messages: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, newPaperPayload);

    await auditService.logAction({
      action: "abstract_submitted",
      actorId: authorId,
      actorName: authorInfo.name,
      actorRole: "author",
      targetId: docRef.id,
      targetName: data.title,
      targetType: "paper",
      details: { paperCode, trackId: data.trackId },
    });

    await notificationService.createNotification({
      userId: authorId,
      titleEn: "Abstract Submission Confirmed",
      titleAr: "تم استلام ملخص الورقة البحثية بنجاح",
      messageEn: `Your abstract "${data.title}" has been registered as ${paperCode}.`,
      messageAr: `تم تسجيل الملخص الخاص بك بعنوان "${data.title}" برمز ${paperCode}.`,
      type: "success",
      actionLink: "/portal",
    });

    return mapDocToPaper(docRef.id, { ...newPaperPayload, createdAt: nowIso, updatedAt: nowIso });
  }

  async submitFullPaper(
    paperId: string,
    authorId: string,
    file: { name: string; size: number; url?: string },
    _supplementaryFiles?: Array<{ name: string; size: number; url?: string }>
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    const nowIso = new Date().toISOString();
    const nextVersionNumber = (existing.versions?.length || 0) + 1;

    const newVersion = {
      versionNumber: nextVersionNumber,
      uploadedAt: nowIso,
      fileUrl: file.url || "",
      fileName: file.name,
      fileSize: file.size,
      notes: "Full manuscript uploaded",
    };

    const updatedVersions = [...(existing.versions || []), newVersion];

    await updateDoc(docRef, {
      stage: "stage_2_full_paper",
      status: "full_paper_submitted",
      currentVersion: nextVersionNumber,
      versions: updatedVersions,
      updatedAt: serverTimestamp(),
    });

    await auditService.logAction({
      action: "full_paper_submitted",
      actorId: authorId,
      actorName: existing.primaryAuthorName,
      actorRole: "author",
      targetId: paperId,
      targetName: existing.title,
      targetType: "paper",
      details: { fileName: file.name, version: nextVersionNumber },
    });

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async submitCameraReady(
    paperId: string,
    authorId: string,
    finalPdf: { name: string; size: number; url?: string },
    copyrightForm: { name: string; size: number; url?: string },
    authorRebuttal?: string
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    const nowIso = new Date().toISOString();
    const nextVersionNumber = (existing.versions?.length || 0) + 1;

    const newVersion = {
      versionNumber: nextVersionNumber,
      uploadedAt: nowIso,
      fileUrl: finalPdf.url || "",
      fileName: finalPdf.name,
      fileSize: finalPdf.size,
      notes: authorRebuttal || "Camera-ready proceedings copy",
    };

    const updatedVersions = [...(existing.versions || []), newVersion];

    await updateDoc(docRef, {
      cameraReadyPdfUrl: finalPdf.url || "",
      cameraReadyFileName: finalPdf.name,
      copyrightFormUrl: copyrightForm.url || "",
      stage: "stage_3_camera_ready",
      status: "camera_ready_submitted",
      currentVersion: nextVersionNumber,
      versions: updatedVersions,
      updatedAt: serverTimestamp(),
    });

    await auditService.logAction({
      action: "camera_ready_submitted",
      actorId: authorId,
      actorName: existing.primaryAuthorName,
      actorRole: "author",
      targetId: paperId,
      targetName: existing.title,
      targetType: "paper",
      details: { finalPdf: finalPdf.name, copyrightForm: copyrightForm.name },
    });

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async updatePaperStatus(
    paperId: string,
    status: PaperStatus,
    note: string,
    adminId?: string,
    adminName?: string
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    const nowIso = new Date().toISOString();
    const newHistory = [
      ...(existing.statusHistory || []),
      { status, timestamp: nowIso, note },
    ];

    const resolvedStage =
      status === "camera_ready_submitted" ||
      status === "camera_ready_approved" ||
      status === "scheduled" ||
      status === "accepted" ||
      status === "accepted_with_minor_revision"
        ? "stage_3_camera_ready"
        : status === "abstract_accepted" ||
          status === "full_paper_pending" ||
          status === "full_paper_submitted" ||
          status === "paper_under_review" ||
          status === "under_review" ||
          status === "revision_required"
        ? "stage_2_full_paper"
        : existing.stage || "stage_1_abstract";

    await updateDoc(docRef, {
      status,
      stage: resolvedStage,
      statusHistory: newHistory,
      updatedAt: serverTimestamp(),
    });

    await auditService.logAction({
      action: `paper_status_${status}`,
      actorId: adminId || "admin",
      actorName: adminName || "Directorate Administrator",
      actorRole: "admin",
      targetId: paperId,
      targetName: existing.title,
      targetType: "paper",
      details: { newStatus: status, note },
    });

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async issueEditorialDecision(
    paperId: string,
    decision: PaperStatus,
    note: string,
    emailBody?: string,
    adminId?: string,
    adminName?: string
  ): Promise<{ paper: Paper; emailSent: boolean; recipient: string }> {
    const paper = await this.updatePaperStatus(paperId, decision, note, adminId, adminName);

    await notificationService.createNotification({
      userId: paper.primaryAuthorId,
      titleEn: `Editorial Decision: ${decision.replace(/_/g, " ").toUpperCase()}`,
      titleAr: `قرار هيئة التحرير بخصوص ورقتكم البحثية: ${decision}`,
      messageEn: note || `The editorial decision on ${paper.paperCode} is now available in your portal.`,
      messageAr: note || `تم إصدار القرار العلمي للورقة ${paper.paperCode}. يرجى مراجعة البوابة.`,
      type: decision.includes("accepted") ? "success" : decision.includes("rejected") ? "error" : "warning",
      actionLink: `/portal/submissions/${paper.id}`,
    });

    let emailSent = false;
    if (paper.primaryAuthorEmail) {
      const decisionLabel = decision.replace(/_/g, " ").toUpperCase();
      const finalBody =
        emailBody?.trim() ||
        `Dear ${paper.primaryAuthorName},\n\n` +
          `We have completed the editorial review for your submission:\n\n` +
          `Paper Code: ${paper.paperCode}\n` +
          `Title: "${paper.title}"\n` +
          `Track: ${paper.trackId.toUpperCase()}\n\n` +
          `Official Decision: ${decisionLabel}\n\n` +
          (note ? `Editorial Notes:\n${note}\n\n` : "") +
          `Please log in to your Author Portal to view full details and next steps.\n\n` +
          `Warm regards,\nE4S 2027 Conference Editorial Secretariat`;

      const res = await sendTransactionalEmail({
        to: paper.primaryAuthorEmail,
        subject: `[E4S 2027] Official Editorial Decision: ${paper.paperCode}`,
        body: finalBody,
        badgeText: `Editorial Decision: ${decisionLabel}`,
        ctaLabel: "View Submission in Portal",
        ctaUrl: `https://e4s-2027-conference.netlify.app/portal/submissions/${paper.id}`,
      });
      emailSent = res.sent;
    }

    return {
      paper,
      emailSent,
      recipient: paper.primaryAuthorEmail,
    };
  }

  async assignReviewers(
    paperId: string,
    reviewerIds: string[],
    adminId?: string
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    const preserveFinalStatus =
      existing.status === "accepted" ||
      existing.status === "accepted_with_minor_revision" ||
      existing.status === "camera_ready_submitted" ||
      existing.status === "camera_ready_approved" ||
      existing.status === "scheduled";

    await updateDoc(docRef, {
      assignedReviewerIds: reviewerIds,
      ...(preserveFinalStatus ? {} : { status: "paper_under_review" }),
      updatedAt: serverTimestamp(),
    });

    await auditService.logAction({
      action: "reviewers_assigned",
      actorId: adminId || "admin",
      actorName: "Directorate Administrator",
      actorRole: "admin",
      targetId: paperId,
      targetName: existing.title,
      targetType: "paper",
      details: { assignedCount: reviewerIds.length },
    });

    await Promise.all(
      reviewerIds.map((revId) =>
        notificationService
          .createNotification({
            userId: revId,
            titleEn: `New Paper Assigned for Review: ${existing.paperCode}`,
            titleAr: `تم إسناد ورقة بحثية جديدة للتحكيم: ${existing.paperCode}`,
            messageEn: `You have been assigned to review "${existing.title}" (${existing.paperCode}) in double-blind mode.`,
            messageAr: `تم إسناد الورقة "${existing.title}" (${existing.paperCode}) إليك للتحكيم المزدوج.`,
            type: "info",
            actionLink: `/portal/submissions/${paperId}`,
          })
          .catch(() => {})
      )
    );

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async assignReviewersWithCoiCheck(
    paperId: string,
    reviewers: Array<{ id: string; name: string; email: string; affiliation: string }>,
    adminId?: string
  ): Promise<{ paper: Paper; conflicts: Array<{ reviewerId: string; reviewerName: string; reason: string }> }> {
    const paper = await this.getPaperById(paperId);
    if (!paper) throw new Error("Paper not found");

    const validIds: string[] = [];
    const conflicts: Array<{ reviewerId: string; reviewerName: string; reason: string }> = [];

    for (const r of reviewers) {
      const check = checkReviewerConflict(r, {
        primaryAuthorEmail: paper.primaryAuthorEmail,
        primaryAuthorAffiliation: paper.primaryAuthorAffiliation,
        coAuthors: paper.coAuthors || [],
      });
      if (check.hasConflict) {
        conflicts.push({
          reviewerId: r.id,
          reviewerName: r.name,
          reason: check.reason || "Conflict of interest identified",
        });
      } else {
        validIds.push(r.id);
      }
    }

    const previouslyAssigned = new Set(paper.assignedReviewerIds || []);
    const mergedReviewers = Array.from(new Set([...paper.assignedReviewerIds, ...validIds]));
    const updatedPaper = await this.assignReviewers(paperId, mergedReviewers, adminId);

    // Send real assignment email to each newly assigned reviewer
    const newlyAssignedReviewers = reviewers.filter(
      (r) => validIds.includes(r.id) && !previouslyAssigned.has(r.id) && r.email
    );
    await Promise.all(
      newlyAssignedReviewers.map((rev) =>
        sendTransactionalEmail({
          to: rev.email,
          subject: `[E4S 2027] New Peer Review Assignment: ${paper.paperCode}`,
          body:
            `Dear ${rev.name},\n\n` +
            `You have been assigned a new double-blind manuscript for peer review at E4S International Conference 2027:\n\n` +
            `Paper Code: ${paper.paperCode}\n` +
            `Title: "${paper.title}"\n` +
            `Track: ${paper.trackId.toUpperCase()}\n\n` +
            `Please sign in to the Reviewer Portal to access the blinded manuscript and submit your 5-criteria evaluation rubric.\n\n` +
            `Thank you for your contribution to scientific excellence,\nE4S 2027 Scientific Committee`,
          badgeText: "Peer Review Assignment",
          ctaLabel: "Open Reviewer Portal",
          ctaUrl: "https://e4s-2027-conference.netlify.app/portal",
        })
      )
    );

    return { paper: updatedPaper, conflicts };
  }

  async togglePublishFeedback(paperId: string, publish: boolean): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    await updateDoc(docRef, {
      feedbackPublished: publish,
      updatedAt: serverTimestamp(),
    });

    if (publish && existing.primaryAuthorId) {
      await notificationService
        .createNotification({
          userId: existing.primaryAuthorId,
          titleEn: `Peer Review Feedback Published: ${existing.paperCode}`,
          titleAr: `تم نشر تقارير وملاحظات التحكيم: ${existing.paperCode}`,
          messageEn: `Reviewer scores and constructive comments for "${existing.title}" are now available in your portal.`,
          messageAr: `أصبحت تقارير وملاحظات المحكّمين للورقة "${existing.title}" متاحة الآن في بوابتك.`,
          type: "success",
          actionLink: `/portal/submissions/${existing.id}`,
        })
        .catch(() => {});
    }

    if (publish && existing.primaryAuthorEmail) {
      await sendTransactionalEmail({
        to: existing.primaryAuthorEmail,
        subject: `[E4S 2027] Peer Review Feedback Published: ${existing.paperCode}`,
        body:
          `Dear ${existing.primaryAuthorName},\n\n` +
          `Peer review evaluation reports and reviewer comments for your submission "${existing.title}" (${existing.paperCode}) have been published.\n\n` +
          `Please log in to your Author Portal to review the feedback.\n\n` +
          `Warm regards,\nE4S 2027 Conference Editorial Secretariat`,
        badgeText: "Peer Review Feedback Available",
        ctaLabel: "Read Reviewer Feedback",
        ctaUrl: `https://e4s-2027-conference.netlify.app/portal/submissions/${existing.id}`,
      });
    }

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async uploadRevisedVersion(paperId: string, file: File, notes: string): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    let uploadedFileUrl = "";
    try {
      const res = await storageService.uploadFile(file, `papers/${paperId}`, {
        maxSizeMb: 25,
        asAttachment: true,
      });
      uploadedFileUrl = res.fileUrl;
    } catch (uploadErr) {
      if (file.size <= 700 * 1024) {
        uploadedFileUrl = await fileToDataUrl(file);
      } else {
        throw uploadErr;
      }
    }

    const nextVer = (existing.versions?.length || 0) + 1;
    const newVersion = {
      versionNumber: nextVer,
      uploadedAt: new Date().toISOString(),
      fileUrl: uploadedFileUrl,
      fileName: file.name,
      fileSize: file.size,
      notes,
    };

    const versions = [...(existing.versions || []), newVersion];

    await updateDoc(docRef, {
      versions,
      currentVersion: nextVer,
      status: "revision_required",
      updatedAt: serverTimestamp(),
    });

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async sendMessage(
    paperId: string,
    senderId: string,
    senderName: string,
    role: "author" | "reviewer" | "admin",
    content: string
  ): Promise<Paper> {
    const { db } = requireFirebaseServices();
    const docRef = doc(db, PAPERS_COLLECTION, paperId);
    const existing = await this.getPaperById(paperId);
    if (!existing) throw new Error("Paper not found");

    const newMsg = {
      id: `msg-${Date.now().toString(36)}`,
      senderId,
      senderName,
      senderRole: role,
      content,
      timestamp: new Date().toISOString(),
    };

    const messages = [...(existing.messages || []), newMsg];

    await updateDoc(docRef, {
      messages,
      updatedAt: serverTimestamp(),
    });

    const updated = await this.getPaperById(paperId);
    return updated!;
  }

  async exportPapersCsv(): Promise<string> {
    const res = await this.listPapers({ limit: 500 });
    const papers = res.papers;

    const header = "PaperCode,Title,Track,Stage,Status,Author,Affiliation,ReviewsCompleted\n";
    const rows = papers
      .map(
        (p) =>
          `"${p.paperCode}","${p.title.replace(/"/g, '""')}","${p.trackId}","${p.stage || 'abstract'}","${p.status}","${p.primaryAuthorName}","${p.primaryAuthorAffiliation}",${p.reviewsCompleted}`
      )
      .join("\n");
    return header + rows;
  }
}

export const firebasePaperService = new FirebasePaperService();
