/**
 * @file permissions.ts
 * E4S International Conference 2027 — Canonical Permissions Matrix
 * Single source of truth for Role x Module x Action and Ownership Scopes.
 * Enforced across Middleware, UI Gates, Cloud Functions, and Firestore/Storage Rules.
 */

import { UserRole } from "./user";

export type ModuleId =
  | "users"
  | "papers"
  | "abstracts"
  | "reviews"
  | "sessions"
  | "sponsors"
  | "exhibitors"
  | "challenges"
  | "invoices"
  | "badges"
  | "cms"
  | "settings"
  | "communications"
  | "audit";

export type ActionId =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "export"
  | "approve"
  | "publish";

export type OwnershipScope = "own" | "assigned" | "all" | "none";

export interface PermissionRule {
  scope: OwnershipScope;
  conditions?: string[];
}

export type ModulePermissionRules = Partial<Record<ActionId, OwnershipScope>>;
export type RolePermissionMapping = Partial<Record<ModuleId, ModulePermissionRules>>;

/**
 * Public Self-Service Roles: Available at open registration.
 */
export const SELF_SERVICE_ROLES: UserRole[] = [
  "attendee",
  "author",
  "reviewer", // Reviewer requires accreditation approval before assignment
  "startup_participant",
  "student_competitor",
  "sponsor",
  "exhibitor",
];

/**
 * Admin-Assigned Roles: Can only be assigned by Super Administrator.
 */
export const ADMIN_ASSIGNED_ROLES: UserRole[] = [
  "speaker",
  "session_chair",
  "committee_member",
  "administrator",
  "admin",
  "super_admin" as UserRole,
];

/**
 * CANONICAL PERMISSION MATRIX
 * Defines for every role which modules and actions are permitted under which ownership scope.
 */
export const CANONICAL_PERMISSION_MATRIX: Record<UserRole, RolePermissionMapping> = {
  attendee: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
  },

  author: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    abstracts: { view: "own", create: "own", edit: "own" },
    papers: { view: "own", create: "own", edit: "own" },
    reviews: { view: "own" }, // Author can ONLY view published feedback for own papers
  },

  reviewer: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    papers: { view: "assigned" }, // Blinded view only: author details masked by server
    reviews: { view: "assigned", create: "assigned", edit: "assigned" },
  },

  student_competitor: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    challenges: { view: "own", create: "own", edit: "own" },
  },

  startup_participant: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    challenges: { view: "own", create: "own", edit: "own" },
  },

  sponsor: {
    sessions: { view: "all" },
    sponsors: { view: "own", edit: "own" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    invoices: { view: "own" },
  },

  exhibitor: {
    sessions: { view: "all" },
    exhibitors: { view: "own", edit: "own" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
    invoices: { view: "own" },
  },

  speaker: {
    sessions: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
  },

  session_chair: {
    sessions: { view: "all", edit: "assigned" },
    papers: { view: "assigned" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "own" },
    users: { view: "own", edit: "own" },
  },

  committee_member: {
    sessions: { view: "all" },
    papers: { view: "all" },
    reviews: { view: "all" },
    sponsors: { view: "all" },
    cms: { view: "all" },
    badges: { view: "all" },
    users: { view: "all" },
  },

  admin: {
    users: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    papers: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all", publish: "all" },
    abstracts: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all", publish: "all" },
    reviews: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    sessions: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    sponsors: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    exhibitors: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    challenges: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    invoices: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    badges: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    cms: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    settings: { view: "all", edit: "all", export: "all" },
    communications: { view: "all", create: "all", publish: "all" },
    audit: { view: "all", export: "all" },
  },

  administrator: {
    users: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    papers: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all", publish: "all" },
    abstracts: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all", publish: "all" },
    reviews: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    sessions: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    sponsors: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    exhibitors: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    challenges: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    invoices: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    badges: { view: "all", create: "all", edit: "all", delete: "all", export: "all", approve: "all" },
    cms: { view: "all", create: "all", edit: "all", delete: "all", export: "all", publish: "all" },
    settings: { view: "all", edit: "all", export: "all" },
    communications: { view: "all", create: "all", publish: "all" },
    audit: { view: "all", export: "all" },
  },
};

/**
 * Resolves effective permission for a multi-role user.
 * Precedence rule: "all" > "assigned" > "own" > "none".
 */
export function resolveEffectivePermission(
  roles: UserRole[] | undefined,
  module: ModuleId,
  action: ActionId,
  context?: { isOwner?: boolean; isAssigned?: boolean }
): boolean {
  if (!roles || roles.length === 0) return false;

  // Super-admin / Master Admin has unconditional permission
  if (roles.includes("admin") || roles.includes("administrator") || (roles as any).includes("super_admin")) {
    return true;
  }

  // Aggregate scopes across all held roles
  let highestScope: OwnershipScope = "none";
  for (const role of roles) {
    const roleRules = CANONICAL_PERMISSION_MATRIX[role];
    const moduleRules = roleRules?.[module];
    const actionScope = moduleRules?.[action];

    if (actionScope === "all") {
      highestScope = "all";
      break;
    }
    if (actionScope === "assigned") {
      highestScope = "assigned";
    } else if (actionScope === "own" && highestScope === "none") {
      highestScope = "own";
    }
  }

  if (highestScope === "all") return true;
  if (highestScope === "assigned" && context?.isAssigned) return true;
  if (highestScope === "own" && context?.isOwner) return true;

  return false;
}

export function hasAdminConsoleAccess(roles: UserRole[] | undefined): boolean {
  if (!roles || roles.length === 0) return false;
  return roles.some((r) => r === "admin" || r === "administrator" || (r as string) === "super_admin");
}

export function canUserPerformAction(
  roles: UserRole[] | undefined,
  module: ModuleId,
  action: ActionId,
  context?: { isOwner?: boolean; isAssigned?: boolean }
): boolean {
  return resolveEffectivePermission(roles, module, action, context);
}
