"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { programService } from "@/services/programService";
import { paperService } from "@/services/paperService";
import { ProgramSessionContract, ConferenceHall, SessionType } from "@/contracts/program";
import { Paper } from "@/types/paper";
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  CheckCircle2,
  Edit2,
  Trash2,
  FileText,
  User,
  X,
  Layers,
  ArrowRight,
  ArrowLeft,
  Check,
  Building,
  Save,
  AlertCircle,
} from "lucide-react";

export default function AdminProgramPage() {
  const { isRtl, t } = useI18n();
  const [activeDay, setActiveDay] = useState<1 | 2>(1);
  const [sessions, setSessions] = useState<ProgramSessionContract[]>([]);
  const [halls, setHalls] = useState<ConferenceHall[]>([]);
  const [acceptedPapers, setAcceptedPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Session Editor Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [formStartTime, setFormStartTime] = useState("09:00");
  const [formEndTime, setFormEndTime] = useState("10:30");
  const [formTitleEn, setFormTitleEn] = useState("");
  const [formTitleAr, setFormTitleAr] = useState("");
  const [formDescEn, setFormDescEn] = useState("");
  const [formDescAr, setFormDescAr] = useState("");
  const [formType, setFormType] = useState<SessionType>("technical_session");
  const [formTrackId, setFormTrackId] = useState<any>("energy");
  const [formHallId, setFormHallId] = useState("hall-a");
  const [formChairName, setFormChairName] = useState("");
  const [formChairAffiliation, setFormChairAffiliation] = useState("");
  const [isSavingSession, setIsSavingSession] = useState(false);

  // Paper Slotting Drawer State
  const [slottingSession, setSlottingSession] = useState<ProgramSessionContract | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [sessList, hallList, papersRes] = await Promise.all([
        programService.listSessions(),
        programService.getHalls(),
        paperService.listPapers({ limit: 100 }),
      ]);
      setSessions(sessList);
      setHalls(hallList);
      setAcceptedPapers(papersRes.papers);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const daySessions = sessions.filter((s) => s.day === activeDay);

  const handleOpenCreateModal = () => {
    setEditingSessionId(null);
    setFormStartTime("09:00");
    setFormEndTime("10:30");
    setFormTitleEn("");
    setFormTitleAr("");
    setFormDescEn("");
    setFormDescAr("");
    setFormType("technical_session");
    setFormTrackId("energy");
    setFormHallId(halls[0]?.id || "hall-a");
    setFormChairName("");
    setFormChairAffiliation("");
    setEditorOpen(true);
  };

  const handleOpenEditModal = (session: ProgramSessionContract) => {
    setEditingSessionId(session.id);
    setFormStartTime(session.startTime);
    setFormEndTime(session.endTime);
    setFormTitleEn(session.titleEn);
    setFormTitleAr(session.titleAr);
    setFormDescEn(session.descriptionEn || "");
    setFormDescAr(session.descriptionAr || "");
    setFormType(session.type);
    setFormTrackId(session.trackId);
    setFormHallId(session.hallId);
    setFormChairName(session.chairName || "");
    setFormChairAffiliation(session.chairAffiliation || "");
    setEditorOpen(true);
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSession(true);

    const hall = halls.find((h) => h.id === formHallId);

    try {
      if (editingSessionId) {
        await programService.updateSession(editingSessionId, {
          startTime: formStartTime,
          endTime: formEndTime,
          titleEn: formTitleEn,
          titleAr: formTitleAr,
          descriptionEn: formDescEn,
          descriptionAr: formDescAr,
          type: formType,
          trackId: formTrackId,
          hallId: formHallId,
          hallNameEn: hall?.nameEn,
          hallNameAr: hall?.nameAr,
          chairName: formChairName,
          chairAffiliation: formChairAffiliation,
        });
      } else {
        await programService.createSession({
          day: activeDay,
          date: activeDay === 1 ? "2027-06-15" : "2027-06-16",
          startTime: formStartTime,
          endTime: formEndTime,
          titleEn: formTitleEn,
          titleAr: formTitleAr,
          descriptionEn: formDescEn,
          descriptionAr: formDescAr,
          type: formType,
          trackId: formTrackId,
          hallId: formHallId,
          hallNameEn: hall?.nameEn,
          hallNameAr: hall?.nameAr,
          chairName: formChairName,
          chairAffiliation: formChairAffiliation,
          assignedPaperIds: [],
        });
      }
      await loadData();
      setEditorOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to save session");
    } finally {
      setIsSavingSession(false);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm(isRtl ? "هل أنت متأكد من حذف هذه الجلسة؟" : "Are you sure you want to delete this session?")) return;
    await programService.deleteSession(id);
    await loadData();
  };

  const handleTogglePaperInSession = async (sessionId: string, paperId: string) => {
    if (!slottingSession) return;
    const isAssigned = slottingSession.assignedPaperIds.includes(paperId);

    let updated: ProgramSessionContract;
    if (isAssigned) {
      updated = await programService.removePaperFromSession(sessionId, paperId);
    } else {
      updated = await programService.assignPaperToSession(sessionId, paperId);
    }

    setSlottingSession(updated);
    setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
              E4S 2027 Program Builder
            </span>
            <span className="text-xs text-muted-foreground">
              June 15–16, 2027 • North Carolina A&T
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة جدول الجلسات والقاعات" : "Program Schedule & Session Builder"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "تخصيص القاعات والجلسات، وتسكين الأوراق المقبولة، وإدارة المتحدثين ورؤساء الجلسات"
              : "Orchestrate hall allocation, paper slotting, keynote schedules, and session chairs"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Day Toggle Buttons */}
          <div className="flex items-center bg-card p-1 rounded-xl border border-border shadow-sm">
            <button
              onClick={() => setActiveDay(1)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeDay === 1
                  ? "bg-amber-500 text-ink-void shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Day 1 (Jun 15)
            </button>
            <button
              onClick={() => setActiveDay(2)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeDay === 2
                  ? "bg-amber-500 text-ink-void shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Day 2 (Jun 16)
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void font-bold text-xs shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{isRtl ? "إضافة جلسة جديدة" : "Add Session Slot"}</span>
          </button>
        </div>
      </div>

      {/* Halls Capacity Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {halls.map((hall) => {
          const hallSessionsCount = daySessions.filter((s) => s.hallId === hall.id).length;

          return (
            <div
              key={hall.id}
              className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-muted-foreground text-xs mb-1">
                  <span className="font-mono font-bold uppercase text-amber-500">{hall.code}</span>
                  <span>Cap: {hall.capacity}</span>
                </div>
                <h4 className="text-xs font-bold text-foreground truncate">
                  {isRtl ? hall.nameAr : hall.nameEn}
                </h4>
                <span className="text-[10px] text-muted-foreground block truncate mt-0.5">
                  {hall.buildingEn}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Scheduled:</span>
                <span className="font-bold text-foreground font-mono">{hallSessionsCount} slots</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sessions Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 text-start">{isRtl ? "التوقيت" : "Time Slot"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "القاعة" : "Hall"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "عنوان الجلسة والمسار" : "Session Title & Track"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "النوع ورئيس الجلسة" : "Type & Chair"}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? "الأوراق المسكنة" : "Slotted Papers"}</th>
                <th className="py-3.5 px-4 text-end">{isRtl ? "الإجراءات" : "Actions"}</th>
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
              ) : daySessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No sessions scheduled for Day {activeDay}. Click &ldquo;Add Session Slot&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                daySessions.map((session) => (
                  <tr key={session.id} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-500 whitespace-nowrap">
                      {session.startTime} – {session.endTime}
                    </td>

                    <td className="py-3.5 px-4 text-foreground font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{session.hallNameEn || session.hallId}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-foreground block max-w-sm truncate">
                        {session.titleEn}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">
                        Track: {session.trackId.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                        session.type === "ceremony"
                          ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                          : session.type === "startup_pitch" || session.type === "student_competition"
                          ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      }`}>
                        {session.type.replace(/_/g, " ")}
                      </span>
                      {session.chairName && (
                        <span className="text-muted-foreground text-[11px] block truncate">
                          Chair: {session.chairName}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => setSlottingSession(session)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border hover:border-amber-500 text-foreground font-mono text-xs transition-colors shadow-sm"
                      >
                        <FileText className="w-3 h-3 text-amber-500" />
                        <span>{session.assignedPaperIds?.length || 0} Papers</span>
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(session)}
                          className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shadow-sm"
                          title="Edit Session"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSession(session.id)}
                          className="p-1.5 rounded-lg border border-border bg-card hover:border-red-500/40 text-muted-foreground hover:text-red-400 transition-colors shadow-sm"
                          title="Delete Session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Session Slot Configuration
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  {editingSessionId ? "Edit Conference Session" : "Create New Session Slot"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Day {activeDay} ({activeDay === 1 ? "June 15, 2027" : "June 16, 2027"})
                </p>
              </div>
              <button onClick={() => setEditorOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSession} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Start Time (HH:MM)</label>
                  <input
                    type="time"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">End Time (HH:MM)</label>
                  <input
                    type="time"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Hall / Auditorium</label>
                  <select
                    value={formHallId}
                    onChange={(e) => setFormHallId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    {halls.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.nameEn} ({h.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1">Session Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as SessionType)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    <option value="technical_session">Technical Oral Session</option>
                    <option value="ceremony">Ceremony & Keynote</option>
                    <option value="startup_pitch">Startup Innovation Challenge</option>
                    <option value="student_competition">Student Innovation Challenge</option>
                    <option value="poster_session">Poster Pavilion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Track Association</label>
                <select
                  value={formTrackId}
                  onChange={(e) => setFormTrackId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                >
                  <option value="energy">Energy Track</option>
                  <option value="engineering">Engineering Track</option>
                  <option value="environment">Environment Track</option>
                  <option value="sustainability">Sustainability Track</option>
                  <option value="multidisciplinary">Multidisciplinary & Plenary</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Session Title (English)</label>
                <input
                  type="text"
                  value={formTitleEn}
                  onChange={(e) => setFormTitleEn(e.target.value)}
                  placeholder="e.g., Technical Track 1: Next-Gen Solar & Storage..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Session Title (Arabic)</label>
                <input
                  type="text"
                  value={formTitleAr}
                  onChange={(e) => setFormTitleAr(e.target.value)}
                  placeholder="مثال: المسار التقني الأول: أنظمة الطاقة الشمسية والتخزين المتقدم..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Session Chair Name</label>
                  <input
                    type="text"
                    value={formChairName}
                    onChange={(e) => setFormChairName(e.target.value)}
                    placeholder="Prof. Dr. Sami Al-Hasan"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Chair Affiliation</label>
                  <input
                    type="text"
                    value={formChairAffiliation}
                    onChange={(e) => setFormChairAffiliation(e.target.value)}
                    placeholder="North Carolina A&T State University"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingSession}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {isSavingSession ? "Saving..." : "Save Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Paper Slotting Drawer / Modal */}
      {slottingSession && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Paper Slotting Allocation
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Assign Papers to: {slottingSession.titleEn}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Track: {slottingSession.trackId.toUpperCase()} • {slottingSession.startTime} – {slottingSession.endTime}
                </p>
              </div>
              <button onClick={() => setSlottingSession(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {acceptedPapers.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-xs">
                  No accepted papers available for scheduling.
                </div>
              ) : (
                acceptedPapers.map((paper) => {
                  const isAssigned = slottingSession.assignedPaperIds.includes(paper.id);

                  return (
                    <div
                      key={paper.id}
                      onClick={() => handleTogglePaperInSession(slottingSession.id, paper.id)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isAssigned
                          ? "bg-amber-500/10 border-amber-500 text-foreground ring-1 ring-amber-500/30"
                          : "bg-card border-border hover:bg-muted/40 text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center text-xs ${
                          isAssigned ? "bg-amber-500 border-amber-500 text-ink-void" : "border-border"
                        }`}>
                          {isAssigned && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-amber-500 text-xs">{paper.paperCode}</span>
                            <span className="text-xs font-bold text-foreground max-w-sm truncate">{paper.title}</span>
                          </div>
                          <span className="text-[11px] text-muted-foreground block mt-0.5">
                            Author: {paper.primaryAuthorName} ({paper.primaryAuthorAffiliation})
                          </span>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isAssigned ? "bg-amber-500/20 text-amber-500" : "bg-muted text-muted-foreground"
                      }`}>
                        {isAssigned ? "Slotted" : "Available"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground font-semibold">
                {slottingSession.assignedPaperIds.length} Papers Scheduled
              </span>
              <button
                onClick={() => setSlottingSession(null)}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void text-xs font-bold shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
