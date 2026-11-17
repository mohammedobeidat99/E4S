"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { userService } from "@/services/userService";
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
} from "lucide-react";
import { AlertDialog } from "@/components/ui/AlertDialog";

export default function AdminUsersPage() {
  const { isRtl, t } = useI18n();
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | "all">("all");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [isLoading, setIsLoading] = useState(true);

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
    loadUsers();
  }, [search, statusFilter, roleFilter]);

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

      setSelectedUser(updated);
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

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-ink-surface hover:border-brand-lime text-xs font-semibold text-foreground transition-all"
        >
          <Download className="w-3.5 h-3.5 text-brand-lime" />
          <span>{isRtl ? "تصدير القائمة (CSV)" : "Export Users CSV"}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-border bg-ink-surface flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRtl ? "بحث بالاسم، البريد، الرقم الوطني، الجامعة..." : "Search by name, email, ID number, org..."}
            className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">{isRtl ? "الحالة:" : "Status:"}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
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
              className="px-3 py-1.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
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

      {/* Users Data Table */}
      <div className="rounded-2xl border border-border bg-ink-surface overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-ink-raised/60 text-muted-foreground font-semibold">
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
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    {t("ui.loading")}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    {isRtl ? "لم يتم العثور على مستخدمين يطابقون شروط البحث." : "No users matched the criteria."}
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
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
                      <button
                        onClick={() => handleOpenUserDrawer(u)}
                        className="px-3 py-1.5 rounded-lg border border-border hover:border-brand-lime bg-white/5 hover:bg-brand-lime hover:text-ink-void font-semibold text-xs transition-all inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isRtl ? "تدقيق ومعاينة" : "Inspect ID"}</span>
                      </button>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-4xl rounded-2xl border border-white/15 bg-ink-surface p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[92vh]">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-brand-lime" />
                <div>
                  <h3 className="text-lg font-bold font-display text-foreground">
                    {isRtl ? "تدقيق وثيقة الهوية والاعتماد الأكاديمي" : "Credential Verification & ID Audit Drawer"}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono">
                    User ID: {selectedUser.id} • Registered: {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split View: Profile Metadata on Left, Document Viewer on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-6">
              {/* Left Column: Delegate Profile */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-xl border border-border bg-ink-raised space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Legal Name</span>
                    <span className="text-sm font-bold text-foreground block">{selectedUser.fullName}</span>
                    {selectedUser.fullNameArabic && (
                      <span className="text-xs text-brand-lime font-arabic">{selectedUser.fullNameArabic}</span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Email & Phone</span>
                    <span className="text-foreground">{selectedUser.email}</span>
                    <span className="block text-muted-foreground font-mono">{selectedUser.phoneNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Institution & Roles</span>
                    <span className="text-foreground">{selectedUser.institution}</span>
                    <span className="block text-muted-foreground">{selectedUser.position} • {selectedUser.department}</span>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(selectedUser.roles && selectedUser.roles.length > 0 ? selectedUser.roles : [selectedUser.role]).map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-lime/15 text-brand-lime border border-brand-lime/30">
                          {r.replace("_", " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">Nationality & Country</span>
                    <span className="text-foreground">{selectedUser.nationality} • {selectedUser.city}, {selectedUser.countryOfResidence}</span>
                    {selectedUser.attendanceMode && (
                      <span className="block text-[11px] text-brand-lime mt-0.5">
                        Mode: {selectedUser.attendanceMode === "in_person" ? "In-Person (Greensboro, NC)" : "Virtual Delegate"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Role Specific Details If Present */}
                {selectedUser.studentDetails && (
                  <div className="p-3.5 rounded-xl border border-brand-lime/20 bg-brand-lime/5 space-y-1 text-xs">
                    <span className="text-[10px] uppercase font-bold text-brand-lime block">Student Challenge Details</span>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">University:</span>
                      <span className="font-semibold text-foreground">{selectedUser.studentDetails.universityName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Degree Level:</span>
                      <span className="font-semibold text-foreground capitalize">{selectedUser.studentDetails.degreeLevel}</span>
                    </div>
                    {selectedUser.studentDetails.advisorName && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Advisor:</span>
                        <span className="text-foreground">{selectedUser.studentDetails.advisorName}</span>
                      </div>
                    )}
                  </div>
                )}

                {selectedUser.startupDetails && (
                  <div className="p-3.5 rounded-xl border border-brand-emerald/20 bg-brand-emerald/5 space-y-1 text-xs">
                    <span className="text-[10px] uppercase font-bold text-brand-emerald block">Startup Venture Details</span>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Startup Name:</span>
                      <span className="font-semibold text-foreground">{selectedUser.startupDetails.startupName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Track & Stage:</span>
                      <span className="font-semibold text-foreground capitalize">{selectedUser.startupDetails.targetTrack} • {selectedUser.startupDetails.prototypeStage}</span>
                    </div>
                  </div>
                )}

                {selectedUser.sponsorDetails && (
                  <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-1 text-xs">
                    <span className="text-[10px] uppercase font-bold text-amber-400 block">Sponsor Interest</span>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Entity:</span>
                      <span className="font-semibold text-foreground">{selectedUser.sponsorDetails.organizationName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tier:</span>
                      <span className="font-bold text-amber-400 uppercase">{selectedUser.sponsorDetails.tierInterest}</span>
                    </div>
                  </div>
                )}

                {/* ID Claimed Details */}
                <div className="p-4 rounded-xl border border-brand-lime/20 bg-brand-lime/5 space-y-1.5 text-xs">
                  <span className="text-[10px] uppercase font-bold text-brand-lime block">Claimed ID Document</span>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Document Type:</span>
                    <span className="font-bold text-foreground uppercase">{selectedUser.idDocument.type.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-muted-foreground">Document Number:</span>
                    <span className="font-bold text-brand-lime">{selectedUser.idDocument.documentNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expiry Date:</span>
                    <span className="text-foreground font-semibold">{selectedUser.idDocument.expiryDate}</span>
                  </div>
                </div>

                {/* Internal Admin Notes (Hidden from user) */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "ملاحظات إدارية سرية (خاصة بفريق التحقق)" : "Internal Secretariat Notes (Confidential)"}
                  </label>
                  <textarea
                    rows={3}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="e.g. Identity verified via civil registry query. Academic affiliation verified."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Right Column: ID Document Viewer (Zoom, Rotate, Fullscreen) */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-brand-lime" />
                      <span>{selectedUser.idDocument.fileName}</span>
                    </span>

                    {/* Viewer Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDocZoom((z) => Math.min(z + 0.25, 2.5))}
                        className="p-1.5 rounded-lg border border-border hover:bg-white/10 text-muted-foreground hover:text-foreground"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDocZoom((z) => Math.max(z - 0.25, 0.5))}
                        className="p-1.5 rounded-lg border border-border hover:bg-white/10 text-muted-foreground hover:text-foreground"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDocRotation((r) => (r + 90) % 360)}
                        className="p-1.5 rounded-lg border border-border hover:bg-white/10 text-muted-foreground hover:text-foreground"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={selectedUser.idDocument.fileUrl}
                        download
                        className="p-1.5 rounded-lg border border-border hover:border-brand-lime text-brand-lime"
                        title="Download Document"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Document View Canvas */}
                  <div className="h-72 rounded-xl border border-border bg-black/60 overflow-hidden flex items-center justify-center p-4 relative">
                    <div
                      className="transition-transform duration-200 select-none max-w-full max-h-full flex flex-col items-center justify-center"
                      style={{
                        transform: `scale(${docZoom}) rotate(${docRotation}deg)`,
                      }}
                    >
                      {/* Stylized ID card representation simulating scanned document */}
                      <div className="w-80 h-48 rounded-xl border-2 border-brand-lime/40 bg-gradient-to-br from-ink-surface to-ink-void p-5 shadow-2xl relative text-start">
                        <div className="flex items-center justify-between pb-2 border-b border-border">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">
                            HASHEMITE KINGDOM OF JORDAN • OFFICIAL ID
                          </span>
                          <span className="text-[9px] font-mono text-muted-foreground">SAMPLE</span>
                        </div>
                        <div className="mt-3 flex items-start gap-4">
                          <div className="w-16 h-20 rounded bg-white/10 border border-border flex items-center justify-center font-bold text-xs text-brand-lime">
                            PHOTO
                          </div>
                          <div className="space-y-1 text-[11px]">
                            <p className="font-bold text-foreground">{selectedUser.fullName}</p>
                            <p className="text-[10px] text-muted-foreground font-mono">No: {selectedUser.idDocument.documentNumber}</p>
                            <p className="text-[9px] text-muted-foreground">Expires: {selectedUser.idDocument.expiryDate}</p>
                          </div>
                        </div>
                        <div className="absolute bottom-3 end-4 text-[9px] font-mono text-brand-emerald">
                          AUTHENTICATED REGISTRY SCAN
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Verification Decision Form */}
                <div className="pt-4 border-t border-border mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      {isRtl ? "ملاحظة موجهة للمستخدم (تظهر في بوابته)" : "Author Notification Note (Visible on User Portal)"}
                    </label>
                    <input
                      type="text"
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder={
                        actionType === "correction"
                          ? "e.g. The document expiry date was illegible. Please upload a higher resolution scan."
                          : actionType === "reject"
                          ? "e.g. Document number does not match submitted legal credentials."
                          : "Identity verified against official accreditation register."
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>

                  {/* Inline Error Notice */}
                  {actionError && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{actionError}</span>
                    </div>
                  )}

                  {/* Decision Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleVerificationAction("approved")}
                      className="px-5 py-2.5 rounded-lg text-xs font-bold bg-brand-emerald text-white hover:bg-emerald-600 transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isRtl ? "اعتماد الهوية (Approve)" : "Approve & Unlock Submissions"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleVerificationAction("needs_correction")}
                      className="px-4 py-2.5 rounded-lg text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span>{isRtl ? "طلب تصحيح الوثيقة" : "Request Correction"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleVerificationAction("rejected")}
                      className="px-4 py-2.5 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{isRtl ? "رفض الاعتماد" : "Reject"}</span>
                    </button>
                  </div>
                </div>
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
    </div>
  );
}
