import { UserProfile, VerificationStatus, UserRole } from "@/types/user";
import { MOCK_USERS } from "./mockData";
import { auditService } from "./auditService";

export interface UserFilterOptions {
  search?: string;
  verificationStatus?: VerificationStatus | "all";
  role?: UserRole | "all";
  country?: string | "all";
  page?: number;
  limit?: number;
}

export interface UserListResult {
  users: UserProfile[];
  total: number;
  page: number;
  totalPages: number;
}

export interface IUserService {
  listUsers(filters?: UserFilterOptions): Promise<UserListResult>;
  getUserById(id: string): Promise<UserProfile | null>;
  updateVerificationStatus(
    userId: string,
    status: VerificationStatus,
    notes: string,
    internalNotes?: string,
    adminId?: string,
    adminName?: string
  ): Promise<UserProfile>;
  updateUserRole(userId: string, newRole: UserRole, adminId?: string): Promise<UserProfile>;
  exportUsersCsv(): Promise<string>;
}

const STORAGE_KEY_USERS = "xmerg_all_users";

function getStoredUsers(): UserProfile[] {
  if (typeof window === "undefined") return MOCK_USERS;
  const raw = localStorage.getItem(STORAGE_KEY_USERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(MOCK_USERS));
    return MOCK_USERS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return MOCK_USERS;
  }
}

function saveStoredUsers(users: UserProfile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

class MockUserService implements IUserService {
  async listUsers(filters: UserFilterOptions = {}): Promise<UserListResult> {
    let list = [...getStoredUsers()];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          (u.fullNameArabic && u.fullNameArabic.includes(q)) ||
          u.email.toLowerCase().includes(q) ||
          u.institution.toLowerCase().includes(q) ||
          u.idDocument.documentNumber.toLowerCase().includes(q)
      );
    }

    if (filters.verificationStatus && filters.verificationStatus !== "all") {
      list = list.filter((u) => u.verificationStatus === filters.verificationStatus);
    }

    if (filters.role && filters.role !== "all") {
      list = list.filter((u) => u.role === filters.role);
    }

    if (filters.country && filters.country !== "all") {
      list = list.filter((u) => u.countryOfResidence.toLowerCase() === filters.country?.toLowerCase());
    }

    const total = list.length;
    const page = filters.page || 1;
    const limit = filters.limit || 15;
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      users: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getUserById(id: string): Promise<UserProfile | null> {
    const users = getStoredUsers();
    return users.find((u) => u.id === id) || null;
  }

  async updateVerificationStatus(
    userId: string,
    status: VerificationStatus,
    notes: string,
    internalNotes?: string,
    adminId: string = "usr-001",
    adminName: string = "Dr. Zaid Al-Qadi"
  ): Promise<UserProfile> {
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      throw new Error("User not found");
    }

    const target = users[idx];
    const prevStatus = target.verificationStatus;
    target.verificationStatus = status;
    target.statusNotes = notes;
    if (internalNotes !== undefined) {
      target.internalAdminNotes = internalNotes;
    }
    target.updatedAt = new Date().toISOString();

    users[idx] = target;
    saveStoredUsers(users);

    // Record audit log
    await auditService.logAction({
      action: `user_verification_${status}`,
      actorId: adminId,
      actorName: adminName,
      actorRole: "admin",
      targetId: target.id,
      targetName: target.fullName,
      targetType: "user",
      details: {
        fromStatus: prevStatus,
        toStatus: status,
        publicNotes: notes,
        internalNotes,
      },
    });

    return target;
  }

  async updateUserRole(userId: string, newRole: UserRole, adminId: string = "usr-001"): Promise<UserProfile> {
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error("User not found");

    const prevRole = users[idx].role;
    users[idx].role = newRole;
    users[idx].updatedAt = new Date().toISOString();

    saveStoredUsers(users);

    await auditService.logAction({
      action: "user_role_changed",
      actorId: adminId,
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: users[idx].id,
      targetName: users[idx].fullName,
      targetType: "user",
      details: { fromRole: prevRole, toRole: newRole },
    });

    return users[idx];
  }

  async exportUsersCsv(): Promise<string> {
    const users = getStoredUsers();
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
      u.idDocument.type,
      u.idDocument.documentNumber,
      u.createdAt,
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }
}

export const userService: IUserService = new MockUserService();
