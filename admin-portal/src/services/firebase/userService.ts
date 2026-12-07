import {
  collection,
  deleteDoc,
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
  writeBatch,
} from "firebase/firestore";
import { UserProfile, VerificationStatus, UserRole, IdDocument } from "@/types/user";
import type { IUserService, UserFilterOptions, UserListResult } from "@/services/userService";
import { auditService } from "@/services/auditService";
import { notificationService } from "@/services/notificationService";
import { sendTransactionalEmail } from "@/services/emailService";
import { getFirebaseFirestore, requireFirebaseServices } from "./app";

const USERS_COLLECTION = "users";

function mapDocToUserProfile(id: string, data: Record<string, unknown>): UserProfile {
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

  let lastLoginAt: string | undefined = undefined;
  if (data.lastLoginAt) {
    if (typeof data.lastLoginAt === "string") lastLoginAt = data.lastLoginAt;
    else if ((data.lastLoginAt as { toDate?: () => Date }).toDate) {
      lastLoginAt = (data.lastLoginAt as { toDate: () => Date }).toDate().toISOString();
    }
  }

  const rawDoc = (data.idDocument as Record<string, unknown>) || {};
  const idDocument: IdDocument = {
    type: (rawDoc.type as any) || "national_id",
    documentNumber: typeof rawDoc.documentNumber === "string" ? rawDoc.documentNumber : "",
    expiryDate: typeof rawDoc.expiryDate === "string" ? rawDoc.expiryDate : "",
    fileUrl: typeof rawDoc.fileUrl === "string" ? rawDoc.fileUrl : "",
    fileName: typeof rawDoc.fileName === "string" ? rawDoc.fileName : "identity-document.pdf",
    fileSize: typeof rawDoc.fileSize === "number" ? rawDoc.fileSize : 0,
    uploadedAt: typeof rawDoc.uploadedAt === "string" ? rawDoc.uploadedAt : createdAt,
    rejectionReason: typeof rawDoc.rejectionReason === "string" ? rawDoc.rejectionReason : undefined,
  };

  const rawRole = String(data.role || data.primaryRole || "attendee").toLowerCase();
  const VALID_ROLES = new Set<string>([
    "admin",
    "reviewer",
    "author",
    "attendee",
    "sponsor",
    "exhibitor",
    "startup_participant",
    "student_competitor",
    "speaker",
    "session_chair",
  ]);
  const role: UserRole =
    rawRole === "admin" || rawRole === "administrator" || rawRole === "super_admin"
      ? "admin"
      : rawRole === "reviewer" || rawRole === "committee_member"
      ? "reviewer"
      : VALID_ROLES.has(rawRole)
      ? (rawRole as UserRole)
      : "attendee";

  const rawStatus = String(data.verificationStatus || "pending_verification").toLowerCase();
  const verificationStatus: VerificationStatus =
    rawStatus === "approved" ||
    rawStatus === "rejected" ||
    rawStatus === "needs_correction"
      ? (rawStatus as VerificationStatus)
      : "pending_verification";

  return {
    id: id || (typeof data.id === "string" ? data.id : ""),
    email: typeof data.email === "string" ? data.email : "",
    fullName: typeof data.fullName === "string" ? data.fullName : "E4S Participant",
    fullNameArabic: typeof data.fullNameArabic === "string" ? data.fullNameArabic : undefined,
    gender: (data.gender as any) || "other",
    dateOfBirth: typeof data.dateOfBirth === "string" ? data.dateOfBirth : "",
    nationality: typeof data.nationality === "string" ? data.nationality : "",
    countryOfResidence: typeof data.countryOfResidence === "string" ? data.countryOfResidence : "",
    city: typeof data.city === "string" ? data.city : "",
    phoneNumber: typeof data.phoneNumber === "string" ? data.phoneNumber : "",
    title: typeof data.title === "string" ? data.title : "",
    institution: typeof data.institution === "string" ? data.institution : "",
    department: typeof data.department === "string" ? data.department : "",
    position: typeof data.position === "string" ? data.position : "",
    academicDegree: typeof data.academicDegree === "string" ? data.academicDegree : "",
    orcid: typeof data.orcid === "string" ? data.orcid : undefined,
    linkedin: typeof data.linkedin === "string" ? data.linkedin : undefined,
    participationType: (data.participationType as any) || "Presenter",
    personalPhotoUrl: typeof data.personalPhotoUrl === "string" ? data.personalPhotoUrl : undefined,
    idDocument,
    role,
    roles: Array.isArray(data.roles) ? (data.roles as UserRole[]) : [role],
    assignedTracks: (() => {
      const list: string[] = [];
      if (Array.isArray(data.assignedTracks)) {
        data.assignedTracks.forEach((t) => {
          if (typeof t === "string" && t.trim()) list.push(t.trim().toLowerCase());
        });
      }
      if (typeof data.assignedTrack === "string" && data.assignedTrack.trim()) {
        list.push(data.assignedTrack.trim().toLowerCase());
      }
      if (typeof data.track === "string" && data.track.trim()) {
        list.push(data.track.trim().toLowerCase());
      }
      if (list.length === 0 && typeof data.department === "string") {
        const dep = data.department.trim().toLowerCase();
        if (["energy", "engineering", "environment", "sustainability"].includes(dep)) {
          list.push(dep);
        }
      }
      return Array.from(new Set(list));
    })(),
    verificationStatus,
    statusNotes: typeof data.statusNotes === "string" ? data.statusNotes : undefined,
    internalAdminNotes: typeof data.internalAdminNotes === "string" ? data.internalAdminNotes : undefined,
    createdAt,
    updatedAt,
    lastLoginAt,
    isEmailVerified: Boolean(data.isEmailVerified),
    termsAccepted: Boolean(data.termsAccepted),
    dataProcessingConsent: Boolean(data.dataProcessingConsent),
  };
}

