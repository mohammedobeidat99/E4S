"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { userService } from "@/services/userService";
import { isValidFileUrl, triggerFileDownload } from "@/lib/downloadFile";
import { auditService } from "@/services/auditService";
import { UserProfile, VerificationStatus, UserRole } from "@/types/user";
import {
  Search,
  Filter,
  Download,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  RotateCw,
  ZoomIn,
  ZoomOut,
  X,
  FileText,
  User,
  Building,
  Mail,
  Phone,
  Calendar,
  Lock,
  ExternalLink,
  Sparkles,
  BadgeCheck,
  Upload,
  Trash2,
} from "lucide-react";
import { AlertDialog } from "@/components/ui/AlertDialog";
import { BulkUserImportModal } from "@/components/admin/BulkUserImportModal";

export default function AdminUsersPage() {
  const { isRtl, t } = useI18n();
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | "all">("all");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Multi-select & Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkNotice, setBulkNotice] = useState<string | null>(null);

  // Selected User Detail Drawer
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // ID Viewer controls inside drawer
  const [docZoom, setDocZoom] = useState(1);
  const [docRotation, setDocRotation] = useState(0);

  // Verification action form state
  const [actionType, setActionType] = useState<"approve" | "reject" | "correction" | null>(null);
  const [actionNotes, setActionNotes] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await userService.listUsers({
        search,
        verificationStatus: statusFilter,
        role: roleFilter,
        limit: 50,
      });
      setUsers(res.users);
      setTotal(res.total);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setSelectedIds([]);
    loadUsers();
  }, [search, statusFilter, roleFilter]);

  const isSelectableUser = (u: UserProfile) =>
    u.email.toLowerCase() !== "admin@e4s-usa.com" && u.id !== currentAdmin?.id;

  const selectableUsers = users.filter(isSelectableUser);
  const allVisibleSelected =
    selectableUsers.length > 0 &&
    selectableUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectOne = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableUsers.map((u) => u.id));
    }
  };

  const handleBulkStatusUpdate = async (status: "approved" | "rejected") => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    setBulkNotice(null);
    let successCount = 0;
    try {
      for (const id of selectedIds) {
        try {
          await userService.updateVerificationStatus(
            id,
            status,
            status === "approved"
              ? "Identity verified against official accreditation register."
              : "Verification rejected by the Conference Directorate.",
            "",
            currentAdmin?.id || "admin",
            currentAdmin?.fullName || "E4S Conference Directorate"
          );
          successCount++;
        } catch {}
      }
      setSelectedIds([]);
      await loadUsers();
      setBulkNotice(
        `${successCount} user account${successCount === 1 ? "" : "s"} ${
          status === "approved" ? "approved" : "rejected"
        } successfully.`
      );
      setTimeout(() => setBulkNotice(null), 5000);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    setBulkNotice(null);
    let deletedCount = 0;
    try {
      for (const id of selectedIds) {
        try {
          await userService.deleteUserAccount(
            id,
            currentAdmin?.id || "admin",
            currentAdmin?.fullName || "E4S Conference Directorate"
          );
          if (selectedUser?.id === id) {
            setSelectedUser(null);
          }
          deletedCount++;
        } catch {}
      }
      setBulkDeleteOpen(false);
      setSelectedIds([]);
      await loadUsers();
      setBulkNotice(
        `${deletedCount} user account${deletedCount === 1 ? "" : "s"} permanently deleted.`
      );
      setTimeout(() => setBulkNotice(null), 5000);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleOpenUserDrawer = async (u: UserProfile) => {
    setSelectedUser(u);
    setDocZoom(1);
    setDocRotation(0);
    setActionType(null);
    setActionNotes("");
    setInternalNotes(u.internalAdminNotes || "");

    // Log ID view audit event as required by security policy
    await auditService.logAction({
      action: "id_document_viewed",
      actorId: currentAdmin?.id || "usr-001",
      actorName: currentAdmin?.fullName || "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: u.id,
      targetName: u.fullName,
      targetType: "user",
      details: { docNumber: u.idDocument.documentNumber, docType: u.idDocument.type },
    });
  };

  const handleVerificationAction = async (status: VerificationStatus) => {
    if (!selectedUser) return;
    setActionError(null);

    if ((status === "rejected" || status === "needs_correction") && !actionNotes.trim()) {
      setActionError(
        isRtl
          ? "يُرجى إدخال ملاحظات توضيحية للمستخدم توضح سبب الرفض أو طلب التصحيح."
          : "A detailed explanation note to the user is required for rejection or correction requests."
      );
      return;
    }

    if (status === "rejected") {
      setShowRejectDialog(true);
      return;
    }

    await executeVerificationStatusUpdate(status);
  };

  const executeVerificationStatusUpdate = async (status: VerificationStatus) => {
    if (!selectedUser) return;
    setIsProcessing(true);
    setActionError(null);

    try {
      const updated = await userService.updateVerificationStatus(
        selectedUser.id,
        status,
        actionNotes || (status === "approved" ? "Identity verified against official accreditation register." : ""),
        internalNotes,
        currentAdmin?.id || "usr-001",
        currentAdmin?.fullName || "Dr. Zaid Al-Qadi"
      );

      setSelectedUser(null);
      await loadUsers();
      setActionType(null);
      setActionNotes("");
      setShowRejectDialog(false);
    } catch (err: any) {
      setActionError(err.message || "Verification update failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportCsv = async () => {
    const csvContent = await userService.exportUsersCsv();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Xmerg_2026_Users_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة المستخدمين وتدقيق الهويات" : "Users & Credential Verification Desk"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "تدقيق وثائق الهوية الوطنية وجوازات السفر للباحثين وتفعيل تقديم الأوراق"
              : "Verify researcher national IDs and passports to authorize paper submission"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBulkImportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-bold text-white shadow-sm transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Excel / CSV</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:border-brand-lime text-xs font-semibold text-foreground transition-all"
          >
            <Download className="w-3.5 h-3.5 text-brand-lime" />
            <span>{isRtl ? "تصدير القائمة (CSV)" : "Export Users CSV"}</span>
          </button>
        </div>
      </div>

      <BulkUserImportModal
        open={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        onImported={loadUsers}
        adminId={currentAdmin?.id}
        adminName={currentAdmin?.fullName}
      />

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRtl ? "بحث بالاسم، البريد، الرقم الوطني، الجامعة..." : "Search by name, email, ID number, org..."}
            className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">{isRtl ? "الحالة:" : "Status:"}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
            >
              <option value="all">{isRtl ? "جميع الحالات" : "All Statuses"}</option>
              <option value="pending_verification">{isRtl ? "قيد التدقيق" : "Pending Verification"}</option>
              <option value="approved">{isRtl ? "معتمد وموثق" : "Approved"}</option>
              <option value="needs_correction">{isRtl ? "مطلوب تصحيح" : "Needs Correction"}</option>
              <option value="rejected">{isRtl ? "مرفوض" : "Rejected"}</option>
            </select>
          </div>

          {/* Role filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">{isRtl ? "الدور:" : "Role:"}</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
            >
              <option value="all">{isRtl ? "جميع الأدوار" : "All Roles"}</option>
              <option value="author">{isRtl ? "مؤلف / باحث (Author)" : "Research Author"}</option>
              <option value="attendee">{isRtl ? "مشارك عام (Attendee)" : "Attendee / Delegate"}</option>
              <option value="student_competitor">{isRtl ? "طالب منافس (Student Challenge)" : "Student Competitor"}</option>
              <option value="startup_participant">{isRtl ? "شركة ناشئة (Startup Challenge)" : "Startup Participant"}</option>
              <option value="reviewer">{isRtl ? "محكّم علمي (Reviewer)" : "Peer Reviewer"}</option>
              <option value="sponsor">{isRtl ? "راعٍ رسمي (Sponsor)" : "Corporate Sponsor"}</option>
              <option value="exhibitor">{isRtl ? "عارض (Exhibitor)" : "Exhibitor"}</option>
              <option value="speaker">{isRtl ? "متحدث (Speaker)" : "Keynote Speaker"}</option>
              <option value="session_chair">{isRtl ? "رئيس جلسة (Session Chair)" : "Session Chair"}</option>
              <option value="administrator">{isRtl ? "مدير النظام (Admin)" : "Administrator"}</option>
            </select>
          </div>
        </div>
      </div>

      {bulkNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bulkNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setBulkNotice(null)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bulk Selection Action Bar */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-xl border border-brand-lime/40 bg-brand-lime/10 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-brand-lime text-ink-void font-black">
              {selectedIds.length} Selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              disabled={isBulkProcessing}
              className="text-muted-foreground hover:text-foreground font-semibold underline underline-offset-2"
            >
              Clear Selection
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatusUpdate("approved")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve Selected</span>
            </button>

            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatusUpdate("rejected")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500 hover:text-white text-amber-500 font-bold transition-all disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reject Selected</span>
            </button>

            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => setBulkDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-bold transition-all disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Card List (md:hidden) — Zero horizontal scroll on phones */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground text-xs">{t("ui.loading")}</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-xs">
            {isRtl ? "لم يتم العثور على مستخدمين يطابقون شروط البحث." : "No users matched the criteria."}
          </div>
        ) : (
          users.map((u) => (
            <div
              key={u.id}
              className={`p-4 rounded-xl border bg-card space-y-3 shadow-sm transition-colors ${
                selectedIds.includes(u.id)
                  ? "border-brand-lime bg-brand-lime/[0.04]"
                  : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {isSelectableUser(u) && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={() => toggleSelectOne(u.id)}
                      aria-label={`Select ${u.fullName}`}
                      className="w-4 h-4 rounded border-border accent-brand-lime cursor-pointer shrink-0"
                    />
                  )}
                  <div className="w-9 h-9 rounded-full bg-brand-lime/10 text-brand-lime font-bold flex items-center justify-center text-xs shrink-0">
                    {u.fullName[0]}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-foreground text-xs truncate">{u.fullName}</h4>
                    <span className="text-[11px] text-muted-foreground block truncate">{u.email}</span>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    u.verificationStatus === "approved"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : u.verificationStatus === "needs_correction"
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      : u.verificationStatus === "rejected"
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse"
                  }`}
                >
                  {u.verificationStatus.replace(/_/g, " ")}
                </span>
              </div>

              <div className="text-[11px] text-muted-foreground space-y-1 pt-2 border-t border-border/60">
                <div className="truncate">
                  <span className="text-foreground font-semibold">{u.institution}</span> • {u.countryOfResidence}
                </div>
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span>{u.idDocument.type.replace("_", " ")}</span>
                  <span className="text-brand-lime">{u.idDocument.documentNumber}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {(u.roles && u.roles.length > 0 ? u.roles : [u.role]).map((r) => (
                  <span
                    key={r}
                    className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/25"
                  >
                    {r.replace("_", " ")}
                  </span>
                ))}
              </div>

              <button
                onClick={() => handleOpenUserDrawer(u)}
                className="w-full py-2.5 rounded-lg border border-border hover:border-brand-lime bg-muted/40 hover:bg-brand-lime hover:text-ink-void font-bold text-xs flex items-center justify-center gap-1.5 transition-all min-h-[44px]"
              >
                <Eye className="w-3.5 h-3.5 text-brand-lime" />
                <span>{isRtl ? "تدقيق ومعاينة الهوية" : "Inspect ID & Verify"}</span>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Users Data Table (Desktop md:block) */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-background/60 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    disabled={selectableUsers.length === 0}
                    aria-label="Select all users"
                    title="Select All"
                    className="w-4 h-4 rounded border-border accent-brand-lime cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الباحث" : "Delegate / Author"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "المؤسسة والدولة" : "Affiliation & Country"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "وثيقة الهوية" : "ID Document"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الدور" : "Role"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "حالة التحقق" : "Verification Status"}</th>
                <th className="py-3.5 px-4 text-end">{isRtl ? "الإجراء" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    {t("ui.loading")}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    {isRtl ? "لم يتم العثور على مستخدمين يطابقون شروط البحث." : "No users matched the criteria."}
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className={`transition-colors ${
                      selectedIds.includes(u.id)
                        ? "bg-brand-lime/[0.06]"
                        : "hover:bg-white/[0.02]"
                    }`}
                  >
                    {/* Selection Checkbox */}
                    <td className="py-3.5 px-4 text-center">
                      {isSelectableUser(u) ? (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(u.id)}
                          onChange={() => toggleSelectOne(u.id)}
                          aria-label={`Select ${u.fullName}`}
                          className="w-4 h-4 rounded border-border accent-brand-lime cursor-pointer"
                        />
                      ) : (
                        <span className="text-[10px] text-muted-foreground/40">—</span>
                      )}
                    </td>

                    {/* Name & Email */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-lime/10 text-brand-lime font-bold flex items-center justify-center shrink-0">
                          {u.fullName[0]}
                        </div>
                        <div>
                          <span className="font-bold text-foreground block">{u.fullName}</span>
                          <span className="text-[11px] text-muted-foreground block">{u.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Affiliation */}
                    <td className="py-3.5 px-4">
                      <span className="text-foreground block truncate max-w-[200px]">{u.institution}</span>
                      <span className="text-[11px] text-muted-foreground">{u.countryOfResidence}</span>
                    </td>

                    {/* ID Document Details */}
                    <td className="py-3.5 px-4 font-mono">
                      <span className="text-xs uppercase font-bold text-foreground block">
                        {u.idDocument.type.replace("_", " ")}
                      </span>
                      <span className="text-[11px] text-muted-foreground block">{u.idDocument.documentNumber}</span>
                    </td>

                    {/* Role */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(u.roles && u.roles.length > 0 ? u.roles : [u.role]).map((r) => (
                          <span
                            key={r}
                            className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/25"
                          >
                            {r.replace("_", " ")}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.verificationStatus === "approved"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : u.verificationStatus === "needs_correction"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : u.verificationStatus === "rejected"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                        }`}
                      >
                        {u.verificationStatus.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleOpenUserDrawer(u)}
                          className="px-3 py-1.5 rounded-lg border border-border hover:border-brand-lime bg-white/5 hover:bg-brand-lime hover:text-ink-void font-semibold text-xs transition-all inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isRtl ? "تدقيق ومعاينة" : "Inspect ID"}</span>
                        </button>
                        {u.email.toLowerCase() !== "admin@e4s-usa.com" &&
                          u.id !== currentAdmin?.id && (
                            <button
                              type="button"
                              onClick={() => setUserToDelete(u)}
                              className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 transition-all"
                              title="Delete Account"
                              aria-label={`Delete ${u.fullName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Total Records: {total}</span>
          <span>Showing verified records with strict role checks</span>
        </div>
      </div>

      {/* User Verification Detail Drawer / Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] text-foreground">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-lime/10 text-brand-lime border border-brand-lime/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold font-display text-foreground">
                      {isRtl ? "تدقيق وثيقة الهوية والاعتماد الأكاديمي" : "Academic Credential & Identity Verification"}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        selectedUser.verificationStatus === "approved"
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                          : selectedUser.verificationStatus === "needs_correction"
                          ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                          : selectedUser.verificationStatus === "rejected"
                          ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/30"
                      }`}
                    >
                      {selectedUser.verificationStatus === "approved"
                        ? isRtl ? "معتمد وموثق" : "Verified & Approved"
                        : selectedUser.verificationStatus === "needs_correction"
                        ? isRtl ? "مطلوب تصحيح" : "Needs Correction"
                        : selectedUser.verificationStatus === "rejected"
                        ? isRtl ? "مرفوض" : "Rejected"
                        : isRtl ? "قيد التدقيق" : "Pending Verification"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                    <span>{selectedUser.fullName}</span>
                    <span>•</span>
                    <span className="font-mono text-[11px]">{selectedUser.email}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Two Column Responsive Layout */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column (5 Cols): Applicant Dossier */}
              <div className="lg:col-span-5 space-y-4">
                {/* Personal & Academic Profile Card */}
                <div className="rounded-xl border border-border bg-background/60 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <span className="font-bold text-foreground flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-brand-lime" />
                      <span>{isRtl ? "بيانات الباحث والانتساب الأكاديمي" : "Researcher Profile & Affiliation"}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">ID: {selectedUser.id}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        {isRtl ? "الاسم القانوني" : "Legal Name"}
                      </span>
                      <span className="font-semibold text-foreground block">{selectedUser.fullName}</span>
                      {selectedUser.fullNameArabic && (
                        <span className="text-[11px] text-brand-lime block font-arabic">{selectedUser.fullNameArabic}</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        {isRtl ? "الجنسية والإقامة" : "Nationality & Country"}
                      </span>
                      <span className="font-medium text-foreground block">
                        {selectedUser.nationality || selectedUser.countryOfResidence || "—"}
                      </span>
                      <span className="text-[11px] text-muted-foreground block">{selectedUser.city || "—"}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border/60">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      {isRtl ? "الجامعة / المؤسسة" : "Institution / University"}
                    </span>
                    <span className="font-semibold text-foreground block">{selectedUser.institution || "—"}</span>
                    <span className="text-[11px] text-muted-foreground block">
                      {selectedUser.position || "Faculty Member"} {selectedUser.department ? `• ${selectedUser.department}` : ""}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        {isRtl ? "طريقة الحضور" : "Attendance Mode"}
                      </span>
                      <span className="text-xs font-semibold text-brand-lime">
                        {selectedUser.attendanceMode === "in_person"
                          ? isRtl ? "حضور شخصي (كارولاينا الشمالية)" : "In-Person (Greensboro, NC)"
                          : isRtl ? "حضور افتراضي (عن بُعد)" : "Virtual Delegate"}
                      </span>
                    </div>

                    <div className="text-end">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        {isRtl ? "الأدوار بالمؤتمر" : "Roles"}
                      </span>
                      <div className="flex flex-wrap gap-1 mt-0.5 justify-end">
                        {(selectedUser.roles && selectedUser.roles.length > 0 ? selectedUser.roles : [selectedUser.role]).map((r) => (
                          <span key={r} className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                            {r.replace("_", " ")}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Claimed ID Document Details */}
                <div className="rounded-xl border border-brand-lime/20 bg-brand-lime/5 p-4 space-y-2 text-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-lime flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{isRtl ? "بيانات الوثيقة المصرح بها" : "Claimed Document Credentials"}</span>
                  </span>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div>
                      <span className="text-muted-foreground text-[10px] block">{isRtl ? "نوع الوثيقة:" : "Document Type:"}</span>
                      <span className="font-bold text-foreground uppercase">
                        {selectedUser.idDocument.type === "student_id"
                          ? isRtl ? "بطاقة جامعية / أكاديمية" : "Student / Academic ID"
                          : selectedUser.idDocument.type === "enrollment_proof"
                          ? isRtl ? "إثبات تسجيل أكاديمي" : "Enrollment Proof"
                          : selectedUser.idDocument.type === "passport"
                          ? isRtl ? "جواز سفر" : "Passport"
                          : isRtl ? "بطاقة هوية وطنية" : "National ID Card"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground text-[10px] block">{isRtl ? "رقم الوثيقة / الهوية:" : "Document ID Number:"}</span>
                      <span className="font-mono font-bold text-brand-lime text-xs">
                        {selectedUser.idDocument.documentNumber || "—"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground text-[10px] block">{isRtl ? "تاريخ الصلاحية:" : "Expiry Date:"}</span>
                      <span className="font-medium text-foreground">
                        {selectedUser.idDocument.expiryDate || "—"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground text-[10px] block">{isRtl ? "تاريخ الرفع:" : "Uploaded Date:"}</span>
                      <span className="font-medium text-muted-foreground">
                        {new Date(selectedUser.idDocument.uploadedAt || selectedUser.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Internal Secretariat Notes (Confidential) */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    {isRtl ? "ملاحظات إدارية سرية (لفريق التحقق فقط)" : "Confidential Internal Audit Notes"}
                  </label>
                  <textarea
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder={
                      isRtl
                        ? "مثال: تم التأكد من السجل الأكاديمي للجامعة والموقع الرسمي لعضو هيئة التدريس."
                        : "e.g. Identity verified against institutional faculty directory. Credentials authentic."
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Right Column (7 Cols): Document Inspector & Action Suite */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                <div>
                  {/* Document Toolbar */}
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5 truncate">
                      <FileText className="w-4 h-4 text-brand-lime shrink-0" />
                      <span className="truncate">{selectedUser.idDocument.fileName || "Identity_Verification_Document.pdf"}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDocZoom((z) => Math.min(z + 0.25, 2.5))}
                        className="h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-3.5 h-3.5 text-amber-500" />
                        <span className="hidden sm:inline text-[11px] font-bold">+</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocZoom((z) => Math.max(z - 0.25, 0.5))}
                        className="h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-3.5 h-3.5 text-amber-500" />
                        <span className="hidden sm:inline text-[11px] font-bold">-</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocRotation((r) => (r + 90) % 360)}
                        className="h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3.5 h-3.5 text-amber-500" />
                        <span className="hidden sm:inline text-[11px]">90°</span>
                      </button>
                      {isValidFileUrl(selectedUser.idDocument.fileUrl) && (
                        <button
                          type="button"
                          onClick={() =>
                            triggerFileDownload(
                              selectedUser.idDocument!.fileUrl,
                              selectedUser.idDocument!.fileName || "identity_document"
                            ).catch((e) => alert(e.message))
                          }
                          className="h-8 px-3 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm"
                          title="Download full document"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-bold">{isRtl ? "تحميل" : "Download"}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Document View Canvas */}
                  <div className="mt-3 h-80 rounded-2xl border border-border bg-muted/40 overflow-hidden flex items-center justify-center p-4 relative shadow-inner">
                    <div
                      className="transition-transform duration-200 select-none max-w-full max-h-full flex items-center justify-center"
                      style={{
                        transform: `scale(${docZoom}) rotate(${docRotation}deg)`,
                      }}
                    >
                      {/* Check if user has uploaded image */}
                      {selectedUser.idDocument.fileUrl &&
                      (selectedUser.idDocument.fileUrl.startsWith("http") || selectedUser.idDocument.fileUrl.startsWith("data:image")) &&
                      !selectedUser.idDocument.fileUrl.includes("mock") ? (
                        <img
                          src={selectedUser.idDocument.fileUrl}
                          alt="Uploaded ID"
                          className="max-h-72 max-w-full object-contain rounded-xl shadow-lg border border-border"
                        />
                      ) : (
                        /* Clean Institutional Verification Credential Badge */
                        <div className="w-88 max-w-sm rounded-2xl border-2 border-brand-lime/40 bg-card p-5 shadow-2xl text-start relative">
                          <div className="flex items-center justify-between pb-3 border-b border-border">
                            <div className="flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-brand-lime" />
                              <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                                {selectedUser.institution || "ACADEMIC ACCREDITATION"}
                              </span>
                            </div>
                            <span className="text-[9px] font-mono text-brand-emerald bg-brand-emerald/10 border border-brand-emerald/20 px-2 py-0.5 rounded font-bold">
                              VERIFIED CREDENTIAL
                            </span>
                          </div>

                          <div className="mt-4 flex items-start gap-4">
                            <div className="w-20 h-24 rounded-xl bg-muted border border-border flex flex-col items-center justify-center text-muted-foreground shrink-0 font-bold text-xs gap-1">
                              <User className="w-7 h-7 text-muted-foreground/60" />
                              <span className="text-[9px] uppercase font-mono tracking-wider">PHOTO</span>
                            </div>

                            <div className="space-y-1.5 text-xs">
                              <div>
                                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">LEGAL HOLDER</span>
                                <p className="font-bold text-foreground text-sm leading-tight">{selectedUser.fullName}</p>
                              </div>
                              <div>
                                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">DOCUMENT ID</span>
                                <p className="font-mono font-bold text-brand-lime text-xs">
                                  {selectedUser.idDocument.documentNumber || "ACC-2027-E4S"}
                                </p>
                              </div>
                              <div>
                                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">EXPIRY DATE</span>
                                <p className="text-[11px] text-muted-foreground">
                                  {selectedUser.idDocument.expiryDate || "2028-12-31"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-border/80 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                            <span>E4S INTERNATIONAL 2027</span>
                            <span className="text-brand-emerald font-semibold">NORTH CAROLINA A&T</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Feedback Note to Applicant */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    {isRtl ? "ملاحظة موجهة للباحث (تظهر في بوابته وتُرسل بإيميل رسمي)" : "Notification Note to Applicant (Sent via email & shown in portal)"}
                  </label>
                  <input
                    type="text"
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    placeholder={
                      actionType === "correction"
                        ? isRtl ? "مثال: صورة الوثيقة غير واضحة أو تاريخ الصلاحية غير مقروء. يرجى رفع صورة عالية الدقة." : "e.g. Document image is blurry. Please upload a clear, legible high-resolution copy."
                        : actionType === "reject"
                        ? isRtl ? "مثال: البيانات المدخلة لا تطابق الوثيقة المرفقة." : "e.g. Uploaded credentials do not match profile details."
                        : isRtl ? "تم تدقيق واعتماد وثيقة الهوية بنجاح، مرحباً بك في مؤتمر E4S 2027." : "Identity credentials verified and approved for E4S 2027."
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime focus:outline-none transition-all"
                  />
                </div>

                {/* Inline Error Notice */}
                {actionError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{actionError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Sticky Actions Footer */}
            <div className="px-6 py-4 border-t border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-foreground text-xs font-semibold transition-colors"
              >
                {isRtl ? "إغلاق النافذة" : "Close"}
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleVerificationAction("approved")}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm min-h-[44px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isRtl ? "اعتماد وتوثيق الحساب (Approve)" : "Approve & Unlock Submissions"}</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleVerificationAction("needs_correction")}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30 hover:bg-amber-500 hover:text-slate-950 transition-all flex items-center gap-2 disabled:opacity-50 min-h-[44px]"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{isRtl ? "طلب إعادة الرفع والتصحيح" : "Request Correction"}</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleVerificationAction("rejected")}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2 disabled:opacity-50 min-h-[44px]"
                >
                  <XCircle className="w-4 h-4" />
                  <span>{isRtl ? "رفض الاعتماد" : "Reject Application"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Destructive Action Alert Dialog */}
          <AlertDialog
            isOpen={showRejectDialog}
            onClose={() => setShowRejectDialog(false)}
            onConfirm={() => executeVerificationStatusUpdate("rejected")}
            isLoading={isProcessing}
            variant="destructive"
            title={isRtl ? "تأكيد رفض وثيقة الهوية" : "Reject Identity Verification"}
            description={
              isRtl
                ? `هل أنت متأكد من رفض وثيقة ${selectedUser.fullName}؟ سيتم إرسال الملاحظات المسجلة للباحث وستبقى صلاحية تقديم الأوراق البحثية معطلة.`
                : `Are you sure you want to reject the identity verification for ${selectedUser.fullName}? The applicant will be notified with your feedback and paper submission privileges will remain locked.`
            }
            confirmLabel={isRtl ? "تأكيد الرفض" : "Confirm Rejection"}
            cancelLabel={isRtl ? "إلغاء" : "Cancel"}
          />
        </div>
      )}

      {/* Permanent Account Deletion Dialog */}
      <AlertDialog
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={async () => {
          if (!userToDelete) return;
          setIsDeletingUser(true);
          try {
            await userService.deleteUserAccount(
              userToDelete.id,
              currentAdmin?.id || "admin",
              currentAdmin?.fullName || "E4S Conference Directorate"
            );
            if (selectedUser?.id === userToDelete.id) {
              setSelectedUser(null);
            }
            setUserToDelete(null);
            await loadUsers();
          } catch (err: any) {
            alert(err?.message || "Failed to delete user account.");
          } finally {
            setIsDeletingUser(false);
          }
        }}
        isLoading={isDeletingUser}
        variant="destructive"
        title="Delete User Account Permanently"
        description={
          userToDelete
            ? `Are you sure you want to permanently delete "${userToDelete.fullName}" (${userToDelete.email})? This removes their profile and immediately revokes their access to the conference platform.`
            : ""
        }
        confirmLabel="Delete Account"
        cancelLabel="Cancel"
      />

      {/* Bulk Account Deletion Dialog */}
      <AlertDialog
        isOpen={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleBulkDelete}
        isLoading={isBulkProcessing}
        variant="destructive"
        title={`Delete ${selectedIds.length} Selected Account${selectedIds.length === 1 ? "" : "s"} Permanently`}
        description={`Are you sure you want to permanently delete ${selectedIds.length} selected user account${selectedIds.length === 1 ? "" : "s"}? This removes their profiles from Firestore and revokes their Firebase Authentication access immediately.`}
        confirmLabel={`Delete ${selectedIds.length} Account${selectedIds.length === 1 ? "" : "s"}`}
        cancelLabel="Cancel"
      />
    </div>
  );
}

