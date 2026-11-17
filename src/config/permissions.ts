import { UserRole } from "@/types/user";

export type Permission =
  | "paper:submit"
  | "paper:view_own"
  | "paper:view_all"
  | "paper:assign_reviewer"
  | "paper:change_status"
  | "paper:publish_feedback"
  | "review:create"
  | "review:view_assigned"
  | "review:view_all"
  | "user:view_list"
  | "user:verify_account"
  | "user:view_id_document"
  | "user:manage_roles"
  | "audit:view"
  | "settings:manage"
  | "communications:broadcast";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  attendee: [
    "paper:view_own",
  ],
  author: [
    "paper:submit",
    "paper:view_own",
  ],
  reviewer: [
    "paper:view_own",
    "review:create",
    "review:view_assigned",
  ],
  admin: [
    "paper:submit",
    "paper:view_own",
    "paper:view_all",
    "paper:assign_reviewer",
    "paper:change_status",
    "paper:publish_feedback",
    "review:create",
    "review:view_assigned",
    "review:view_all",
    "user:view_list",
    "user:verify_account",
    "user:view_id_document",
    "user:manage_roles",
    "audit:view",
    "settings:manage",
    "communications:broadcast",
  ],
  administrator: [
    "paper:submit",
    "paper:view_own",
    "paper:view_all",
    "paper:assign_reviewer",
    "paper:change_status",
    "paper:publish_feedback",
    "review:create",
    "review:view_assigned",
    "review:view_all",
    "user:view_list",
    "user:verify_account",
    "user:view_id_document",
    "user:manage_roles",
    "audit:view",
    "settings:manage",
    "communications:broadcast",
  ],
  student_competitor: [
    "paper:submit",
    "paper:view_own",
  ],
  startup_participant: [
    "paper:view_own",
  ],
  sponsor: [
    "paper:view_own",
  ],
  exhibitor: [
    "paper:view_own",
  ],
  speaker: [
    "paper:view_own",
  ],
  session_chair: [
    "paper:view_own",
    "review:view_assigned",
  ],
  committee_member: [
    "paper:view_all",
    "paper:view_own",
    "review:view_all",
  ],
};

export function hasPermission(role: UserRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permission);
}

export function canAccessAdmin(role: UserRole | undefined): boolean {
  return role === "admin" || role === "administrator";
}