export class FirebaseUserService implements IUserService {
  async listUsers(filters: UserFilterOptions = {}): Promise<UserListResult> {
    const db = getFirebaseFirestore();
    if (!db) {
      return { users: [], total: 0, page: 1, totalPages: 1 };
    }

    try {
      const q = query(collection(db, USERS_COLLECTION), orderBy("createdAt", "desc"), fsLimit(100));
      const snap = await getDocs(q);
      let list: UserProfile[] = [];

      snap.forEach((d) => {
        list.push(mapDocToUserProfile(d.id, d.data()));
      });

      if (filters.search) {
        const queryStr = filters.search.toLowerCase();
        list = list.filter(
          (u) =>
            u.fullName.toLowerCase().includes(queryStr) ||
            (u.fullNameArabic && u.fullNameArabic.includes(queryStr)) ||
            u.email.toLowerCase().includes(queryStr) ||
            u.institution.toLowerCase().includes(queryStr) ||
            (u.idDocument?.documentNumber && u.idDocument.documentNumber.toLowerCase().includes(queryStr))
        );
      }

      if (filters.verificationStatus && filters.verificationStatus !== "all") {
        list = list.filter((u) => u.verificationStatus === filters.verificationStatus);
      }

      if (filters.role && filters.role !== "all") {
        list = list.filter((u) => u.role === filters.role || (u.roles && (u.roles as any[]).includes(filters.role)));
      }

      if (filters.country && filters.country !== "all") {
        list = list.filter(
          (u) => u.countryOfResidence.toLowerCase() === filters.country?.toLowerCase()
        );
      }

      const total = list.length;
      const page = filters.page || 1;
      const limit = filters.limit || 50;
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + limit);

      return {
        users: paginated,
        total,
        page,
        totalPages: Math.ceil(total / limit) || 1,
      };
    } catch (err) {
      console.warn("[FirebaseUserService] Failed to list users:", err);
      return { users: [], total: 0, page: 1, totalPages: 1 };
    }
  }

  async getUserById(id: string): Promise<UserProfile | null> {
    const db = getFirebaseFirestore();
    if (!db) return null;

    try {
      const userRef = doc(db, USERS_COLLECTION, id);
      const snap = await getDoc(userRef);
      if (!snap.exists()) return null;
      return mapDocToUserProfile(snap.id, snap.data());
    } catch (err) {
      console.warn("[FirebaseUserService] Failed to get user by id:", err);
      return null;
    }
  }

  async updateVerificationStatus(
    userId: string,
    status: VerificationStatus,
    notes: string,
    internalNotes?: string,
    adminId?: string,
    adminName?: string
  ): Promise<UserProfile> {
    const { db } = requireFirebaseServices();
    const userRef = doc(db, USERS_COLLECTION, userId);

    const updatePayload: Record<string, unknown> = {
      verificationStatus: status,
      statusNotes: notes,
      updatedAt: serverTimestamp(),
      verifiedAt: serverTimestamp(),
      verifiedBy: adminId || "admin",
    };

    if (internalNotes !== undefined) {
      updatePayload.internalAdminNotes = internalNotes;
    }

    if (status === "rejected" || status === "needs_correction") {
      updatePayload["idDocument.rejectionReason"] = notes;
    }

    await updateDoc(userRef, updatePayload);

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) {
      throw new Error("User record not found after verification update");
    }

    // Keep active session state in sync if modifying self or active session
    if (typeof window !== "undefined") {
      try {
        const rawAuth = localStorage.getItem("xmerg_auth_user");
        if (rawAuth) {
          const currentSession = JSON.parse(rawAuth);
          if (currentSession.id === userId || currentSession.email === updatedUser.email) {
            localStorage.setItem("xmerg_auth_user", JSON.stringify(updatedUser));
          }
        }
      } catch {}
    }

    // Security audit log
    await auditService.logAction({
      action: `id_verification_${status}`,
      actorId: adminId || "admin",
      actorName: adminName || "Directorate Administrator",
      actorRole: "admin",
      targetId: userId,
      targetName: updatedUser.fullName,
      targetType: "user",
      details: {
        newStatus: status,
        publicNotes: notes,
        internalNotes,
        docNumber: updatedUser.idDocument?.documentNumber,
      },
    });

    // Notify user in-app
    const titleEnMap: Record<VerificationStatus, string> = {
      approved: "Identity Document Approved & Accredited",
      rejected: "Identity Verification Unsuccessful",
      needs_correction: "Action Required: Update Identity Document",
      pending_verification: "Identity Verification Submitted",
    };

    const titleArMap: Record<VerificationStatus, string> = {
      approved: "تم اعتماد وتوثيق الهوية رسمياً",
      rejected: "تعذر اعتماد وثيقة الهوية",
      needs_correction: "مطلوب تصحيح أو تحديث وثيقة الهوية",
      pending_verification: "تم استلام وثيقة الهوية للتدقيق",
    };

    const typeMap: Record<VerificationStatus, "success" | "error" | "warning" | "info"> = {
      approved: "success",
      rejected: "error",
      needs_correction: "warning",
      pending_verification: "info",
    };

    await notificationService.createNotification({
      userId,
      titleEn: titleEnMap[status],
      titleAr: titleArMap[status],
      messageEn: notes || `Your verification status has been updated to ${status}.`,
      messageAr: notes || `تم تحديث حالة التحقق من الهوية الخاصة بك إلى: ${status}.`,
      type: typeMap[status],
      actionLink: "/portal/profile",
    });

    // Dispatch real email notification to the user
    if (updatedUser.email) {
      const statusLabel = status.replace(/_/g, " ").toUpperCase();
      const emailBody =
        `Dear ${updatedUser.fullName},\n\n` +
        `Your E4S International Conference 2027 account verification status has been updated to: ${statusLabel}.\n\n` +
        (notes ? `Committee Notes:\n${notes}\n\n` : "") +
        (status === "approved"
          ? "Your account is now fully accredited. You may log in to submit abstracts, upload manuscripts, and access your participant badge.\n\n"
          : status === "needs_correction"
          ? "Please sign in to your profile and upload a clearer or updated identification document so we can complete your accreditation.\n\n"
          : "If you have any questions, please reply to this email or contact the conference secretariat.\n\n") +
        `Best regards,\nE4S 2027 Conference Secretariat`;

      await sendTransactionalEmail({
        to: updatedUser.email,
        subject: `[E4S 2027] ${titleEnMap[status]}`,
        body: emailBody,
        badgeText: `Account Status: ${statusLabel}`,
        ctaLabel: "Open Participant Portal",
        ctaUrl: "https://e4s-2027-conference.netlify.app/portal/profile",
      });
    }

    return updatedUser;
  }

  async updateUserRole(
    userId: string,
    newRole: UserRole,
    adminId?: string
  ): Promise<UserProfile> {
    const { db } = requireFirebaseServices();
    const userRef = doc(db, USERS_COLLECTION, userId);

    const rolesToAdd = [newRole];
    if (newRole === "admin") rolesToAdd.push("administrator");

    await updateDoc(userRef, {
      role: newRole,
      roles: rolesToAdd,
      updatedAt: serverTimestamp(),
    });

    const updated = await this.getUserById(userId);
    if (!updated) throw new Error("User not found after role update");

    await auditService.logAction({
      action: "user_role_updated",
      actorId: adminId || "admin",
      actorName: "Directorate Administrator",
      actorRole: "admin",
      targetId: userId,
      targetName: updated.fullName,
      targetType: "user",
      details: { newRole },
    });

    // Notify user in-app of role assignment/change
    const roleLabelFormatted = newRole.replace(/_/g, " ").toUpperCase();
    await notificationService
      .createNotification({
        userId,
        titleEn: `Conference Role Updated: ${roleLabelFormatted}`,
        titleAr: `تم تحديث دورك في المؤتمر إلى: ${roleLabelFormatted}`,
        messageEn: `The conference directorate updated your account role to ${roleLabelFormatted}.`,
        messageAr: `قامت إدارة المؤتمر بتحديث صلاحيات حسابك إلى ${roleLabelFormatted}.`,
        type: "info",
        actionLink: "/portal",
      })
      .catch(() => {});

    // Notify user via email of role assignment/change
    if (updated.email) {
      const roleLabel = newRole.replace(/_/g, " ").toUpperCase();
      await sendTransactionalEmail({
        to: updated.email,
        subject: `[E4S 2027] Conference Role Updated: ${roleLabel}`,
        body:
          `Dear ${updated.fullName},\n\n` +
          `Your role for E4S International Conference 2027 has been updated by the conference directorate to: ${roleLabel}.\n\n` +
          `You can sign in to your conference portal to view your updated permissions and workspace.\n\n` +
          `Best regards,\nE4S 2027 Conference Secretariat`,
        badgeText: "Role Assignment Update",
        ctaLabel: "Access Your Portal",
        ctaUrl: "https://e4s-2027-conference.netlify.app/portal",
      });
    }

    return updated;
  }

  async deleteUserAccount(
    userId: string,
    adminId?: string,
    adminName?: string
  ): Promise<void> {
    const { auth, db } = requireFirebaseServices();
    const existing = await this.getUserById(userId);

    if (
      existing?.email?.toLowerCase() === "admin@e4s-usa.com" ||
      (adminId && userId === adminId)
    ) {
      throw new Error("The primary administrator account cannot be deleted.");
    }

    // 1. Delete user from Firebase Authentication via server-side Admin API
    let authDeleted = false;
    try {
      const idToken = await auth.currentUser?.getIdToken().catch(() => null);
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
      const res = await fetch("/api/delete-user", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({ userId, email: existing?.email || "" }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.authDeleted) {
        authDeleted = true;
      } else {
        console.warn("Firebase Auth deletion notice:", json?.error || res.statusText);
      }
    } catch (err) {
      console.warn("Failed to call /api/delete-user:", err);
    }

    // 2. If Auth deletion did not run (e.g. Service Account not yet configured),
    // write deleted_accounts tombstone so Firebase Auth login is immediately blocked.
    if (!authDeleted) {
      await setDoc(doc(db, "deleted_accounts", userId), {
        userId,
        email: existing?.email || "",
        fullName: existing?.fullName || "",
        deletedBy: adminId || "admin",
        deletedByName: adminName || "Directorate Administrator",
        deletedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, "deleted_accounts", userId)).catch(() => {});
    }

    // 3. Delete user profile document from Firestore
    await deleteDoc(doc(db, USERS_COLLECTION, userId));

    // 4. Clean up any Sponsor or Exhibitor documents linked to this user
    await deleteDoc(doc(db, "sponsors", `spn-${userId.slice(0, 12)}`)).catch(() => {});
    await deleteDoc(doc(db, "exhibitors", `exh-${userId.slice(0, 12)}`)).catch(() => {});
    if (existing?.email) {
      try {
        const normalizedEmail = existing.email.toLowerCase();
        const [spSnap, exSnap] = await Promise.all([
          getDocs(collection(db, "sponsors")),
          getDocs(collection(db, "exhibitors")),
        ]);
        const batch = writeBatch(db);
        let hasCleanup = false;
        spSnap.docs.forEach((d) => {
          if (String(d.data()?.contactEmail || "").toLowerCase() === normalizedEmail) {
            batch.delete(d.ref);
            hasCleanup = true;
          }
        });
        exSnap.docs.forEach((d) => {
          const data = d.data();
          if (
            data?.userId === userId ||
            String(data?.contactEmail || "").toLowerCase() === normalizedEmail
          ) {
            batch.delete(d.ref);
            hasCleanup = true;
          }
        });
        if (hasCleanup) {
          await batch.commit();
        }
      } catch {}
    }

    // 5. Clean up user's notifications
    try {
      const notifSnap = await getDocs(
        query(collection(db, "notifications"), where("userId", "==", userId))
      );
      if (!notifSnap.empty) {
        const batch = writeBatch(db);
        notifSnap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    } catch {}

    // 6. Audit trail
    await auditService
      .logAction({
        action: "user_deleted_by_admin",
        actorId: adminId || "admin",
        actorName: adminName || "Directorate Administrator",
        actorRole: "admin",
        targetId: userId,
        targetName: existing?.fullName || existing?.email || userId,
        targetType: "user",
        details: { email: existing?.email || "", authDeleted },
      })
      .catch(() => {});
  }

  async exportUsersCsv(): Promise<string> {
    const res = await this.listUsers({ limit: 500 });
    const users = res.users;

    const headers = [
      "User ID",
      "Full Name (EN)",
      "Full Name (AR)",
      "Email",
      "Role",
      "Verification Status",
      "Country",
      "Institution",
      "Position",
      "ID Type",
      "ID Number",
      "Created At",
    ];

    const rows = users.map((u) => [
      u.id,
      `"${u.fullName.replace(/"/g, '""')}"`,
      `"${(u.fullNameArabic || "").replace(/"/g, '""')}"`,
      u.email,
      u.role,
      u.verificationStatus,
      `"${u.countryOfResidence}"`,
      `"${u.institution.replace(/"/g, '""')}"`,
      `"${u.position.replace(/"/g, '""')}"`,
      u.idDocument?.type || "",
      u.idDocument?.documentNumber || "",
      u.createdAt,
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }
}

export const firebaseUserService = new FirebaseUserService();
