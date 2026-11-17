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
  Check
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
    const uRes = await userService.listUsers({ role: "reviewer", limit: 50 });
    setReviewersPool(uRes.users);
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

      if (res.conflicts.length > 0) {
        setAssignmentNotice(
          `Assigned with ${res.conflicts.length} conflict(s) detected and handled: ${res.conflicts.map((c) => `${c.reviewerName} (${c.reason})`).join(", ")}`
        );
      }

      setPapers((prev) => prev.map((p) => (p.id === res.paper.id ? res.paper : p)));
      setTimeout(() => {
        setAssignModalPaper(null);
      }, 1000);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-lime-400/10 text-lime-400 border border-lime-400/20 uppercase">
              E4S 2027
            </span>
            <span className="text-xs text-slate-400">
              {total} Total Submissions
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">
            {isRtl ? "إدارة الأوراق العلمية وهيئة التحكيم" : "Scientific Submissions & Editorial Desk"}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRtl
              ? "متابعة نظام المرحلتين (الملخص والورقة الكاملة)، وتعيين المحكّمين وفحص تضارب المصالح (COI)"
              : "Oversee two-stage review lifecycle, double-blind assignments, and editorial decisions"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Blind Review Mode Toggle */}
          <button
            onClick={() => setBlindReviewMode(!blindReviewMode)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              blindReviewMode
                ? "border-lime-400 bg-lime-400/10 text-lime-400 font-bold shadow-lg shadow-lime-400/10"
                : "border-slate-800 bg-[#141c2e] text-slate-400 hover:text-white"
            }`}
          >
            {blindReviewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blindReviewMode ? (isRtl ? "التحكيم المقنّع مُفعّل" : "Double-Blind Active") : (isRtl ? "تفعيل نمط التحكيم المقنع" : "Double-Blind View")}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-[#141c2e] hover:border-lime-400 text-xs font-semibold text-white transition-all shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-lime-400" />
            <span>{isRtl ? "تصدير (CSV)" : "Export CSV"}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-[#141c2e] flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute start-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRtl ? "بحث برمز الورقة، العنوان، الباحث..." : "Search code, title, author..."}
            className="w-full ps-9 pe-4 py-2 rounded-xl border border-slate-700 bg-[#0b0f19] text-white text-xs focus:border-lime-400 focus:outline-none placeholder-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Stage Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">{isRtl ? "المرحلة:" : "Stage:"}</span>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-[#0b0f19] text-white text-xs focus:border-lime-400 focus:outline-none"
            >
              <option value="all">All Stages</option>
              <option value="stage_1_abstract">Stage 1: Abstracts</option>
              <option value="stage_2_full_paper">Stage 2: Full Papers</option>
              <option value="stage_3_camera_ready">Stage 3: Camera-Ready</option>
            </select>
          </div>

          {/* Track Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">{isRtl ? "المسار:" : "Track:"}</span>
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-[#0b0f19] text-white text-xs focus:border-lime-400 focus:outline-none"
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
            <span className="text-slate-400">{isRtl ? "الحالة:" : "Status:"}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-[#0b0f19] text-white text-xs focus:border-lime-400 focus:outline-none"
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

      {/* Papers Data Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#141c2e] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0b0f19]/80 text-slate-400 font-semibold">
                <th className="py-3.5 px-4 text-start">{isRtl ? "رمز الورقة" : "Code"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "العنوان والمسار" : "Title & Track"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "المرحلة والحالة" : "Stage & Status"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الباحث الرئيسي" : "Primary Author"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "تقدم التحكيم والتقييم" : "Review Score"}</th>
                <th className="py-3.5 px-4 text-end">{isRtl ? "الإجراء" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {t("ui.loading")}
                  </td>
                </tr>
              ) : papers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="max-w-xs mx-auto flex flex-col items-center">
                      <FileText className="w-8 h-8 text-slate-600 mb-2" />
                      <p className="text-sm font-semibold text-white">
                        {isRtl ? "لم يتم العثور على أوراق مطابقة" : "No submissions found"}
                      </p>
                      <button
                        onClick={() => { setSearch(""); setTrackFilter("all"); setStageFilter("all"); setStatusFilter("all"); }}
                        className="mt-3 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 hover:border-lime-400 text-white transition-all"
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
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-lime-400">
                        {p.paperCode}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-white block max-w-sm truncate">
                          {p.title}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          Track: {p.trackId.toUpperCase()} {p.topic ? `• ${p.topic}` : ""}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isCameraReady
                              ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                              : isFullPaper
                              ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}>
                            {isCameraReady ? "Stage 3: Camera Ready" : isFullPaper ? "Stage 2: Full Paper" : "Stage 1: Abstract"}
                          </span>
                          <span className="text-xs text-slate-300 font-medium">
                            {p.status.replace(/_/g, " ")}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {blindReviewMode ? (
                          <span className="text-slate-500 italic font-mono text-[11px] flex items-center gap-1">
                            <EyeOff className="w-3 h-3 text-slate-600" />
                            [Redacted for Double-Blind]
                          </span>
                        ) : (
                          <div>
                            <span className="font-bold text-white block">
                              {p.primaryAuthorName}
                            </span>
                            <span className="text-slate-400 text-[11px] block truncate max-w-xs">
                              {p.primaryAuthorAffiliation}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-300 font-mono text-xs">
                            {p.reviewsCompleted} / {p.assignedReviewerIds?.length || 0} revs
                          </span>
                          {p.averageScore !== null && p.averageScore !== undefined && (
                            <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-lime-400/10 text-lime-400 border border-lime-400/30">
                              {p.averageScore}%
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenAssignModal(p)}
                            title="Assign Reviewers (with COI check)"
                            className="p-1.5 rounded-lg border border-slate-700 bg-[#0b0f19] hover:border-lime-400 text-slate-300 hover:text-lime-400 transition-colors"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                          </button>

                          <Link
                            href={`/admin/papers/${p.id}`}
                            className="px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs transition-all flex items-center gap-1 shadow-sm"
                          >
                            <span>{isRtl ? "القرار" : "Decision"}</span>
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141c2e] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-lime-400/10 text-lime-400 border border-lime-400/20 uppercase">
                  Double-Blind Reviewer Allocation
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  Assign Reviewers: {assignModalPaper.paperCode}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automated Conflict-of-Interest (COI) check verifies institution and co-author matches.
                </p>
              </div>
              <button
                onClick={() => setAssignModalPaper(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {assignmentNotice && (
              <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{assignmentNotice}</span>
              </div>
            )}

            {/* Paper Author Info Banner */}
            <div className="p-3.5 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs">
              <span className="text-slate-400 block mb-0.5">Submission Authors & Institutions:</span>
              <span className="font-bold text-white">
                {assignModalPaper.primaryAuthorName} ({assignModalPaper.primaryAuthorAffiliation})
              </span>
              {assignModalPaper.coAuthors?.length > 0 && (
                <span className="text-slate-400 block mt-0.5">
                  Co-Authors: {assignModalPaper.coAuthors.map((c) => `${c.name} [${c.affiliation}]`).join(", ")}
                </span>
              )}
            </div>

            {/* Reviewers List */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {reviewersPool.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  Loading reviewers pool...
                </div>
              ) : (
                reviewersPool.map((rev) => {
                  const isSelected = selectedReviewerIds.includes(rev.id);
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
                          ? "bg-red-950/20 border-red-500/30 opacity-75 cursor-not-allowed"
                          : isSelected
                          ? "bg-lime-500/10 border-lime-400/60 ring-1 ring-lime-400/30 cursor-pointer"
                          : "bg-[#0b0f19] border-slate-800 hover:border-slate-700 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center text-xs ${
                          isSelected ? "bg-lime-400 border-lime-400 text-slate-950" : "border-slate-700"
                        }`}>
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{rev.fullName}</span>
                            {coi.hasConflict && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
                                <ShieldAlert className="w-3 h-3" />
                                Conflict of Interest
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {rev.institution || "Independent Researcher"} • {rev.email}
                          </span>
                          {coi.hasConflict && (
                            <span className="text-[10px] text-red-300 block mt-0.5 italic">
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

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                {selectedReviewerIds.length} Reviewers Selected
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAssignModalPaper(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAssignments}
                  disabled={isAssigning}
                  className="px-6 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-bold shadow-lg shadow-lime-400/20 disabled:opacity-50"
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
