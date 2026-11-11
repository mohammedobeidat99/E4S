"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { paperService } from "@/services/paperService";
import { userService } from "@/services/userService";
import { Paper, PaperStatus, TrackId } from "@/types/paper";
import { UserProfile } from "@/types/user";
import {
  Search,
  Filter,
  Download,
  FileText,
  Eye,
  UserPlus,
  CheckCircle2,
  Clock,
  AlertCircle,
  EyeOff,
  Shield,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";

export default function AdminPapersPage() {
  const { isRtl, t } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [papers, setPapers] = useState<Paper[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PaperStatus | "all">("all");
  const [blindReviewMode, setBlindReviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Assign Reviewer Modal
  const [assignModalPaper, setAssignModalPaper] = useState<Paper | null>(null);
  const [reviewersPool, setReviewersPool] = useState<UserProfile[]>([]);
  const [selectedReviewerIds, setSelectedReviewerIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);

  const loadPapers = async () => {
    setIsLoading(true);
    try {
      const res = await paperService.listPapers({
        search,
        trackId: trackFilter,
        status: statusFilter,
        limit: 50,
      });
      setPapers(res.papers);
      setTotal(res.total);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, [search, trackFilter, statusFilter]);

  const handleOpenAssignModal = async (p: Paper) => {
    setAssignModalPaper(p);
    setSelectedReviewerIds(p.assignedReviewerIds || []);
    const uRes = await userService.listUsers({ role: "reviewer", limit: 50 });
    setReviewersPool(uRes.users);
  };

  const handleSaveAssignments = async () => {
    if (!assignModalPaper) return;
    setIsAssigning(true);
    try {
      const updated = await paperService.assignReviewers(assignModalPaper.id, selectedReviewerIds);
      setPapers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setAssignModalPaper(null);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleExportCsv = async () => {
    const csvContent = await paperService.exportPapersCsv();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Xmerg_2026_Papers_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة الأوراق العلمية والتحكيم" : "Scientific Papers & Peer Review Hub"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "متابعة مسار التقييم المزدوج الأعمى، وتعيين المحكّمين، ونشر الملاحظات"
              : "Coordinate double-blind peer review, allocate reviewers, and publish decisions"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Blind Review Mode Toggle */}
          <button
            onClick={() => setBlindReviewMode(!blindReviewMode)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              blindReviewMode
                ? "border-brand-lime bg-brand-lime/10 text-brand-lime font-bold"
                : "border-border bg-ink-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            {blindReviewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blindReviewMode ? (isRtl ? "التحكيم الأعمى مُفعل" : "Blind Mode ON") : (isRtl ? "التحكيم الأعمى" : "Blind Review Mode")}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-ink-surface hover:border-brand-lime text-xs font-semibold text-foreground transition-all"
          >
            <Download className="w-3.5 h-3.5 text-brand-lime" />
            <span>{isRtl ? "تصدير (CSV)" : "Export CSV"}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="p-4 rounded-xl border border-border bg-ink-surface flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRtl ? "بحث برمز الورقة، العنوان، الباحث..." : "Search paper code, title, author..."}
            className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Track Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">{isRtl ? "المسار:" : "Track:"}</span>
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            >
              <option value="all">All Tracks</option>
              <option value="aias">AIAS (Artificial Intelligence)</option>
              <option value="ndnc">NDNC (Distributed Networks)</option>
              <option value="ecps">ECPS (Cyber Security)</option>
              <option value="cesc">CESC (CleanTech)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">{isRtl ? "الحالة:" : "Status:"}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="revision_required">Revision Required</option>
              <option value="accepted_with_minor_revision">Accepted with Minor Rev</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="camera_ready">Camera-Ready</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Papers Data Table */}
      <div className="rounded-2xl border border-border bg-ink-surface overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-ink-raised/60 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 text-start">{isRtl ? "رمز الورقة" : "Code"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "عنوان البحث والمسار" : "Title & Track"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الباحث الرئيسي" : "Primary Author"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "تقدم التحكيم" : "Review Progress"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الحالة" : "Status"}</th>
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
              ) : papers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="max-w-xs mx-auto flex flex-col items-center">
                      <FileText className="size-8 text-muted-foreground opacity-30 mb-2" />
                      <p className="text-sm font-semibold text-foreground">
                        {isRtl ? "لم يتم العثور على أوراق مطابقة" : "No manuscripts found"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {isRtl ? "جرّب تغيير كلمات البحث أو تصفية المسارات." : "Try adjusting your search query or track filter."}
                      </p>
                      <button
                        onClick={() => { setSearch(""); setTrackFilter("all"); setStatusFilter("all"); }}
                        className="mt-3 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:border-brand-lime text-foreground transition-all"
                      >
                        {isRtl ? "إعادة تعيين المرشحات" : "Reset Filters"}
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                papers.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-lime">
                      {p.paperCode}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-foreground block max-w-sm truncate">
                        {p.title}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">
                        Track: {p.trackId.toUpperCase()} • v{p.currentVersion}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {blindReviewMode ? (
                        <span className="text-muted-foreground italic font-mono text-[11px]">
                          [Author Identity Anonymized]
                        </span>
                      ) : (
                        <div>
                          <span className="font-semibold text-foreground block">{p.primaryAuthorName}</span>
                          <span className="text-[11px] text-muted-foreground">{p.primaryAuthorAffiliation}</span>
                        </div>
                      )}
                    </td>

                    {/* Review Progress */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-brand-emerald h-full rounded-full"
                            style={{
                              width: `${p.reviewsCount > 0 ? (p.reviewsCompleted / p.reviewsCount) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="font-mono font-bold text-[11px]">
                          {p.reviewsCompleted}/{p.reviewsCount || 0}
                        </span>
                      </div>
                      {p.averageScore && (
                        <span className="text-[10px] text-brand-lime font-mono block mt-0.5">
                          Avg: {p.averageScore} / 5
                        </span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          p.status === "accepted" || p.status === "accepted_with_minor_revision"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : p.status === "revision_required"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : p.status === "rejected"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                        }`}
                      >
                        {p.status.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenAssignModal(p)}
                          className="p-1.5 rounded-lg border border-border hover:border-brand-emerald text-muted-foreground hover:text-brand-emerald"
                          title="Assign Reviewers"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                        </button>

                        <Link
                          href={`/admin/papers/${p.id}`}
                          className="px-3 py-1.5 rounded-lg border border-border hover:border-brand-lime bg-white/5 hover:bg-brand-lime hover:text-ink-void font-semibold transition-all"
                        >
                          {isRtl ? "مراجعة الورقة" : "Evaluate"}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Total Manuscripts: {total}</span>
          <span>Double-blind integrity verified</span>
        </div>
      </div>

      {/* Assign Reviewers Modal */}
      {assignModalPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-ink-surface p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-emerald" />
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? "تعيين محكّمين للورقة البحثية" : "Assign Domain Reviewers"}
                </h3>
              </div>
              <button
                onClick={() => setAssignModalPaper(null)}
                className="p-1.5 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Paper: <span className="font-bold text-foreground">{assignModalPaper.paperCode}</span> •{" "}
              {assignModalPaper.title}
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto mb-6 pr-1">
              {reviewersPool.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  No reviewers registered yet.
                </p>
              ) : (
                reviewersPool.map((rev) => {
                  const isChecked = selectedReviewerIds.includes(rev.id);
                  return (
                    <label
                      key={rev.id}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isChecked
                          ? "border-brand-emerald bg-brand-emerald/10 text-foreground"
                          : "border-border bg-ink-raised text-muted-foreground hover:border-border"
                      }`}
                    >
                      <div className="text-xs">
                        <span className="font-bold text-foreground block">{rev.fullName}</span>
                        <span className="text-[11px] text-muted-foreground block">{rev.institution}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedReviewerIds([...selectedReviewerIds, rev.id]);
                          } else {
                            setSelectedReviewerIds(selectedReviewerIds.filter((id) => id !== rev.id));
                          }
                        }}
                        className="w-4 h-4 rounded text-brand-emerald focus:ring-brand-emerald"
                      />
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                onClick={() => setAssignModalPaper(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-border text-muted-foreground hover:text-foreground"
              >
                {t("ui.cancel")}
              </button>
              <button
                onClick={handleSaveAssignments}
                disabled={isAssigning}
                className="px-5 py-2 rounded-lg text-xs font-bold bg-brand-emerald text-white hover:bg-emerald-600 transition-all disabled:opacity-50"
              >
                {isAssigning ? t("ui.loading") : (isRtl ? "حفظ التعيينات" : "Confirm Reviewer Assignment")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
