"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { paperService } from "@/services/paperService";
import { userService } from "@/services/userService";
import { Paper, PaperStatus, TrackId, SubmissionStage } from "@/types/paper";
import { UserProfile } from "@/types/user";
import { CONFERENCE_TRACKS } from "@/config/site";
import { checkReviewerConflict } from "@/contracts/submissions";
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
  ShieldAlert,
  Award,
  Layers,
  Check,
} from "lucide-react";

export default function AdminPapersPage() {
  const { isRtl, t } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [papers, setPapers] = useState<Paper[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [stageFilter, setStageFilter] = useState<SubmissionStage | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PaperStatus | "all">("all");
  const [blindReviewMode, setBlindReviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Assign Reviewer Modal
  const [assignModalPaper, setAssignModalPaper] = useState<Paper | null>(null);
  const [reviewersPool, setReviewersPool] = useState<UserProfile[]>([]);
  const [isLoadingReviewers, setIsLoadingReviewers] = useState(false);
  const [selectedReviewerIds, setSelectedReviewerIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentNotice, setAssignmentNotice] = useState<string | null>(null);

  const loadPapers = async () => {
    setIsLoading(true);
    try {
      const res = await paperService.listPapers({
        search,
        trackId: trackFilter,
        stage: stageFilter,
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
  }, [search, trackFilter, stageFilter, statusFilter]);

  const handleOpenAssignModal = async (p: Paper) => {
    setAssignModalPaper(p);
    setSelectedReviewerIds(p.assignedReviewerIds || []);
    setAssignmentNotice(null);
    setIsLoadingReviewers(true);
    try {
      const uRes = await userService.listUsers({ role: "reviewer", limit: 200 });
      setReviewersPool(uRes.users);
    } finally {
      setIsLoadingReviewers(false);
    }
  };

  const handleToggleReviewer = (revId: string) => {
    if (selectedReviewerIds.includes(revId)) {
      setSelectedReviewerIds(selectedReviewerIds.filter((id) => id !== revId));
    } else {
      setSelectedReviewerIds([...selectedReviewerIds, revId]);
    }
  };

  const handleSaveAssignments = async () => {
    if (!assignModalPaper) return;
    setIsAssigning(true);
    try {
      const selectedProfiles = reviewersPool.filter((u) => selectedReviewerIds.includes(u.id));
      const res = await paperService.assignReviewersWithCoiCheck(
        assignModalPaper.id,
        selectedProfiles.map((u) => ({
          id: u.id,
          name: u.fullName,
          email: u.email,
          affiliation: u.institution || "",
        }))
      );

      if (res.conflicts && res.conflicts.length > 0) {
        setAssignmentNotice(`COI Warning: ${res.conflicts.map(c => `${c.reviewerName}: ${c.reason}`).join("; ")}`);
        return;
      }

      setAssignModalPaper(null);
      await loadPapers();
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
    link.setAttribute("download", `E4S_2027_Papers_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
              E4S 2027
            </span>
            <span className="text-xs text-muted-foreground">
              {total} Total Submissions
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            {isRtl ? "إدارة الأوراق العلمية وهيئة التحكيم" : "Scientific Submissions & Editorial Desk"}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isRtl
              ? "متابعة نظام المرحلتين (الملخص والورقة الكاملة)، وتعيين المحكّمين وفحص تضارب المصالح (COI)"
              : "Oversee two-stage review lifecycle, double-blind assignments, and editorial decisions"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Blind Review Mode Toggle */}
          <button
            onClick={() => setBlindReviewMode(!blindReviewMode)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              blindReviewMode
                ? "border-amber-500 bg-amber-500/10 text-amber-500 font-bold shadow-sm"
                : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {blindReviewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blindReviewMode ? (isRtl ? "التحكيم المقنّع مُفعّل" : "Double-Blind Active") : (isRtl ? "تفعيل نمط التحكيم المقنع" : "Double-Blind View")}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-amber-500" />
            <span>{isRtl ? "تصدير (CSV)" : "Export CSV"}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-border bg-card flex flex-col lg:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRtl ? "بحث برمز الورقة، العنوان، الباحث..." : "Search code, title, author..."}
            className="w-full ps-9 pe-4 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none placeholder-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Stage Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground font-semibold">{isRtl ? "المرحلة:" : "Stage:"}</span>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
            >
              <option value="all">All Stages</option>
              <option value="stage_1_abstract">Stage 1: Abstracts</option>
              <option value="stage_2_full_paper">Stage 2: Full Papers</option>
              <option value="stage_3_camera_ready">Stage 3: Camera-Ready</option>
            </select>
          </div>

          {/* Track Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground font-semibold">{isRtl ? "المسار:" : "Track:"}</span>
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
            >
              <option value="all">All Tracks</option>
              <option value="energy">Energy Track</option>
              <option value="engineering">Engineering Track</option>
              <option value="environment">Environment Track</option>
              <option value="sustainability">Sustainability Track</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground font-semibold">{isRtl ? "الحالة:" : "Status:"}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="abstract_submitted">Abstract Submitted</option>
              <option value="abstract_under_review">Abstract Under Review</option>
              <option value="abstract_accepted">Abstract Accepted</option>
              <option value="abstract_rejected">Abstract Rejected</option>
              <option value="full_paper_submitted">Full Paper Submitted</option>
              <option value="paper_under_review">Paper Under Review</option>
              <option value="revision_required">Revision Required</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="camera_ready_submitted">Camera-Ready Submitted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Card List (md:hidden) — Zero horizontal scroll on mobile */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground text-xs">
            <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            {t("ui.loading")}
          </div>
        ) : papers.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-border bg-card">
            <FileText className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm font-semibold text-foreground">
              {isRtl ? "لم يتم العثور على أوراق مطابقة" : "No submissions found"}
            </p>
            <button
              onClick={() => { setSearch(""); setTrackFilter("all"); setStageFilter("all"); setStatusFilter("all"); }}
              className="mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-all min-h-[44px]"
            >
              {isRtl ? "إعادة تعيين المرشحات" : "Reset Filters"}
            </button>
          </div>
        ) : (
          papers.map((p) => {
            const isAbstract = p.stage === "stage_1_abstract" || p.status.startsWith("abstract_");
            const isFullPaper = p.stage === "stage_2_full_paper" || p.status.includes("paper_") || p.status === "revision_required" || p.status === "full_paper_submitted";
            const isCameraReady = p.stage === "stage_3_camera_ready" || p.status.includes("camera_ready");

            return (
              <div key={p.id} className="p-4 rounded-xl border border-border bg-card space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-amber-500 text-xs px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                    {p.paperCode}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    isCameraReady
                      ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      : isFullPaper
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                  }`}>
                    {isCameraReady ? "Camera Ready" : isFullPaper ? "Full Paper" : "Abstract"}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-foreground text-xs leading-snug">{p.title}</h4>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block mt-1">
                    Track: {p.trackId.toUpperCase()} {p.topic ? `• ${p.topic}` : ""}
                  </span>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase font-bold">Author</span>
                    <span className="font-semibold text-foreground text-[11px]">
                      {blindReviewMode ? "[Redacted Double-Blind]" : p.primaryAuthorName}
                    </span>
                  </div>
                  <span className="text-xs font-semibold capitalize px-2 py-0.5 rounded bg-muted text-foreground">
                    {p.status.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => handleOpenAssignModal(p)}
                    className="flex-1 py-2 rounded-lg border border-border hover:border-amber-500 bg-muted/40 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-amber-500" />
                    <span>{isRtl ? "تعيين محكمين" : "Assign"}</span>
                  </button>

                  <Link
                    href={`/admin/papers/${p.id}`}
                    className="flex-1 py-2 rounded-lg border border-border hover:border-amber-500 bg-amber-500/10 hover:bg-amber-500 hover:text-ink-void font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isRtl ? "التفاصيل" : "Details"}</span>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Papers Data Table (Desktop md:block) */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 text-start">{isRtl ? "رمز الورقة" : "Code"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "العنوان والمسار" : "Title & Track"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "المرحلة والحالة" : "Stage & Status"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الباحث الرئيسي" : "Primary Author"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "تقدم التحكيم والتقييم" : "Review Score"}</th>
                <th className="py-3.5 px-4 text-end">{isRtl ? "الإجراء" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    {t("ui.loading")}
                  </td>
                </tr>
              ) : papers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="max-w-xs mx-auto flex flex-col items-center">
                      <FileText className="w-8 h-8 text-muted-foreground/50 mb-2" />
                      <p className="text-sm font-semibold text-foreground">
                        {isRtl ? "لم يتم العثور على أوراق مطابقة" : "No submissions found"}
                      </p>
                      <button
                        onClick={() => { setSearch(""); setTrackFilter("all"); setStageFilter("all"); setStatusFilter("all"); }}
                        className="mt-3 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-all"
                      >
                        {isRtl ? "إعادة تعيين المرشحات" : "Reset Filters"}
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                papers.map((p) => {
                  const isAbstract = p.stage === "stage_1_abstract" || p.status.startsWith("abstract_");
                  const isFullPaper = p.stage === "stage_2_full_paper" || p.status.includes("paper_") || p.status === "revision_required" || p.status === "full_paper_submitted";
                  const isCameraReady = p.stage === "stage_3_camera_ready" || p.status.includes("camera_ready");

                  return (
                    <tr key={p.id} className="hover:bg-muted/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-500">
                        {p.paperCode}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-foreground block max-w-sm truncate">
                          {p.title}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground">
                          Track: {p.trackId.toUpperCase()} {p.topic ? `• ${p.topic}` : ""}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isCameraReady
                              ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                              : isFullPaper
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          }`}>
                            {isCameraReady ? "Stage 3: Camera Ready" : isFullPaper ? "Stage 2: Full Paper" : "Stage 1: Abstract"}
                          </span>
                          <span className="text-xs text-foreground font-medium">
                            {p.status.replace(/_/g, " ")}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {blindReviewMode ? (
                          <span className="text-muted-foreground italic font-mono text-[11px] flex items-center gap-1">
                            <EyeOff className="w-3 h-3 text-muted-foreground" />
                            [Redacted for Double-Blind]
                          </span>
                        ) : (
                          <div>
                            <span className="font-bold text-foreground block">
                              {p.primaryAuthorName}
                            </span>
                            <span className="text-muted-foreground text-[11px] block truncate max-w-xs">
                              {p.primaryAuthorAffiliation}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-mono text-xs">
                            {p.reviewsCompleted} / {p.assignedReviewerIds?.length || 0} revs
                          </span>
                          {p.averageScore !== null && p.averageScore !== undefined && (
                            <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {p.averageScore}%
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenAssignModal(p)}
                            title={isRtl ? "تعيين محكمين وفحص تضارب المصالح" : "Assign Reviewers & COI Check"}
                            className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                          >
                            <UserPlus className="w-3.5 h-3.5 text-amber-500" />
                          </button>

                          <Link
                            href={`/admin/papers/${p.id}`}
                            className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all flex items-center gap-1"
                          >
                            <span className="text-[11px] font-semibold">{isRtl ? "تفاصيل" : "View"}</span>
                            <ArrowIcon className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reviewer Assignment Modal with Real-Time COI Check */}
      {assignModalPaper && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Double-Blind Reviewer Allocation
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Assign Reviewers: {assignModalPaper.paperCode}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Automated Conflict-of-Interest (COI) check verifies institution and co-author matches.
                </p>
              </div>
              <button
                onClick={() => setAssignModalPaper(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {assignmentNotice && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{assignmentNotice}</span>
              </div>
            )}

            {/* Paper Author Info & Track Banner */}
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">Submission Authors &amp; Institutions:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  Track Filter: {assignModalPaper.trackId.toUpperCase()}
                </span>
              </div>
              <span className="font-bold text-foreground block">
                {assignModalPaper.primaryAuthorName} ({assignModalPaper.primaryAuthorAffiliation})
              </span>
              {assignModalPaper.coAuthors && assignModalPaper.coAuthors.length > 0 && (
                <span className="text-muted-foreground block mt-0.5">
                  Co-Authors: {assignModalPaper.coAuthors.map((c) => `${c.name} [${c.affiliation}]`).join(", ")}
                </span>
              )}
            </div>

            {/* Reviewers List — Filtered strictly by Paper Track */}
            {(() => {
              const targetTrack = (assignModalPaper.trackId || "").trim().toLowerCase();
              const matchingReviewers = reviewersPool.filter((rev) => {
                const tracks = (rev.assignedTracks || []).map((t) => t.trim().toLowerCase());
                const dep = (rev.department || "").trim().toLowerCase();
                return (
                  tracks.includes(targetTrack) ||
                  dep === targetTrack ||
                  (assignModalPaper.assignedReviewerIds || []).includes(rev.id)
                );
              });

              return (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {isLoadingReviewers ? (
                    <div className="text-center py-6 text-muted-foreground text-xs">
                      Loading matching reviewers for {assignModalPaper.trackId.toUpperCase()}...
                    </div>
                  ) : matchingReviewers.length === 0 ? (
                    <div className="text-center py-8 px-4 rounded-xl border border-dashed border-border bg-muted/20 text-xs">
                      <p className="font-bold text-foreground">
                        No reviewers found for Track: {assignModalPaper.trackId.toUpperCase()}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Only reviewers assigned to the {assignModalPaper.trackId.toUpperCase()} track can be allocated to this paper.
                      </p>
                    </div>
                  ) : (
                    matchingReviewers.map((rev) => {
                      const isSelected = selectedReviewerIds.includes(rev.id);
                      const revTracks = rev.assignedTracks && rev.assignedTracks.length > 0
                        ? rev.assignedTracks
                        : rev.department
                        ? [rev.department.toLowerCase()]
                        : [];
                      const coi = checkReviewerConflict(
                        { email: rev.email, affiliation: rev.institution || "" },
                        {
                          primaryAuthorEmail: assignModalPaper.primaryAuthorEmail,
                          primaryAuthorAffiliation: assignModalPaper.primaryAuthorAffiliation,
                          coAuthors: assignModalPaper.coAuthors,
                        }
                      );

                      return (
                        <div
                          key={rev.id}
                          onClick={() => !coi.hasConflict && handleToggleReviewer(rev.id)}
                          className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                            coi.hasConflict
                              ? "bg-red-500/10 border-red-500/30 opacity-75 cursor-not-allowed"
                              : isSelected
                              ? "bg-amber-500/10 border-amber-500 text-foreground ring-1 ring-amber-500/30 cursor-pointer"
                              : "bg-card border-border hover:bg-muted/40 cursor-pointer text-foreground"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded border flex items-center justify-center text-xs ${
                              isSelected ? "bg-amber-500 border-amber-500 text-ink-void" : "border-border"
                            }`}>
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-foreground">{rev.fullName}</span>
                                {revTracks.map((tr) => (
                                  <span
                                    key={tr}
                                    className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-500/15 text-amber-500 border border-amber-500/30"
                                  >
                                    {tr}
                                  </span>
                                ))}
                                {coi.hasConflict && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                                    <ShieldAlert className="w-3 h-3" />
                                    Conflict of Interest
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-muted-foreground block mt-0.5">
                                {rev.institution || "Independent Researcher"} • {rev.email}
                              </span>
                              {coi.hasConflict && (
                                <span className="text-[10px] text-red-400 block mt-0.5 italic">
                                  Blocked: {coi.reason}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })()}

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground font-semibold">
                {selectedReviewerIds.length} Reviewers Selected
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAssignModalPaper(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAssignments}
                  disabled={isAssigning}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {isAssigning ? "Saving..." : "Confirm Assignments"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
